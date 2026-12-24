import type { Note } from "@/types/note";

/** Schreibweisen wie "Einkauf" und "einkauf" gelten als derselbe Tag. */
export const normalizeTag = (tag: string) => tag.trim().toLowerCase();

export type TagCount = { key: string; label: string; count: number };

/** Alle Tags mit der Anzahl ihrer Notizen, häufigste zuerst. */
export function countTags(notes: Note[]): TagCount[] {
  const tags = new Map<string, TagCount>();

  for (const note of notes) {
    const seen = new Set<string>();
    for (const label of note.tags ?? []) {
      const key = normalizeTag(label);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const entry = tags.get(key);
      if (entry) entry.count++;
      else tags.set(key, { key, label: label.trim(), count: 1 });
    }
  }

  return [...tags.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );
}

/** Wahr, wenn die Notiz alle gewählten Tags hat (und überhaupt welche). */
export function hasAllTags(note: Note, selected: string[]) {
  const keys = (note.tags ?? []).map(normalizeTag);
  return (
    keys.length > 0 && selected.every((tag) => keys.includes(normalizeTag(tag)))
  );
}
