import { AppState } from "react-native";
import { supabase } from "@/lib/supabase";

const DEBOUNCE_MS = 400;
let channelCount = 0;

/**
 * Meldet Änderungen von anderen Geräten: sofort über Realtime und beim
 * Zurückkehren in die App, weil die Verbindung im Hintergrund abreißt.
 */
export function onRemoteChange(
  table: "notes" | "user_settings",
  userId: string,
  onChange: () => void,
) {
  // Eine Umwandlung ändert die Notiz mehrmals kurz nacheinander
  let timer: ReturnType<typeof setTimeout> | undefined;
  const notify = () => {
    clearTimeout(timer);
    timer = setTimeout(onChange, DEBOUNCE_MS);
  };

  const channel = supabase
    .channel(`${table}-${++channelCount}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table, filter: `user_id=eq.${userId}` },
      notify,
    )
    .subscribe();
  const appState = AppState.addEventListener("change", (state) => {
    if (state === "active") notify();
  });

  return () => {
    clearTimeout(timer);
    appState.remove();
    supabase.removeChannel(channel);
  };
}
