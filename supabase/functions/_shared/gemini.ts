// Gemini-Aufruf mit Ausweichmodellen, ohne Deno-Abhängigkeiten (lokal testbar).

type Request = {
  model: string;
  contents: string;
  config: Record<string, unknown>;
};

export type GenerateContent = (request: Request) => Promise<{ text?: string }>;

/**
 * Probiert die Modelle der Reihe nach. Weiter geht es bei Überlastung (503),
 * Ratenlimit (429) oder wenn ein Modell nicht rechtzeitig antwortet.
 */
export async function generateWithFallback(
  generateContent: GenerateContent,
  models: string[],
  request: Omit<Request, "model">,
  timeoutMs = 20_000,
) {
  let lastError: unknown;
  for (const model of models) {
    const abortSignal = AbortSignal.timeout(timeoutMs);
    try {
      return await generateContent({
        ...request,
        model,
        config: { ...request.config, abortSignal },
      });
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (!abortSignal.aborted && status !== 503 && status !== 429) throw err;
      console.warn(`${model} nicht verfügbar, versuche nächstes Modell:`, err);
      lastError = err;
    }
  }
  throw lastError;
}
