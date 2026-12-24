import type { NoteMode } from "@/types/note";

export type RecordingLanguage = "de" | "en" | "auto";

/** Tage, nach denen gelöschte Notizen endgültig verschwinden */
export type TrashRetention = "7" | "30" | "90" | "never";

/** Gespeicherte Anweisung für den eigenen Modus */
export type Template = { id: string; name: string; instruction: string };

/** Was nach einer Aufnahme passiert; "ask" öffnet die Auswahl */
export type DefaultMode = "ask" | "original" | Exclude<NoteMode, "custom">;
