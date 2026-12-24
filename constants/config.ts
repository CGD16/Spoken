/**
 * Login-Seite ein- oder ausschalten.
 *
 * false: Die App öffnet direkt und meldet sich im Hintergrund anonym an.
 *        Dafür muss in Supabase "Allow anonymous sign-ins" aktiv sein.
 * true:  Nur mit E-Mail und Passwort nutzbar. Vor der Veröffentlichung setzen!
 */
export const LOGIN_ENABLED: boolean = false;
