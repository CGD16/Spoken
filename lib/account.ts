import { supabase } from "@/lib/supabase";

export class WrongPasswordError extends Error {}

export async function changePassword(email: string, current: string, next: string) {
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password: current,
  });
  if (loginError?.code === "invalid_credentials") throw new WrongPasswordError();
  if (loginError) throw loginError;

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) throw error;
}

/** Löscht das Konto mit allen Notizen und Aufnahmen auf dem Server. */
export async function deleteAccount() {
  const { error } = await supabase.functions.invoke("delete-account", { method: "POST" });
  if (error) throw error;
}
