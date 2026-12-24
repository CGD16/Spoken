# Spoken

App für Sprachnotizen: aufnehmen, automatisch transkribieren (Groq Whisper) und
mit Gemini umwandeln, zum Beispiel in eine To-Do-Liste oder einen Tagebucheintrag.
Gebaut mit Expo SDK 54, Expo Router und Supabase.

## Einrichtung

1. `npm install`
2. `.env` im Projektordner anlegen:

   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   # nur für scripts/poc
   GROQ_API_KEY=...
   GEMINI_API_KEY=...
   ```

3. `npm start`

Das Supabase-Projekt braucht die Tabelle `notes` (Änderungen daran liegen in
`supabase/migrations`), den privaten Storage-Bucket `voice-notes` und die Edge
Functions `process-note` und `translate-notes` mit den Secrets `GROQ_API_KEY`
und `GEMINI_API_KEY`.

## Login

Die Login-Seite ist während der Entwicklung abgeschaltet (`LOGIN_ENABLED` in
`constants/config.ts`). Die App meldet sich dann anonym an; dafür muss in Supabase
„Allow anonymous sign-ins“ aktiv sein.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm start` | Entwicklungsserver starten |
| `npm run lint` | Code mit ESLint prüfen |
| `npm run typecheck` | TypeScript prüfen |

## Struktur

| Ordner | Inhalt |
| --- | --- |
| `app/` | Seiten (Expo Router); `_layout.tsx` regelt Login-Schutz und Sidebar |
| `components/notes/` | Notizliste, Karte, Aufnahme, Bearbeitungsdialoge |
| `components/navigation/` | Sidebar |
| `components/ui/` | Allgemeine Bausteine |
| `context/` | Anmeldung (`AuthContext`) und Einstellungen (`SettingsContext`) |
| `hooks/` | `useNotes`, `useTheme` |
| `lib/` | Supabase-Client, Notizen-Zugriffe, Übersetzungs-Setup |
| `locales/` | Texte auf Deutsch und Englisch |
| `supabase/functions/` | Edge Functions `process-note` und `translate-notes` (Deno) |
| `scripts/poc/` | Testskripte aus der Prototyp-Phase |
