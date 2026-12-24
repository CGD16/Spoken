import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { Themes } from "@/constants/Colors";
import i18n from "@/lib/i18n";
import type { DateFormat, TimeFormat } from "@/utils/formatDate";

export type ThemeName = keyof typeof Themes;
export type Language = "de" | "en";

type Settings = {
  themeName: ThemeName;
  /** null = Systemeinstellung übernehmen */
  darkMode: boolean | null;
  language: Language;
  dateFormat: DateFormat;
  timeFormat: TimeFormat;
};

type SettingsContextType = Settings & {
  isDark: boolean;
  isLoading: boolean;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
};

const STORAGE_KEYS: Record<keyof Settings, string> = {
  themeName: "@setting_color_theme",
  darkMode: "@setting_dark_mode",
  language: "@setting_language",
  dateFormat: "@setting_date_format",
  timeFormat: "@setting_time_format",
};

const DEFAULTS: Settings = {
  themeName: "blue",
  darkMode: null,
  language: "de",
  dateFormat: "DD.MM.YYYY",
  timeFormat: "24h",
};

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined,
);

function oneOf<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

async function loadSettings(): Promise<Settings> {
  const [themeName, darkMode, language, dateFormat, timeFormat] =
    await Promise.all(
      [
        STORAGE_KEYS.themeName,
        STORAGE_KEYS.darkMode,
        STORAGE_KEYS.language,
        STORAGE_KEYS.dateFormat,
        STORAGE_KEYS.timeFormat,
      ].map((key) => AsyncStorage.getItem(key)),
    );

  return {
    themeName: oneOf(
      themeName,
      Object.keys(Themes) as ThemeName[],
      DEFAULTS.themeName,
    ),
    darkMode: darkMode === null ? null : darkMode === "true",
    language: oneOf(language, ["de", "en"], DEFAULTS.language),
    dateFormat: oneOf(
      dateFormat,
      ["DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"],
      DEFAULTS.dateFormat,
    ),
    timeFormat: oneOf(timeFormat, ["24h", "12h"], DEFAULTS.timeFormat),
  };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings()
      .then(async (loaded) => {
        await i18n.changeLanguage(loaded.language);
        setSettings(loaded);
      })
      .catch((err) =>
        console.error("Fehler beim Laden der Einstellungen:", err),
      )
      .finally(() => setIsLoading(false));
  }, []);

  const updateSetting: SettingsContextType["updateSetting"] = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === "language") i18n.changeLanguage(value as Language);
    AsyncStorage.setItem(STORAGE_KEYS[key], String(value)).catch((err) =>
      console.error("Fehler beim Speichern der Einstellung:", err),
    );
  };

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        isDark: settings.darkMode ?? systemScheme === "dark",
        isLoading,
        updateSetting,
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
