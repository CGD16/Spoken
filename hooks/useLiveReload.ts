import { useIsFocused } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { onRemoteChange } from "@/lib/remoteChanges";

/** Lädt beim Öffnen der Seite und bei jeder Änderung an den Notizen neu. */
export function useLiveReload(reload: () => void) {
  const { session } = useAuth();
  const userId = session?.user.id;
  // Nicht useFocusEffect: Das bleibt nach dem ersten Login aus, weil die Seite
  // erst durch Stack.Protected freigeschaltet wird.
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isFocused) return;
    reload();
    if (userId) return onRemoteChange("notes", userId, reload);
  }, [isFocused, reload, userId]);
}
