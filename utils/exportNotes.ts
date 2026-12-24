import type { Note } from "@/types/note";

export type ExportFormat = "md" | "txt";

type Options = {
  format: ExportFormat;
  untitled: string;
  transcriptLabel: string;
  formatDate: (date: string) => string;
};

/** Schreibt alle Notizen untereinander in einen Text. */
export function buildExport(notes: Note[], options: Options) {
  const { format, untitled, transcriptLabel, formatDate } = options;
  const isMarkdown = format === "md";

  return notes
    .map((note) => {
      const title = note.title ?? untitled;
      const parts = [
        isMarkdown ? `# ${title}` : title,
        formatDate(note.created_at),
        note.tags?.map((tag) => `#${tag.trim().replace(/\s+/g, "-")}`).join(" "),
        note.processed_text,
        note.raw_transcript &&
          `${isMarkdown ? `## ${transcriptLabel}` : `${transcriptLabel}:`}\n\n${note.raw_transcript}`,
      ];
      return parts.filter(Boolean).join("\n\n");
    })
    .join(isMarkdown ? "\n\n---\n\n" : `\n\n${"=".repeat(40)}\n\n`)
    .concat("\n");
}
