-- Einstellungen und eigene Vorlagen je Konto, eine Zeile pro Eintrag.
-- key: Name der Einstellung oder "template:<id>"; value null = gelöschte Vorlage
create table if not exists public.user_settings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  value jsonb,
  primary key (user_id, key)
);

alter table public.user_settings enable row level security;
grant select, insert, update on public.user_settings to authenticated;

create policy "Users can view their own settings"
  on public.user_settings for select to authenticated
  using (auth.uid() = user_id);
create policy "Users can insert their own settings"
  on public.user_settings for insert to authenticated
  with check (auth.uid() = user_id);
create policy "Users can update their own settings"
  on public.user_settings for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Änderungen sofort an andere Geräte melden; RLS gilt auch dort
do $$
declare
  name text;
begin
  foreach name in array array['notes', 'user_settings'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', name);
    end if;
  end loop;
end $$;
