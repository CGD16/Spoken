import type { Language } from "@/context/SettingsContext";
import type { Note, NoteContent, NoteTranslation } from "@/types/note";
import { supabase } from "@/lib/supabase";

/** Ältere Notizen haben keine Sprache; sie wurden auf Deutsch transkribiert. */
const originalLanguage = (note: Note) => note.language ?? "de";

const BATCH_SIZE = 5;

function isSameContent(a: NoteContent, b: NoteContent) {
  return (
    a.title === b.title &&
    a.processed_text === b.processed_text &&
    JSON.stringify(a.tags) === JSON.stringify(b.tags)
  );
}

/** Übersetzung der Notiz, sofern sie noch zum aktuellen Original passt. */
export function getTranslation(
  note: Note,
  language: Language,
): NoteTranslation | null {
  if (language === originalLanguage(note)) return null;
  const translation = note.translations?.[language];
  return translation && isSameContent(translation.source, note)
    ? translation
    : null;
}

/** Notiz in der gewählten Sprache; ohne Übersetzung bleibt das Original. */
export function localizeNote(note: Note, language: Language): Note {
  const translation = getTranslation(note, language);
  if (!translation) return note;
  const { title, processed_text, tags } = translation;
  return { ...note, title, processed_text, tags };
}

export function needsTranslation(note: Note, language: Language) {
  const hasContent = !!(note.title || note.processed_text || note.tags?.length);
  return (
    language !== originalLanguage(note) &&
    hasContent &&
    !getTranslation(note, language)
  );
}

type Translations = Record<string, NoteTranslation>;

// Laufende Anfragen, damit ein schneller Seitenwechsel nichts doppelt übersetzt
const inFlight = new Map<string, Promise<Translations>>();

async function requestTranslations(
  noteIds: string[],
  language: Language,
): Promise<Translations> {
  const { data, error } = await supabase.functions.invoke("translate-notes", {
    body: { noteIds, language },
  });
  if (error) throw error;
  return data.translations;
}

/** Übersetzt fehlende Notizen in Gruppen und meldet jede fertige Gruppe. */
export async function translateNotes(
  notes: Note[],
  language: Language,
  onTranslated: (translations: Translations) => void,
) {
  const keyOf = (note: Note) =>
    JSON.stringify([language, note.id, note.title, note.processed_text, note.tags]);
  const missing = notes.filter((note) => needsTranslation(note, language));

  const running = new Set(
    missing.flatMap((note) => inFlight.get(keyOf(note)) ?? []),
  );
  const open = missing.filter((note) => !inFlight.has(keyOf(note)));

  for (let i = 0; i < open.length; i += BATCH_SIZE) {
    const batch = open.slice(i, i + BATCH_SIZE);
    const request = requestTranslations(
      batch.map((note) => note.id),
      language,
    ).finally(() => batch.forEach((note) => inFlight.delete(keyOf(note))));
    batch.forEach((note) => inFlight.set(keyOf(note), request));
    running.add(request);
  }

  await Promise.all([...running].map((request) => request.then(onTranslated)));
}

export function mergeTranslations(
  note: Note,
  language: Language,
  translations: Translations,
): Note {
  const translation = translations[note.id];
  return translation
    ? {
        ...note,
        translations: { ...note.translations, [language]: translation },
      }
    : note;
}
