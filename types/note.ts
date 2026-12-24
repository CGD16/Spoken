export type NoteContent = {
  title: string | null;
  processed_text: string | null;
  tags: string[] | null;
};

/** source ist der Stand des Originals, aus dem übersetzt wurde. */
export type NoteTranslation = NoteContent & { source: NoteContent };

export type Note = NoteContent & {
  id: string;
  audio_url: string | null;
  raw_transcript: string | null;
  note_type: string | null;
  status: string;
  created_at: string;
  is_favorite: boolean | null;
  /** Sprache der Aufnahme; fehlt bei älteren Notizen (Deutsch) */
  language?: string | null;
  /** Eigene Vorlage, mit der die Notiz umgewandelt wurde */
  template_id?: string | null;
  /** Gesetzt, wenn die Notiz im Papierkorb liegt */
  deleted_at?: string | null;
  translations?: Record<string, NoteTranslation> | null;
};

export type NoteMode =
  | "todo"
  | "diary"
  | "idea"
  | "message"
  | "style"
  | "blog"
  | "custom";
