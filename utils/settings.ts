import type { Settings, Template } from "@/types/settings";

export const DEFAULTS: Settings = {
  themeName: "blue",
  darkMode: null,
  language: "de",
  dateFormat: "DD.MM.YYYY",
  timeFormat: "24h",
  recordingLanguage: "de",
  micPermission: "ask",
  defaultMode: "ask",
  templates: [],
  trashRetention: "30",
  deleteAudio: false,
};

/** Einträge fürs Konto: Einstellungen einzeln, jede Vorlage als eigener Eintrag */
export type Entries = Record<string, unknown>;

type SimpleKey = Exclude<keyof Settings, "templates">;

const ALLOWED: { [K in SimpleKey]: readonly Settings[K][] } = {
  themeName: ["blue", "pink", "green", "red", "yellow", "violet"],
  darkMode: [null, true, false],
  language: ["de", "en"],
  dateFormat: ["DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"],
  timeFormat: ["24h", "12h"],
  recordingLanguage: ["de", "en", "auto"],
  micPermission: ["ask", "session", "always"],
  defaultMode: [
    "ask",
    "original",
    "todo",
    "diary",
    "idea",
    "message",
    "style",
    "blog",
  ],
  trashRetention: ["7", "30", "90", "never"],
  deleteAudio: [true, false],
};

const SIMPLE_KEYS = Object.keys(ALLOWED) as SimpleKey[];
const TEMPLATE_PREFIX = "template:";

const isTemplateContent = (
  value: unknown,
): value is Omit<Template, "id"> => {
  const template = value as Partial<Template> | null | undefined;
  return (
    typeof template?.name === "string" &&
    typeof template.instruction === "string"
  );
};

export function toEntries({ templates, ...settings }: Settings): Entries {
  return {
    ...settings,
    ...Object.fromEntries(
      templates.map(({ id, name, instruction }) => [
        TEMPLATE_PREFIX + id,
        { name, instruction },
      ]),
    ),
  };
}

/** Was sich geändert hat; gelöschte Vorlagen stehen als null darin. */
export function diffEntries(before: Settings, after: Settings): Entries {
  const old = toEntries(before);
  const next = toEntries(after);
  const changes: Entries = {};
  for (const key of new Set([...Object.keys(old), ...Object.keys(next)])) {
    if (JSON.stringify(old[key]) !== JSON.stringify(next[key])) {
      changes[key] = next[key] ?? null;
    }
  }
  return changes;
}

/** Übernimmt Einträge; unbekannte oder ungültige Werte werden ignoriert. */
export function applyEntries(settings: Settings, entries: Entries): Settings {
  const next: Record<string, unknown> = { ...settings };
  for (const key of SIMPLE_KEYS) {
    const allowed: readonly unknown[] = ALLOWED[key];
    if (key in entries && allowed.includes(entries[key])) {
      next[key] = entries[key];
    }
  }

  const templates = new Map(settings.templates.map((item) => [item.id, item]));
  for (const [key, value] of Object.entries(entries)) {
    if (!key.startsWith(TEMPLATE_PREFIX)) continue;
    const id = key.slice(TEMPLATE_PREFIX.length);
    if (value === null) templates.delete(id);
    else if (isTemplateContent(value)) {
      templates.set(id, {
        id,
        name: value.name,
        instruction: value.instruction,
      });
    }
  }
  // Die ID ist der Zeitpunkt des Anlegens: überall dieselbe Reihenfolge
  next.templates = [...templates.values()].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
  return next as Settings;
}

export type SyncPlan = {
  settings: Settings;
  /** Einträge, die noch zum Konto hochgeladen werden müssen */
  upload: Entries;
};

/**
 * Führt Gerät und Konto zusammen. Noch nicht hochgeladene Änderungen gewinnen,
 * sonst zählt der Stand im Konto.
 */
export function planSync(
  local: Settings,
  pending: Entries,
  remote: Entries,
  account: "first" | "same" | "other",
): SyncPlan {
  // Daten eines anderen Kontos auf demselben Gerät nicht übernehmen
  if (account === "other") {
    return { settings: applyEntries(DEFAULTS, remote), upload: {} };
  }
  const upload = { ...pending };
  if (account === "first") {
    // Bisher nur auf diesem Gerät gespeichert: hochladen, was im Konto fehlt
    for (const [key, value] of Object.entries(diffEntries(DEFAULTS, local))) {
      if (!(key in remote)) upload[key] = value;
    }
  }
  return { settings: applyEntries(local, { ...remote, ...upload }), upload };
}
