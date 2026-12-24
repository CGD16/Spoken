// Löscht das Konto des angemeldeten Users mit allen Aufnahmen und Notizen.
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const PAGE_SIZE = 100;

export default {
  fetch: withSupabase({ auth: "user" }, async (_req, ctx) => {
    // Nur die ID aus dem geprüften Token verwenden, nie eine aus der Anfrage
    const userId = ctx.userClaims?.id;
    if (!userId) return Response.json({ error: "Nicht eingeloggt" }, { status: 401 });

    // Das Konto kommt zuletzt, damit sich ein Fehler davor wiederholen lässt
    const bucket = ctx.supabaseAdmin.storage.from("voice-notes");
    while (true) {
      const { data: files, error: listError } = await bucket.list(userId, { limit: PAGE_SIZE });
      if (listError) throw listError;
      if (files.length === 0) break;
      const { data: removed, error: removeError } = await bucket.remove(
        files.map((file) => `${userId}/${file.name}`),
      );
      if (removeError) throw removeError;
      if (removed.length === 0) throw new Error("Aufnahmen konnten nicht gelöscht werden");
    }

    const { error: notesError } = await ctx.supabaseAdmin
      .from("notes")
      .delete()
      .eq("user_id", userId);
    if (notesError) throw notesError;

    const { error: userError } = await ctx.supabaseAdmin.auth.admin.deleteUser(userId);
    if (userError) throw userError;

    return Response.json({ success: true });
  }),
};
