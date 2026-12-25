import type { Themes } from "@/constants/Colors";
import type { NoteMode } from "@/types/note";
import type { DateFormat, TimeFormat } from "@/utils/formatDate";

export type ThemeName = keyof typeof Themes;
export type Language = "de" | "en";
export type RecordingLanguage = "de" | "en" | "auto";

/** Tage, nach denen gelöschte Notizen endgültig verschwinden */
export type TrashRetention = "7" | "30" | "90" | "never";

/** Gespeicherte Anweisung für den eigenen Modus */
export type Template = { id: string; name: string; instruction: string };

/** Was nach einer Aufnahme passiert; "ask" öffnet die Auswahl */
export type DefaultMode = "ask" | "original" | Exclude<NoteMode, "custom">;

/** Wann Spoken vor einer Aufnahme fragt: jedes Mal, einmal pro Sitzung oder nie */
export type MicPermission = "ask" | "session" | "always";

export type Settings = {
  themeName: ThemeName;
  /** null = Systemeinstellung übernehmen */
  darkMode: boolean | null;
  language: Language;
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
  recordingLanguage: RecordingLanguage;
  micPermission: MicPermission;
  defaultMode: DefaultMode;
  templates: Template[];
  trashRetention: TrashRetention;
  /** Aufnahme nach erfolgreicher Umwandlung löschen */
  deleteAudio: boolean;
};
