// Gemini-Aufruf mit Ausweichmodellen, ohne Deno-Abhängigkeiten (lokal testbar).

type Request = {
  model: string;
  contents: string;
  config: Record<string, unknown>;
};

export type GenerateContent = (request: Request) => Promise<{ text?: string }>;

// Falsche Anfrage oder falscher Schlüssel: Da hilft auch kein anderes Modell
const FATAL_STATUS = [400, 401, 403];

/**
 * Fragt die Modelle der Reihe nach und liefert die erste brauchbare
 * JSON-Antwort. Überlastung, Ratenlimit, Serverfehler, Zeitüberschreitung und
 * unvollständige Antworten führen zum nächsten Modell.
 */
export async function generateJson<T>(
  generateContent: GenerateContent,
  models: string[],
  request: Omit<Request, "model">,
  timeoutMs = 15_000,
): Promise<T> {
  let lastError: unknown;
  for (const model of models) {
    try {
      const response = await generateContent({
        ...request,
        model,
        config: {
          ...request.config,
          responseMimeType: "application/json",
          abortSignal: AbortSignal.timeout(timeoutMs),
        },
      });
      return JSON.parse(response.text ?? "");
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status && FATAL_STATUS.includes(status)) throw err;
      console.warn(`${model} fehlgeschlagen, versuche nächstes Modell:`, err);
      lastError = err;
    }
  }
  throw lastError;
}
