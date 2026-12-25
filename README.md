# Spoken

**English** · [Deutsch](README.de.md)

A voice notes app: record, transcribe automatically (Groq Whisper) and convert with
Gemini, for example into a to-do list or a diary entry.
Built with Expo SDK 58, Expo Router and Supabase.

## Use Spoken

### In the browser

**[Open Spoken in the browser](https://cgd16.github.io/spoken/)**

Nothing to install; works on computers and phones. Log in with your email and password or
create an account, and allow microphone access for your first recording.

### Download

**[Download Spoken for Android (APK)](https://github.com/CGD16/Spoken/releases/latest/download/spoken.apk)**

Open the link on your Android phone, tap the downloaded file and allow installation from
this source. Then log in with your email and password or create an account.

Both versions start in German. To switch, open **Einstellungen → Sprache** and choose
**English**.

## Versions

### 1.0.2

- **New look:** the mode selection and the edit menu float as frosted glass cards in front
  of the blurred background (on Android from version 12). An x closes them.
- **Microphone permission:** Spoken asks before recording: always allow, for this session or
  only this time. You can change your choice in the settings.

### 1.0.1

- **Forgot password:** request a link by email on the login page to set a new password.
- **Web version:** Spoken now also runs in the browser, with nothing to install.

### 1.0.0

- First Android version with all the basic features, see [Features](#features).

## Features

- **Record and convert:** to-do list, diary entry, idea note, message draft, improved
  style, blog post or your own instruction. Recordings can also be saved without
  converting them.
- **Categories:** notes by selected mode; unconverted notes are under “Original”, and
  “All” shows every note.
- **Tags:** assigned by the AI; several can be combined as a filter. Tapping a tag in a
  note opens the Tags page with that filter.
- **Search:** a search field on all note pages; searches title, content, tags and
  transcript.
- **Favorites** and later editing of title, tags and result.
- **German and English:** the interface is available in both languages. Title, content
  and tags of notes in another language are translated.
- **The same on every device:** notes, templates and settings belong to your account.
- **Trash:** deleted notes can be restored and are permanently removed after 7, 30 or 90
  days (or never).
- **My templates:** save your own instructions, e.g. for shopping lists. Expand them in
  the sidebar below “Favorites”; each template shows its notes and converts new
  recordings made there right away.
- **Settings:** microphone permission, recording language, default mode, appearance,
  formats, export (Markdown/text), deleting audio after converting, account.

Expired notes in the trash are deleted when the app starts, not automatically on the
server.

## Usage

### Record a note

1. On the **Notes** page, tap the microphone at the bottom right and allow
   microphone access: always, for this session or only this time. You can change this
   under **Settings → Microphone permission**.
2. Speak, then tap the microphone again to stop. To discard the recording, drag the
   microphone to the left while recording and let go.
3. Choose what the recording should become, for example **To-do list**. For
   **Custom mode**, enter your own instruction and tap **Apply**.

This choice is skipped if a fixed mode is set under **Settings → After recording** or if
you start the recording on the page of one of your templates.

If you choose **Save without converting** or close the selection, the recording is kept
as an original and can be converted later.

### Work with notes

| Action | How |
| --- | --- |
| Read in full and play the recording | Tap the note |
| Mark as favorite | Tap the star |
| Change title, tags or result | Tap the pencil |
| Move to trash | Tap the pencil, then **Delete** |
| Restore or delete permanently | Open the **Trash** page |
| Convert or convert differently | Tap the three dots and choose a mode |

Converting again replaces title, result and tags, including manual changes.

### Find notes

- **Search field:** enter one or more words; notes containing all of them are shown. The
  ✕ clears the field.
- **Categories:** tap a category at the top. The number shows how many notes it
  contains.
- **Tags:** tap one or more tags; notes that have all selected tags are shown. Tap a
  selected tag again to remove it.
- **Favorites:** all notes with a star.
- **My templates:** expand them in the sidebar and tap a template.

The newest note is always at the top. The menu icon at the top left expands and collapses
the sidebar. In the phone app, the sidebar is hidden in portrait mode until you tap the
menu icon.

### Language and appearance

Under **Settings** you can change dark mode, color theme, language, and the date and time
format. Notes in another language briefly appear in the original until the translation is
ready.

## Setup

1. `npm install`
2. Create `.env` in the project folder:

   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   # only for scripts/poc
   GROQ_API_KEY=...
   GEMINI_API_KEY=...
   ```

3. Run `npm start`, then press `w` for the browser or `a` for Android. On a phone, scan
   the QR code with Expo Go; phone and computer must be on the same Wi-Fi network.

### Supabase

The project needs:

- the `notes` table with RLS so that users only see their own notes. The base schema is
  not in this repository.
- the private storage bucket `voice-notes` with policies that only let users read and
  upload in the folder named after their own user ID
- all files from `supabase/migrations`, applied in order and before the Edge Functions.
  They add columns to `notes`, the delete policy for recordings, the `user_settings`
  table and Realtime.
- the secrets `GROQ_API_KEY` and `GEMINI_API_KEY`
- the Edge Functions, deployed with:

  ```bash
  supabase functions deploy process-note --use-api --project-ref <ref>
  supabase functions deploy translate-notes --use-api --project-ref <ref>
  supabase functions deploy delete-account --use-api --project-ref <ref>
  ```

- for “Forgot password?”: the address from `RESET_PASSWORD_URL` (`constants/config.ts`)
  under **Authentication → URL Configuration → Redirect URLs**. The link in the email opens
  this page in the browser, also for users of the Android app.

## Deployment

The app is built with Expo's services (EAS). Needed once: an account on
[expo.dev](https://expo.dev), `npm install -g eas-cli` and `eas login`.

### Android app (APK)

1. Store the Supabase values with Expo once, because `.env` is not uploaded:

   ```bash
   source .env
   eas env:set preview --name EXPO_PUBLIC_SUPABASE_URL --value "$EXPO_PUBLIC_SUPABASE_URL" --visibility plaintext
   eas env:set preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "$EXPO_PUBLIC_SUPABASE_ANON_KEY" --visibility plaintext
   ```

2. Build the APK:

   ```bash
   eas build -p android --profile preview
   ```

3. Open the link shown on your Android phone and install the app. It runs without Expo Go
   and without a computer.

### Publish a new version

1. Increase `version` in `app.json`, for example to `1.0.1`, then commit and push.
2. Build the APK, download it and rename it to `spoken.apk`. The link under
   [Download](#download) only stays valid with this name.
3. Create the release:

   ```bash
   gh release create v1.0.1 ~/Downloads/spoken.apk --title "Spoken 1.0.1" --notes "What's new"
   ```

The new APK is installed over the old version. Changes to the Edge Functions take effect
without a new APK. The build profile is in `eas.json`, the package ID `com.cgd16.spoken`
in `app.json`; the ID must stay the same, otherwise Android installs a second app.

### Web version

The web version runs on GitHub Pages at <https://cgd16.github.io/spoken/>. Every push to
`main` that changes the app publishes it again (`.github/workflows/deploy-web.yml`). It can
also be started by hand:

```bash
gh workflow run deploy-web.yml
```

- The Supabase values are stored as variables in the GitHub repository (**Settings →
  Secrets and variables → Actions → Variables**), because `.env` is not uploaded.
- `baseUrl` in `app.json` must match the repository name exactly, including upper and lower
  case.

## Login

The same account (email and password) shows the same notes, templates and settings on every
device. Changes arrive immediately via Supabase Realtime, otherwise when you return to the
app. Settings are stored in `user_settings`; changes made offline are uploaded later
(`utils/settings.ts`).

To develop without logging in, set `LOGIN_ENABLED` in `constants/config.ts` to `false`.
This requires “Allow anonymous sign-ins” in Supabase; each device then gets its own test
user.

Before a public launch, fill in `CONTACT_EMAIL` and `PRIVACY_POLICY_URL` in the same file.

## Processing

`process-note` transcribes with Groq Whisper and then converts with Gemini. Fast models
come first; if one does not respond or returns an error, the next one is tried
(`supabase/functions/_shared/gemini.ts`). If everything fails, the terminal shows the
step in German, for example “Transkription: …” (transcription).

## Translation

The original is always kept. Translations are stored in `notes.translations` and are only
recreated when the original changes. Editing a translated note changes only that version; a
later change to the original overwrites it. The transcript is not translated.

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the development server |
| `npm run web` | Start directly in the browser |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check TypeScript |
| `eas build -p android --profile preview` | Build an APK with a download link |

## Structure

| Folder | Contents |
| --- | --- |
| `app/` | Pages (Expo Router); `_layout.tsx` handles login protection and the sidebar |
| `components/notes/` | Note list, card, recording, filters, edit dialogs |
| `components/navigation/` | Sidebar |
| `components/settings/` | Account section of the settings |
| `components/templates/` | Dialog for your own templates |
| `components/ui/` | General building blocks, e.g. search field, chip and settings rows |
| `constants/` | Color themes, categories, login switch, contact details |
| `context/` | Authentication (`AuthContext`) and settings (`SettingsContext`) |
| `hooks/` | `useNotes`, `useLiveReload`, `useTagSelection`, `useTheme` |
| `lib/` | Supabase client, access to notes, account and settings, live changes, translation, sharing, i18n setup |
| `locales/` | Interface texts in German and English |
| `types/` | Shared TypeScript types |
| `utils/` | Date format, search, tags, export, trash retention, sync logic |
| `supabase/functions/` | Edge Functions `process-note`, `translate-notes` and `delete-account` (Deno); `_shared/` for shared code |
| `supabase/migrations/` | Database changes |
| `scripts/poc/` | Test scripts from the prototype phase |
