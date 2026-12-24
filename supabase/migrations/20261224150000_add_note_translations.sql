-- Gespeicherte Übersetzungen je Sprache, z. B. {"en": {"title": ..., "source": ...}}
alter table public.notes
  add column if not exists translations jsonb not null default '{}'::jsonb;
