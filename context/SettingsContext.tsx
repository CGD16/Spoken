import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { useAuth } from "@/context/AuthContext";
import i18n from "@/lib/i18n";
import { onRemoteChange } from "@/lib/remoteChanges";
import * as store from "@/lib/settings";
import type { Settings } from "@/types/settings";
import {
  DEFAULTS,
  diffEntries,
  type Entries,
} from "@/utils/settings";

type SettingsContextType = Settings & {
  isDark: boolean;
  isLoading: boolean;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Setzt dieses Gerät zurück, ohne das Konto zu ändern */
  resetSettings: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

const logError = (err: unknown) =>
  console.warn("Einstellungen nicht gespeichert oder abgeglichen:", err);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const { session } = useAuth();
  const userId = session?.user.id;
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [isLoading, setIsLoading] = useState(true);

  // Refs, weil der Abgleich nach jedem Warten den neuesten Stand braucht
  const current = useRef<Settings>(DEFAULTS);
  const pending = useRef<Entries>({});
  const activeUser = useRef<string | undefined>(undefined);
  const syncing = useRef(false);
  const syncAgain = useRef(false);

  const show = useCallback((next: Settings) => {
    if (next.language !== i18n.language) i18n.changeLanguage(next.language);
    current.current = next;
    setSettings(next);
  }, []);

  /** Lädt eigene Änderungen hoch und übernimmt die der anderen Geräte. */
  const sync = useCallback(async () => {
    if (syncing.current) {
      syncAgain.current = true;
      return;
    }
    syncing.current = true;
    try {
      do {
        syncAgain.current = false;
        const user = activeUser.current;
        if (!user) return;
        const merge = await store.prepareSync(user);
        if (activeUser.current !== user) {
          syncAgain.current = true;
          continue;
        }

        const plan = merge(current.current, pending.current);
        show(plan.settings);
        pending.current = plan.upload;
        await store.storeSettings(plan.settings);
        await store.storePending(pending.current);
        await store.storeSyncedUser(user);

        await store.uploadEntries(user, plan.upload);
        // Was währenddessen erneut geändert wurde, bleibt für die nächste Runde
        pending.current = Object.fromEntries(
          Object.entries(pending.current).filter(
            ([key, value]) =>
              !(key in plan.upload) || plan.upload[key] !== value,
          ),
        );
        await store.storePending(pending.current);
      } while (syncAgain.current);
    } catch (err) {
      // Bleibt in pending und wird beim nächsten Abgleich nachgeholt
      logError(err);
    } finally {
      syncing.current = false;
    }
  }, [show]);

  useEffect(() => {
    Promise.all([store.loadSettings(), store.loadPending()])
      .then(([loaded, loadedPending]) => {
        pending.current = loadedPending;
        show(loaded);
      })
      .catch(logError)
      .finally(() => setIsLoading(false));
  }, [show]);

  useEffect(() => {
    activeUser.current = userId;
    if (!userId || isLoading) return;
    sync();
    return onRemoteChange("user_settings", userId, sync);
  }, [userId, isLoading, sync]);

  const updateSetting: SettingsContextType["updateSetting"] = (key, value) => {
    const next = { ...current.current, [key]: value };
    pending.current = {
      ...pending.current,
      ...diffEntries(current.current, next),
    };
    show(next);
    Promise.all([
      store.storeSettings(next),
      store.storePending(pending.current),
    ])
      .catch(logError)
      .then(sync);
  };

  const resetSettings = async () => {
    pending.current = {};
    show(DEFAULTS);
    await store.storeSettings(DEFAULTS);
    await store.storePending({});
    await store.clearSyncedUser();
  };

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        isDark: settings.darkMode ?? systemScheme === "dark",
        isLoading,
        updateSetting,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error(
      "useSettings muss innerhalb von SettingsProvider verwendet werden",
    );
  }
  return context;
}
