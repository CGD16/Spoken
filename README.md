# Spoken

App für Sprachnotizen: aufnehmen, automatisch transkribieren (Groq Whisper) und
mit Gemini umwandeln, zum Beispiel in eine To-Do-Liste oder einen Tagebucheintrag.
Gebaut mit Expo SDK 54, Expo Router und Supabase.

## Funktionen

- **Aufnehmen und umwandeln:** To-Do-Liste, Tagebucheintrag, Ideen-Notiz,
  Nachrichten-Entwurf, besserer Stil, Blogartikel oder eine eigene Anweisung.
  Aufnahmen lassen sich auch ohne Umwandlung speichern.
- **Kategorien:** Notizen nach gewähltem Modus; nicht umgewandelte liegen unter
  „Original“, „Alle“ zeigt jede Notiz.
- **Tags:** Die KI vergibt sie, mehrere lassen sich als Filter kombinieren. Ein
  Tipp auf einen Tag in einer Notiz öffnet die Tags-Seite mit diesem Filter.
- **Suche:** Suchfeld auf allen Notizseiten; durchsucht Titel, Inhalt, Tags und
  Transkript.
- **Favoriten** und nachträgliches Bearbeiten von Titel, Tags und Ergebnis.
- **Deutsch und Englisch:** Auf Englisch werden auch Titel, Inhalt und Tags der
  Notizen übersetzt.
- **Einstellungen:** Farbthema, Dunkelmodus, Datums- und Uhrzeitformat.

Der Papierkorb ist noch ein Platzhalter: Gelöschte Notizen sind endgültig weg.
Aufnahmen werden immer als Deutsch transkribiert.

## Bedienung

### Notiz aufnehmen

1. Auf der Seite **Notizen** unten rechts auf das Mikrofon tippen. Beim ersten Mal
   den Mikrofonzugriff erlauben.
2. Sprechen und zum Beenden noch einmal auf das Mikrofon tippen. Zum Verwerfen das
   Mikrofon während der Aufnahme nach links ziehen und loslassen.
3. Auswählen, was aus der Aufnahme werden soll, zum Beispiel **To-Do-Liste**. Bei
   **Eigener Modus** eine eigene Anweisung eingeben und auf **Anwenden** tippen.

Wer **Ohne Umwandlung speichern** wählt oder die Auswahl schließt, behält die
Aufnahme als Original und kann sie später umwandeln.

### Mit Notizen arbeiten

| Aktion | So geht es |
| --- | --- |
| Ganz lesen und Aufnahme anhören | Auf die Notiz tippen |
| Als Favorit markieren | Stern antippen |
| Titel, Tags oder Ergebnis ändern | Stift antippen |
| Löschen (endgültig) | Stift antippen, dann **Löschen** |
| Umwandeln oder anders umwandeln | Drei Punkte antippen und Modus wählen |

Erneutes Umwandeln ersetzt Titel, Ergebnis und Tags, auch von Hand geänderte.

### Notizen wiederfinden

- **Suchfeld:** ein oder mehrere Wörter eingeben; angezeigt werden Notizen, die alle
  Wörter enthalten. Das ✕ leert das Feld.
- **Kategorien:** oben eine Kategorie antippen. Die Zahl zeigt, wie viele Notizen
  darin liegen.
- **Tags:** einen oder mehrere Tags antippen; angezeigt werden Notizen, die alle
  gewählten Tags haben. Ein Tipp auf einen gewählten Tag entfernt ihn wieder.
- **Favoriten:** alle Notizen mit Stern.

Die neueste Notiz steht immer oben. Das Menüsymbol oben links klappt die
Seitenleiste ein und aus.

### Sprache und Aussehen

Unter **Einstellungen** lassen sich Dunkelmodus, Farbthema, Sprache sowie Datums- und
Uhrzeitformat ändern. Nach dem Wechsel auf Englisch erscheinen die Notizen kurz auf
Deutsch, bis die Übersetzung fertig ist.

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

3. `npm start`, danach `w` für den Browser oder `a` für Android drücken

### Supabase

Das Projekt braucht:

- die Tabelle `notes` mit RLS, sodass jeder nur die eigenen Notizen sieht. Das
  Grundschema liegt nicht im Repo; `supabase/migrations` enthält nur die
  Erweiterung um `translations`.
- den privaten Storage-Bucket `voice-notes`
- die Secrets `GROQ_API_KEY` und `GEMINI_API_KEY`
- die Edge Functions, veröffentlicht mit:

  ```bash
  supabase functions deploy process-note --use-api --project-ref <ref>
  supabase functions deploy translate-notes --use-api --project-ref <ref>
  ```

## Login

Die Login-Seite ist während der Entwicklung abgeschaltet (`LOGIN_ENABLED` in
`constants/config.ts`). Die App meldet sich dann anonym an; dafür muss in Supabase
„Allow anonymous sign-ins“ aktiv sein. Jedes Gerät bekommt so einen eigenen
Testbenutzer mit eigenen Notizen.

Vor der Veröffentlichung `LOGIN_ENABLED` auf `true` setzen und die anonyme
Anmeldung in Supabase wieder ausschalten.

## Übersetzung

Das deutsche Original bleibt immer erhalten. Übersetzungen liegen in
`notes.translations` und werden nur neu erstellt, wenn sich das Original ändert.
Wer eine Notiz auf Englisch bearbeitet, ändert nur die englische Fassung; eine
spätere Änderung am Original überschreibt sie. Das Transkript wird nicht übersetzt.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm start` | Entwicklungsserver starten |
| `npm run web` | Direkt im Browser starten |
| `npm run lint` | Code mit ESLint prüfen |
| `npm run typecheck` | TypeScript prüfen |

## Struktur

| Ordner | Inhalt |
| --- | --- |
| `app/` | Seiten (Expo Router); `_layout.tsx` regelt Login-Schutz und Sidebar |
| `components/notes/` | Notizliste, Karte, Aufnahme, Filter, Bearbeitungsdialoge |
| `components/navigation/` | Sidebar |
| `components/ui/` | Allgemeine Bausteine, z. B. Suchfeld und Chip |
| `constants/` | Farbthemen, Kategorien, Login-Schalter |
| `context/` | Anmeldung (`AuthContext`) und Einstellungen (`SettingsContext`) |
| `hooks/` | `useNotes`, `useTagSelection`, `useTheme` |
| `lib/` | Supabase-Client, Notizen-Zugriffe, Übersetzung der Notizen, i18n-Setup |
| `locales/` | Texte der Oberfläche auf Deutsch und Englisch |
| `types/` | Gemeinsame TypeScript-Typen |
| `utils/` | Datumsformat, Suche, Tag-Auswertung |
| `supabase/functions/` | Edge Functions `process-note` und `translate-notes` (Deno) |
| `supabase/migrations/` | Änderungen an der Datenbank |
| `scripts/poc/` | Testskripte aus der Prototyp-Phase |
