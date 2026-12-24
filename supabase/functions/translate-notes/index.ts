// Übersetzt Notizen des angemeldeten Users und speichert das Ergebnis in
// notes.translations, damit jede Notiz nur einmal übersetzt werden muss.
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { GoogleGenAI } from "npm:@google/genai";
import { TARGET_LANGUAGES, translateContents } from "./translate.ts";

const ai = new GoogleGenAI({ apiKey: Deno.env.get("GEMINI_API_KEY") });

const MAX_NOTES = 10;

export default {
  // Wie bei process-note: ctx.supabase ist per RLS auf den User beschränkt
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    const { noteIds, language } = await req.json();

    if (!Object.hasOwn(TARGET_LANGUAGES, language)) {
      return Response.json({ error: `Unbekannte Sprache: ${language}` }, { status: 400 });
    }
    if (!Array.isArray(noteIds) || noteIds.length === 0 || noteIds.length > MAX_NOTES) {
      return Response.json({ error: `1 bis ${MAX_NOTES} noteIds erwartet` }, { status: 400 });
    }

    const { data: notes, error: notesError } = await ctx.supabase
      .from("notes")
      .select("id, title, processed_text, tags, translations")
      .in("id", noteIds);
    if (notesError) throw notesError;

    // Bisherige Tags mitgeben, damit derselbe Tag nicht verschieden übersetzt wird
    const { data: tagRows, error: tagError } = await ctx.supabase
      .from("notes")
      .select(`tags:translations->${language}->tags`)
      .not(`translations->${language}`, "is", null)
      .limit(200);
    if (tagError) throw tagError;
    const knownTags = [
      ...new Set(tagRows.flatMap((row: { tags: string[] | null }) => row.tags ?? [])),
    ] as string[];

    const results = await translateContents(
      (request) => ai.models.generateContent(request),
      notes,
      language,
      knownTags,
    );

    const translations: Record<string, unknown> = {};
    for (const [i, note] of notes.entries()) {
      if (!results[i]) continue;
      // source: Stand des Originals. Ändert es sich, ist die Übersetzung veraltet.
      const translation = {
        ...results[i],
        source: { title: note.title, processed_text: note.processed_text, tags: note.tags },
      };
      const { error } = await ctx.supabase
        .from("notes")
        .update({ translations: { ...note.translations, [language]: translation } })
        .eq("id", note.id);
      if (error) throw error;
      translations[note.id] = translation;
    }

    return Response.json({ translations });
  }),
};
