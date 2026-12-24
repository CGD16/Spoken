import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import type { Note, NoteMode } from '@/types/note';
import type { RecordingLanguage, TrashRetention } from '@/types/settings';
import { findExpired } from '@/utils/trash';

export type NoteChanges = Partial<
  Pick<
    Note,
    | 'title'
    | 'tags'
    | 'processed_text'
    | 'is_favorite'
    | 'note_type'
    | 'translations'
    | 'audio_url'
    | 'deleted_at'
    | 'template_id'
  >
>;

const PAGE_SIZE = 1000;

// Supabase liefert höchstens 1000 Zeilen pro Anfrage
async function fetchAllNotes(): Promise<Note[]> {
  const notes: Note[] = [];
  while (true) {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false })
      .order('id')
      .range(notes.length, notes.length + PAGE_SIZE - 1);
    if (error) throw error;
    notes.push(...data);
    if (data.length < PAGE_SIZE) return notes;
  }
}

export async function fetchNotes(): Promise<Note[]> {
  return (await fetchAllNotes()).filter((note) => !note.deleted_at);
}

/** Notizen im Papierkorb, zuletzt gelöschte zuerst */
export async function fetchTrash(): Promise<Note[]> {
  return (await fetchAllNotes())
    .filter((note) => note.deleted_at)
    .sort((a, b) => Date.parse(b.deleted_at!) - Date.parse(a.deleted_at!));
}

export async function fetchNote(noteId: string): Promise<Note | null> {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('id', noteId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function uploadAudioAndCreateNote(localUri: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Nicht eingeloggt');

  // Web und Handy liefern die Aufnahme in unterschiedlichen Formaten:
  // Handy: file://-Pfad, über expo-file-system als Base64 lesbar
  // Web: blob:-URL, expo-file-system unterstützt das nicht – hier direkt per fetch() als Blob laden
  let fileData: Blob | ArrayBuffer;
  let ext = 'm4a';
  let contentType = 'audio/m4a';

  if (Platform.OS === 'web') {
    const response = await fetch(localUri);
    fileData = await response.blob();
    contentType = (fileData as Blob).type || 'audio/webm';
    ext = contentType.includes('webm') ? 'webm' : 'm4a';
  } else {
    const fileContent = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    fileData = decode(fileContent);
  }

  const fileName = `${user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('voice-notes')
    .upload(fileName, fileData, { contentType });

  if (uploadError) throw uploadError;

  const { data: noteData, error: insertError } = await supabase
    .from('notes')
    .insert({ user_id: user.id, audio_url: fileName, status: 'recorded' })
    .select()
    .single();

  if (insertError) throw insertError;
  return noteData;
}

export type ProcessOptions = {
  mode: NoteMode;
  customInstruction?: string;
  language: RecordingLanguage;
  /** null entfernt die bisherige Vorlage, undefined ändert nichts */
  templateId?: string | null;
};

// Verarbeitet eine schon hochgeladene Notiz, auch erneut mit einem anderen Modus
export async function processNote(
  noteId: string,
  { templateId, ...options }: ProcessOptions,
) {
  const { error } = await supabase.functions.invoke('process-note', {
    body: { noteId, ...options },
  });
  if (error instanceof FunctionsHttpError) {
    // Der eigentliche Grund steht nur in der Antwort, nicht in error.message
    throw new Error(`process-note: ${await error.context.text()}`);
  }
  if (error) throw error;
  // Die Edge Function speichert den von der KI vermuteten Typ. Für die
  // Kategorien zählt aber der Modus, den der User gewählt hat.
  await updateNote(noteId, { note_type: options.mode, template_id: templateId });
}

/** Löscht nur die Aufnahme. Ohne Transkript bleibt sie, sonst wäre alles weg. */
export async function deleteAudio(noteId: string) {
  const note = await fetchNote(noteId);
  if (!note?.audio_url || !note.raw_transcript?.trim()) return;
  const { data: removed, error } = await supabase.storage
    .from('voice-notes')
    .remove([note.audio_url]);
  if (error) throw error;
  // Ohne Löschrecht meldet Supabase keinen Fehler, sondern eine leere Liste
  if (removed.length === 0) throw new Error('Aufnahme wurde nicht gelöscht');
  await updateNote(noteId, { audio_url: null });
}

// Erzeugt eine zeitlich begrenzte, abspielbare URL für eine private Audio-Datei
export async function getAudioSignedUrl(audioPath: string) {
  const { data, error } = await supabase.storage
    .from('voice-notes')
    .createSignedUrl(audioPath, 3600); // 1 Stunde gültig
  if (error) throw error;
  return data.signedUrl;
}

export async function updateNote(noteId: string, changes: NoteChanges) {
  const { error } = await supabase.from('notes').update(changes).eq('id', noteId);
  if (error) throw error;
}

export const trashNote = (noteId: string) =>
  updateNote(noteId, { deleted_at: new Date().toISOString() });

export const restoreNote = (noteId: string) => updateNote(noteId, { deleted_at: null });

const DELETE_BATCH = 100;

/** Löscht Notizen samt Aufnahmen endgültig. */
export async function deleteNotes(notes: Note[]) {
  for (let i = 0; i < notes.length; i += DELETE_BATCH) {
    const batch = notes.slice(i, i + DELETE_BATCH);
    const files = batch.flatMap((note) => note.audio_url ?? []);
    if (files.length > 0) {
      const { error } = await supabase.storage.from('voice-notes').remove(files);
      if (error) throw error;
    }
    const { error } = await supabase
      .from('notes')
      .delete()
      .in('id', batch.map((note) => note.id));
    if (error) throw error;
  }
}

/** Leert alles aus dem Papierkorb, was länger als die Frist darin liegt. */
export async function purgeTrash(retention: TrashRetention) {
  if (retention === 'never') return;
  await deleteNotes(findExpired(await fetchTrash(), Number(retention)));
}

// Hilfsfunktion: Base64 zu ArrayBuffer (nur für den nativen Pfad benötigt)
function decode(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
