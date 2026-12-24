-- Papierkorb: gesetzt = gelöscht am, null = aktive Notiz
alter table public.notes
  add column if not exists deleted_at timestamptz;

-- Sprache der Aufnahme, z. B. "de" oder "en"; null = ältere Notiz (Deutsch)
alter table public.notes
  add column if not exists language text;

-- Eigene Vorlage, mit der die Notiz umgewandelt wurde
alter table public.notes
  add column if not exists template_id text;

-- Aufnahmen lassen sich nach der Umwandlung löschen
alter table public.notes
  alter column audio_url drop not null;
