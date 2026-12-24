import { RESET_PASSWORD_URL } from "@/constants/config";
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

/** Schickt eine Mail mit einem Link zur Seite app/reset-password.tsx. */
export function requestPasswordReset(email: string) {
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: RESET_PASSWORD_URL,
  });
}

export type RecoveryTokens = { access_token: string; refresh_token: string };

/** Liest die Tokens, die Supabase an den Link aus der Mail anhängt (#access_token=...). */
export function parseRecoveryTokens(hash: string): RecoveryTokens | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (params.get("type") !== "recovery" || !access_token || !refresh_token) {
    return null;
  }
  return { access_token, refresh_token };
}

/** Meldet mit den Tokens aus der Mail an und setzt das neue Passwort. */
export async function resetPassword(tokens: RecoveryTokens, password: string) {
  const { error: sessionError } = await supabase.auth.setSession(tokens);
  if (sessionError) throw sessionError;

  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Löscht das Konto mit allen Notizen und Aufnahmen auf dem Server. */
export async function deleteAccount() {
  const { error } = await supabase.functions.invoke("delete-account", { method: "POST" });
  if (error) throw error;
}
