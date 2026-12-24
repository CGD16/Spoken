import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useSettings } from "@/context/SettingsContext";
import * as api from "@/lib/notes";
import {
  getTranslation,
  localizeNote,
  mergeTranslations,
  translateNotes,
} from "@/lib/translation";
import type { Note, NoteContent, NoteMode } from "@/types/note";

/** Lädt die Notizen und bietet Aktionen, die die Liste danach aktualisieren. */
export function useNotes() {
  const { language } = useSettings();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateFailed, setTranslateFailed] = useState(false);

  const translateMissing = useCallback(
    async (loaded: Note[]) => {
      setTranslateFailed(false);
      setTranslating(true);
      try {
        await translateNotes(loaded, language, (translations) =>
          setNotes((prev) =>
            prev.map((n) => mergeTranslations(n, language, translations)),
          ),
        );
      } catch (err) {
        console.error("Fehler beim Übersetzen:", err);
        setTranslateFailed(true);
      } finally {
        setTranslating(false);
      }
    },
    [language],
  );

  const loadNotes = useCallback(async () => {
    try {
      const loaded = await api.fetchNotes();
      setNotes(loaded);
      setLoadFailed(false);
      // Nicht abwarten: Die Originale sind bis dahin schon sichtbar
      translateMissing(loaded);
    } catch (err) {
      console.error("Fehler beim Laden der Notizen:", err);
      setLoadFailed(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [translateMissing]);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes]),
  );

  const refresh = () => {
    setRefreshing(true);
    loadNotes();
  };

  // Auch nach einem Fehler neu laden: Die Notiz kann schon angelegt sein,
  // obwohl die Verarbeitung danach fehlgeschlagen ist.
  const recordAndProcess = (
    localUri: string,
    mode: NoteMode,
    customInstruction?: string,
  ) =>
    api
      .uploadAudioAndProcessNote(localUri, mode, customInstruction)
      .finally(loadNotes);

  const saveRecording = (localUri: string) =>
    api.uploadAudioAndCreateNote(localUri).finally(loadNotes);

  const reprocess = (
    noteId: string,
    mode: NoteMode,
    customInstruction?: string,
  ) => api.processNote(noteId, mode, customInstruction).finally(loadNotes);

  const toggleFavorite = async (note: Note) => {
    const isFavorite = !note.is_favorite;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === note.id ? { ...n, is_favorite: isFavorite } : n,
      ),
    );
    try {
      await api.updateNote(note.id, { is_favorite: isFavorite });
    } catch (err) {
      loadNotes();
      throw err;
    }
  };

  // Geändert wird die Fassung, die gerade zu sehen ist: Übersetzung oder Original
  const update = async (noteId: string, changes: Partial<NoteContent>) => {
    const note = notes.find((n) => n.id === noteId);
    const translation = note && getTranslation(note, language);
    await api.updateNote(
      noteId,
      translation
        ? {
            translations: {
              ...note.translations,
              [language]: { ...translation, ...changes },
            },
          }
        : changes,
    );
    loadNotes();
  };

  const remove = async (noteId: string) => {
    await api.deleteNote(noteId);
    loadNotes();
  };

  return {
    notes: notes.map((note) => localizeNote(note, language)),
    translating,
    translateFailed,
    loading,
    refreshing,
    loadFailed,
    refresh,
    saveRecording,
    recordAndProcess,
    reprocess,
    toggleFavorite,
    update,
    remove,
  };
}
