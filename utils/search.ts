import type { Note } from "@/types/note";

/** Wahr, wenn jedes Suchwort in Titel, Inhalt, Transkript oder Tags vorkommt. */
export function matchesQuery(note: Note, query: string) {
  const text = [
    note.title,
    note.processed_text,
    note.raw_transcript,
    ...(note.tags ?? []),
  ]
    .join("\n")
    .toLowerCase();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => text.includes(word));
}
