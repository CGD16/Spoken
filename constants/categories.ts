import type { Feather } from "@expo/vector-icons";
import type { Note, NoteMode } from "@/types/note";

type IconName = keyof typeof Feather.glyphMap;

export const MODE_ICONS: Record<NoteMode, IconName> = {
  todo: "check-square",
  diary: "book",
  idea: "zap",
  message: "mail",
  style: "edit-3",
  blog: "file-text",
  custom: "target",
};

export const NOTE_MODES = Object.keys(MODE_ICONS) as NoteMode[];

/** Umgewandelte Notizen liegen unter ihrem Modus, alle anderen unter "original". */
export type Category = NoteMode | "original";

/** Auswahl auf der Kategorien-Seite; "all" zeigt jede Notiz */
export type CategorySelection = Category | "all";

export const CATEGORY_SELECTIONS: CategorySelection[] = [
  ...NOTE_MODES,
  "original",
  "all",
];

export const CATEGORY_ICONS: Record<CategorySelection, IconName> = {
  ...MODE_ICONS,
  original: "mic",
  all: "list",
};

export function getCategory(note: Note): Category {
  const mode = NOTE_MODES.find((m) => m === note.note_type);
  return note.processed_text && mode ? mode : "original";
}

export function matchesSelection(note: Note, selection: CategorySelection) {
  return selection === "all" || getCategory(note) === selection;
}
