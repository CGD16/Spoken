import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { NOTE_MODES } from "@/constants/categories";
import { Themes } from "@/constants/Colors";
import i18n from "@/lib/i18n";
import type {
  DefaultMode,
  RecordingLanguage,
  Template,
  TrashRetention,
} from "@/types/settings";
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
  recordingLanguage: RecordingLanguage;
  defaultMode: DefaultMode;
  templates: Template[];
  trashRetention: TrashRetention;
  /** Aufnahme nach erfolgreicher Umwandlung löschen */
  deleteAudio: boolean;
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
  recordingLanguage: "@setting_recording_language",
  defaultMode: "@setting_default_mode",
  templates: "@setting_templates",
  trashRetention: "@setting_trash_retention",
  deleteAudio: "@setting_delete_audio",
};

const DEFAULTS: Settings = {
  themeName: "blue",
  darkMode: null,
  language: "de",
  dateFormat: "DD.MM.YYYY",
  timeFormat: "24h",
  recordingLanguage: "de",
  defaultMode: "ask",
  templates: [],
  trashRetention: "30",
  deleteAudio: false,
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

function parseTemplates(value: string | null): Template[] {
  try {
    const parsed = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const DEFAULT_MODES: DefaultMode[] = [
  "ask",
  "original",
  ...NOTE_MODES.filter((mode) => mode !== "custom"),
];

export async function loadSettings(): Promise<Settings> {
  const keys = Object.keys(STORAGE_KEYS) as (keyof Settings)[];
  const values = await Promise.all(
    keys.map((key) => AsyncStorage.getItem(STORAGE_KEYS[key])),
  );
  const raw = Object.fromEntries(
    keys.map((key, i) => [key, values[i]]),
  ) as Record<keyof Settings, string | null>;

  return {
    themeName: oneOf(
      raw.themeName,
      Object.keys(Themes) as ThemeName[],
      DEFAULTS.themeName,
    ),
    darkMode:
      raw.darkMode === "true" ? true : raw.darkMode === "false" ? false : null,
    language: oneOf(raw.language, ["de", "en"], DEFAULTS.language),
    dateFormat: oneOf(
      raw.dateFormat,
      ["DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"],
      DEFAULTS.dateFormat,
    ),
    timeFormat: oneOf(raw.timeFormat, ["24h", "12h"], DEFAULTS.timeFormat),
    recordingLanguage: oneOf(
      raw.recordingLanguage,
      ["de", "en", "auto"],
      DEFAULTS.recordingLanguage,
    ),
    defaultMode: oneOf(
      raw.defaultMode,
      DEFAULT_MODES,
      DEFAULTS.defaultMode,
    ),
    templates: parseTemplates(raw.templates),
    trashRetention: oneOf(
      raw.trashRetention,
      ["7", "30", "90", "never"],
      DEFAULTS.trashRetention,
    ),
    deleteAudio: raw.deleteAudio === "true",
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
    const stored = typeof value === "object" ? JSON.stringify(value) : String(value);
    AsyncStorage.setItem(STORAGE_KEYS[key], stored).catch((err) =>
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
