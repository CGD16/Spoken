import { useCallback, useEffect, useRef, useState } from "react";
import MicConsentDialog from "@/components/notes/MicConsentDialog";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import type { MicPermission } from "@/types/settings";

/** Benutzer mit Erlaubnis für diese Sitzung; gilt bis zum Neustart der App. */
let sessionGrantedTo: string | undefined;

/**
 * Fragt vor einer Aufnahme je nach Einstellung nach dem Mikrofon. Die Abfrage
 * von Browser oder Handy kommt unabhängig davon.
 */
export function useMicConsent() {
  const { session } = useAuth();
  const { micPermission, updateSetting } = useSettings();
  const userId = session?.user.id;
  const [asking, setAsking] = useState(false);
  const resolve = useRef<((allowed: boolean) => void) | undefined>(undefined);

  // Der Aufnahmeknopf behält seine erste Version von confirm. Über die Ref
  // zählt trotzdem immer die aktuelle Einstellung.
  const allowed = useRef(false);
  useEffect(() => {
    allowed.current =
      micPermission === "always" ||
      (micPermission === "session" && !!userId && sessionGrantedTo === userId);
  });

  const confirm = useCallback(async () => {
    if (allowed.current) return true;
    setAsking(true);
    return new Promise<boolean>((done) => {
      resolve.current = done;
    });
  }, []);

  const answer = (choice: MicPermission | null) => {
    setAsking(false);
    if (choice) {
      sessionGrantedTo = choice === "session" ? userId : undefined;
      if (choice !== micPermission) updateSetting("micPermission", choice);
    }
    resolve.current?.(choice !== null);
  };

  return {
    confirm,
    dialog: <MicConsentDialog visible={asking} onAnswer={answer} />,
  };
}
