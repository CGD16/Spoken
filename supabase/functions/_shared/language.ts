// Sprache der Aufnahme, ohne Deno-Abhängigkeiten (lokal testbar).

/** Auswahl in den Einstellungen; "auto" lässt Whisper die Sprache erkennen */
export const RECORDING_LANGUAGES = ["de", "en", "auto"];

const CODES: Record<string, string> = { german: "de", english: "en" };

/** Whisper meldet erkannte Sprachen als Namen, z. B. "German". */
export function toLanguageCode(detected: string | undefined): string | null {
  const name = detected?.trim().toLowerCase();
  return name ? (CODES[name] ?? name) : null;
}

const NAMES: Record<string, string> = { de: "Deutsch", en: "Englisch" };

/** Ohne diese Vorgabe antwortet Gemini oft in der Sprache des Prompts. */
export function languageInstruction(language: string | null, isCustom: boolean) {
  const target = NAMES[language ?? ""] ? `auf ${NAMES[language!]}` : "in der Sprache der Notiz";
  const exception = isCustom ? ", sofern die Anweisung oben keine andere Sprache verlangt" : "";
  return `Schreibe Titel, Text und Tags ${target}${exception}.`;
}
