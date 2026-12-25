import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import type { Settings, Template } from "@/types/settings";
import {
  applyEntries,
  DEFAULTS,
  planSync,
  type Entries,
} from "@/utils/settings";

const STORAGE_KEYS: Record<keyof Settings, string> = {
  themeName: "@setting_color_theme",
  darkMode: "@setting_dark_mode",
  language: "@setting_language",
  dateFormat: "@setting_date_format",
  timeFormat: "@setting_time_format",
  recordingLanguage: "@setting_recording_language",
  micPermission: "@setting_mic_permission",
  defaultMode: "@setting_default_mode",
  templates: "@setting_templates",
  trashRetention: "@setting_trash_retention",
  deleteAudio: "@setting_delete_audio",
};
const PENDING_KEY = "@sync_pending";
const USER_KEY = "@sync_user";

const KEYS = Object.keys(STORAGE_KEYS) as (keyof Settings)[];

function parseJson<T>(value: string | null, fallback: T): T {
  try {
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

// Texte liegen ohne Anführungszeichen im Speicher, alles andere als JSON
const LITERALS: Record<string, unknown> = { true: true, false: false, null: null };

export async function loadSettings(): Promise<Settings> {
  const values = await Promise.all(
    KEYS.map((key) => AsyncStorage.getItem(STORAGE_KEYS[key])),
  );
  const entries: Entries = {};
  KEYS.forEach((key, i) => {
    const value = values[i];
    if (value === null) return;
    if (key !== "templates") {
      entries[key] = value in LITERALS ? LITERALS[value] : value;
      return;
    }
    const templates = parseJson<Template[]>(value, []);
    if (!Array.isArray(templates)) return;
    for (const { id, ...content } of templates) {
      entries[`template:${id}`] = content;
    }
  });
  return applyEntries(DEFAULTS, entries);
}

export async function storeSettings(settings: Settings) {
  await Promise.all(
    KEYS.map((key) => {
      const value = settings[key];
      return AsyncStorage.setItem(
        STORAGE_KEYS[key],
        typeof value === "string" ? value : JSON.stringify(value),
      );
    }),
  );
}

/** Änderungen, die noch nicht im Konto gespeichert sind (z. B. offline) */
export const loadPending = async () =>
  parseJson<Entries>(await AsyncStorage.getItem(PENDING_KEY), {});

export const storePending = (pending: Entries) =>
  AsyncStorage.setItem(PENDING_KEY, JSON.stringify(pending));

/** Konto, mit dem dieses Gerät zuletzt abgeglichen wurde */
export const loadSyncedUser = () => AsyncStorage.getItem(USER_KEY);
export const storeSyncedUser = (userId: string) =>
  AsyncStorage.setItem(USER_KEY, userId);
export const clearSyncedUser = () => AsyncStorage.removeItem(USER_KEY);

export async function fetchEntries(userId: string): Promise<Entries> {
  const { data, error } = await supabase
    .from("user_settings")
    .select("key, value")
    .eq("user_id", userId);
  if (error) throw error;
  return Object.fromEntries(data.map(({ key, value }) => [key, value]));
}

export async function uploadEntries(userId: string, entries: Entries) {
  const rows = Object.entries(entries).map(([key, value]) => ({
    user_id: userId,
    key,
    value,
  }));
  if (rows.length === 0) return;
  const { error } = await supabase.from("user_settings").upsert(rows);
  if (error) throw error;
}

/**
 * Lädt den Stand im Konto. Das Zusammenführen kommt erst danach, damit auch
 * Änderungen zählen, die während des Ladens passiert sind.
 */
export async function prepareSync(userId: string) {
  const [remote, syncedUser] = await Promise.all([
    fetchEntries(userId),
    loadSyncedUser(),
  ]);
  const account = !syncedUser
    ? "first"
    : syncedUser === userId
      ? "same"
      : "other";
  return (local: Settings, pending: Entries) =>
    planSync(local, pending, remote, account);
}
