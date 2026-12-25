# Spoken

[English](README.md) · **Deutsch**

App für Sprachnotizen: aufnehmen, automatisch transkribieren (Groq Whisper) und
mit Gemini umwandeln, zum Beispiel in eine To-Do-Liste oder einen Tagebucheintrag.
Gebaut mit Expo SDK 58, Expo Router und Supabase.

## Spoken nutzen

### Im Browser

**[Spoken im Browser öffnen](https://cgd16.github.io/spoken/)**

Ohne Installation, am Computer und auf dem Handy. Mit E-Mail und Passwort anmelden oder
ein Konto erstellen und bei der ersten Aufnahme den Mikrofonzugriff erlauben.

### Download

**[Spoken für Android herunterladen (APK)](https://github.com/CGD16/Spoken/releases/latest/download/spoken.apk)**

Link auf dem Android-Handy öffnen, die geladene Datei antippen und die Installation aus
dieser Quelle erlauben. Danach mit E-Mail und Passwort anmelden oder ein Konto erstellen.

## Versionen

### 1.0.2

- **Neues Aussehen:** Die Modus-Auswahl und das Bearbeiten-Menü schweben als Milchglas-Karte
  vor dem unscharfen Hintergrund (auf Android ab Version 12). Ein x schließt sie.
- **Mikrofon-Erlaubnis:** Spoken fragt vor der Aufnahme: immer erlauben, für diese Sitzung
  oder nur dieses Mal. Die Wahl lässt sich in den Einstellungen ändern.

### 1.0.1

- **Passwort vergessen:** Auf der Login-Seite lässt sich ein Link per E-Mail anfordern,
  um ein neues Passwort festzulegen.
- **Webversion:** Spoken läuft jetzt auch ohne Installation im Browser.

### 1.0.0

- Erste Android-Version mit allen Grundfunktionen, siehe [Funktionen](#funktionen).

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
- **Deutsch und Englisch:** Oberfläche in beiden Sprachen. Titel, Inhalt und Tags
  von Notizen in einer anderen Sprache werden übersetzt.
- **Auf allen Geräten gleich:** Notizen, Vorlagen und Einstellungen hängen am Konto.
- **Papierkorb:** Gelöschte Notizen lassen sich wiederherstellen und verschwinden
  nach 7, 30 oder 90 Tagen (oder nie) endgültig.
- **Eigene Vorlagen:** eigene Anweisungen speichern, z. B. für Einkaufslisten. In der
  Seitenleiste unter „Favoriten“ aufklappen; jede Vorlage zeigt ihre Notizen und
  wandelt neue Aufnahmen dort direkt um.
- **Einstellungen:** Mikrofon-Erlaubnis, Aufnahmesprache, Standardmodus, Aussehen,
  Formate, Export (Markdown/Text), Audio nach Umwandlung löschen, Konto.

Abgelaufene Notizen im Papierkorb werden beim Start der App gelöscht, nicht
automatisch auf dem Server.

## Bedienung

### Notiz aufnehmen

1. Auf der Seite **Notizen** unten rechts auf das Mikrofon tippen und den
   Mikrofonzugriff erlauben: immer, für diese Sitzung oder nur dieses Mal. Die Wahl
   lässt sich unter **Einstellungen → Mikrofon-Erlaubnis** ändern.
2. Sprechen und zum Beenden noch einmal auf das Mikrofon tippen. Zum Verwerfen das
   Mikrofon während der Aufnahme nach links ziehen und loslassen.
3. Auswählen, was aus der Aufnahme werden soll, zum Beispiel **To-Do-Liste**. Bei
   **Eigener Modus** eine eigene Anweisung eingeben und auf **Anwenden** tippen.

Die Auswahl entfällt, wenn unter **Einstellungen → Nach der Aufnahme** ein fester
Modus gewählt ist oder die Aufnahme auf der Seite einer eigenen Vorlage startet.

Wer **Ohne Umwandlung speichern** wählt oder die Auswahl schließt, behält die
Aufnahme als Original und kann sie später umwandeln.

### Mit Notizen arbeiten

| Aktion | So geht es |
| --- | --- |
| Ganz lesen und Aufnahme anhören | Auf die Notiz tippen |
| Als Favorit markieren | Stern antippen |
| Titel, Tags oder Ergebnis ändern | Stift antippen |
| In den Papierkorb verschieben | Stift antippen, dann **Löschen** |
| Wiederherstellen oder endgültig löschen | Seite **Papierkorb** öffnen |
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
- **Eigene Vorlagen:** in der Seitenleiste aufklappen und eine Vorlage antippen.

Die neueste Notiz steht immer oben. Das Menüsymbol oben links klappt die
Seitenleiste ein und aus. In der Handy-App ist sie im Hochformat ausgeblendet, bis man
das Menüsymbol antippt.

### Sprache und Aussehen

Unter **Einstellungen** lassen sich Dunkelmodus, Farbthema, Sprache sowie Datums- und
Uhrzeitformat ändern. Notizen in einer anderen Sprache erscheinen kurz im Original,
bis die Übersetzung fertig ist.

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

3. `npm start`, danach `w` für den Browser oder `a` für Android drücken. Auf dem
   Handy den QR-Code mit Expo Go scannen; Handy und PC müssen im selben WLAN sein.

### Supabase

Das Projekt braucht:

- die Tabelle `notes` mit RLS, sodass jeder nur die eigenen Notizen sieht. Das
  Grundschema liegt nicht im Repo.
- den privaten Storage-Bucket `voice-notes` mit Regeln, nach denen jeder nur im
  Ordner mit der eigenen Benutzer-ID lesen und hochladen darf
- alle Dateien aus `supabase/migrations`, der Reihe nach und vor den Edge Functions
  eingespielt. Sie ergänzen Spalten in `notes`, die Löschregel für Aufnahmen, die
  Tabelle `user_settings` und Realtime.
- die Secrets `GROQ_API_KEY` und `GEMINI_API_KEY`
- die Edge Functions, veröffentlicht mit:

  ```bash
  supabase functions deploy process-note --use-api --project-ref <ref>
  supabase functions deploy translate-notes --use-api --project-ref <ref>
  supabase functions deploy delete-account --use-api --project-ref <ref>
  ```

- für „Passwort vergessen?“: die Adresse aus `RESET_PASSWORD_URL` (`constants/config.ts`)
  unter **Authentication → URL Configuration → Redirect URLs**. Der Link in der Mail
  öffnet diese Seite im Browser, auch bei Nutzern der Android-App.

## Bereitstellen

Gebaut wird mit den Diensten von Expo (EAS). Einmalig nötig: ein Konto auf
[expo.dev](https://expo.dev), `npm install -g eas-cli` und `eas login`.

### Android-App (APK)

1. Einmalig die Supabase-Werte bei Expo hinterlegen, denn `.env` wird nicht
   hochgeladen:

   ```bash
   source .env
   eas env:set preview --name EXPO_PUBLIC_SUPABASE_URL --value "$EXPO_PUBLIC_SUPABASE_URL" --visibility plaintext
   eas env:set preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "$EXPO_PUBLIC_SUPABASE_ANON_KEY" --visibility plaintext
   ```

2. APK bauen:

   ```bash
   eas build -p android --profile preview
   ```

3. Den angezeigten Link auf dem Android-Handy öffnen und die App installieren. Sie
   läuft ohne Expo Go und ohne PC.

### Neue Version veröffentlichen

1. `version` in `app.json` erhöhen, zum Beispiel auf `1.0.1`, committen und pushen.
2. APK bauen, herunterladen und in `spoken.apk` umbenennen. Nur mit diesem Namen
   bleibt der Link unter [Download](#download) gültig.
3. Release anlegen:

   ```bash
   gh release create v1.0.1 ~/Downloads/spoken.apk --title "Spoken 1.0.1" --notes "Was ist neu"
   ```

Die neue APK wird über die alte Version installiert.
Änderungen an den Edge Functions wirken ohne neue APK. Das Profil steht in `eas.json`,
die Kennung `com.cgd16.spoken` in `app.json`; sie muss gleich bleiben, sonst
installiert Android eine zweite App.

### Webversion

Die Webversion läuft über GitHub Pages unter <https://cgd16.github.io/spoken/>. Jeder Push
auf `main`, der die App ändert, veröffentlicht sie neu (`.github/workflows/deploy-web.yml`).
Von Hand geht es so:

```bash
gh workflow run deploy-web.yml
```

- Die Supabase-Werte liegen als Variablen im GitHub-Repo (**Settings → Secrets and
  variables → Actions → Variables**), denn `.env` wird nicht hochgeladen.
- `baseUrl` in `app.json` muss genau dem Namen des Repos entsprechen, auch in Groß- und
  Kleinschreibung.

## Login

Mit demselben Konto (E-Mail und Passwort) erscheinen auf jedem Gerät dieselben
Notizen, Vorlagen und Einstellungen. Änderungen kommen über Supabase Realtime sofort
an, sonst beim Zurückkehren in die App. Einstellungen liegen in `user_settings`;
offline geänderte werden später hochgeladen (`utils/settings.ts`).

Zum Entwickeln ohne Login lässt sich `LOGIN_ENABLED` in `constants/config.ts` auf
`false` setzen. Dafür muss in Supabase „Allow anonymous sign-ins“ aktiv sein; jedes
Gerät bekommt dann einen eigenen Testbenutzer.

Vor der Veröffentlichung `CONTACT_EMAIL` und `PRIVACY_POLICY_URL` in derselben Datei
eintragen.

## Verarbeitung

`process-note` transkribiert mit Groq Whisper und wandelt dann mit Gemini um. Schnelle
Modelle kommen zuerst; antwortet eines nicht oder fehlerhaft, folgt das nächste
(`supabase/functions/_shared/gemini.ts`). Schlägt alles fehl, steht im Terminal der
Schritt, zum Beispiel „Transkription: …“.

## Übersetzung

Das Original bleibt immer erhalten. Übersetzungen liegen in
`notes.translations` und werden nur neu erstellt, wenn sich das Original ändert.
Wer eine übersetzte Notiz bearbeitet, ändert nur diese Fassung; eine
spätere Änderung am Original überschreibt sie. Das Transkript wird nicht übersetzt.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm start` | Entwicklungsserver starten |
| `npm run web` | Direkt im Browser starten |
| `npm run lint` | Code mit ESLint prüfen |
| `npm run typecheck` | TypeScript prüfen |
| `eas build -p android --profile preview` | APK mit Download-Link bauen |

## Struktur

| Ordner | Inhalt |
| --- | --- |
| `app/` | Seiten (Expo Router); `_layout.tsx` regelt Login-Schutz und Sidebar |
| `components/notes/` | Notizliste, Karte, Aufnahme, Filter, Bearbeitungsdialoge |
| `components/navigation/` | Sidebar |
| `components/settings/` | Konto-Bereich der Einstellungen |
| `components/templates/` | Dialog für eigene Vorlagen |
| `components/ui/` | Allgemeine Bausteine, z. B. Suchfeld, Chip und Einstellungszeilen |
| `constants/` | Farbthemen, Kategorien, Login-Schalter, Kontaktdaten |
| `context/` | Anmeldung (`AuthContext`) und Einstellungen (`SettingsContext`) |
| `hooks/` | `useNotes`, `useLiveReload`, `useTagSelection`, `useTheme` |
| `lib/` | Supabase-Client, Zugriffe auf Notizen, Konto und Einstellungen, Live-Änderungen, Übersetzung, Teilen, i18n-Setup |
| `locales/` | Texte der Oberfläche auf Deutsch und Englisch |
| `types/` | Gemeinsame TypeScript-Typen |
| `utils/` | Datumsformat, Suche, Tags, Export, Papierkorb-Frist, Abgleich-Logik |
| `supabase/functions/` | Edge Functions `process-note`, `translate-notes` und `delete-account` (Deno); `_shared/` für gemeinsamen Code |
| `supabase/migrations/` | Änderungen an der Datenbank |
| `scripts/poc/` | Testskripte aus der Prototyp-Phase |
