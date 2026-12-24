/**
 * Login-Seite ein- oder ausschalten.
 *
 * false: Die App öffnet direkt und meldet sich im Hintergrund anonym an.
 *        Dafür muss in Supabase "Allow anonymous sign-ins" aktiv sein.
 * true:  Nur mit E-Mail und Passwort nutzbar. Dasselbe Konto zeigt auf jedem
 *        Gerät dieselben Notizen.
 */
export const LOGIN_ENABLED: boolean = true;

/**
 * Zielseite der Links aus der "Passwort vergessen"-Mail, auch für die Android-App.
 * Muss in Supabase unter Authentication → URL Configuration → Redirect URLs stehen.
 */
export const RESET_PASSWORD_URL: string =
  "https://cgd16.github.io/spoken/reset-password";

/** Kontakt-Adresse in den Einstellungen. Leer: Der Eintrag ist ausgeblendet. */
export const CONTACT_EMAIL: string = "";

/** Link zur vollständigen Datenschutzerklärung. Leer: kein Link. */
export const PRIVACY_POLICY_URL: string = "";
