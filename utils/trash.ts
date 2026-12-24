import type { Note } from "@/types/note";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Notizen, die länger als `days` Tage im Papierkorb liegen */
export function findExpired(trash: Note[], days: number, now = Date.now()) {
  return trash.filter(
    (note) =>
      note.deleted_at && now - Date.parse(note.deleted_at) > days * DAY_MS,
  );
}
