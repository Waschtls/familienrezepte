-- Familienrezepte: Datenbank-Schema für Supabase
-- Einmal komplett im SQL Editor ausführen (Supabase → SQL Editor → New query → einfügen → Run).
-- Alle Daten gehören zu einem Haushalt. Nur Mitglieder eines Haushalts können seine Daten lesen und ändern.

create extension if not exists pgcrypto;

-- Haushalt (z. B. "Familie Klug"), mit Beitrittscode für weitere Mitglieder
create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Familie' check (length(name) between 1 and 60),
  join_code text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
  created_at timestamptz not null default now()
);

-- Wer gehört zu welchem Haushalt
create table if not exists public.members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

-- Alle App-Daten als Dokumente: Rezepte, Einkaufsliste, Wochenplan, Einstellungen
create table if not exists public.docs (
  household_id uuid not null references public.households(id) on delete cascade,
  col text not null check (col ~ '^[a-z_]{1,40}$'),
  id text not null check (length(id) between 1 and 200),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (household_id, col, id)
);

alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.docs enable row level security;

-- Prüft, ob der angemeldete Nutzer Mitglied des Haushalts ist
create or replace function public.is_member(h uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.members where household_id = h and user_id = auth.uid());
$$;

drop policy if exists "Mitglieder sehen ihren Haushalt" on public.households;
create policy "Mitglieder sehen ihren Haushalt" on public.households
  for select to authenticated using (public.is_member(id));

drop policy if exists "Mitglieder sehen Mitglieder" on public.members;
create policy "Mitglieder sehen Mitglieder" on public.members
  for select to authenticated using (user_id = auth.uid() or public.is_member(household_id));

drop policy if exists "Mitglieder lesen Daten" on public.docs;
create policy "Mitglieder lesen Daten" on public.docs
  for select to authenticated using (public.is_member(household_id));

drop policy if exists "Mitglieder schreiben Daten" on public.docs;
create policy "Mitglieder schreiben Daten" on public.docs
  for insert to authenticated with check (public.is_member(household_id));

drop policy if exists "Mitglieder ändern Daten" on public.docs;
create policy "Mitglieder ändern Daten" on public.docs
  for update to authenticated using (public.is_member(household_id)) with check (public.is_member(household_id));

drop policy if exists "Mitglieder löschen Daten" on public.docs;
create policy "Mitglieder löschen Daten" on public.docs
  for delete to authenticated using (public.is_member(household_id));

-- Neuen Haushalt anlegen, der Ersteller wird Mitglied
create or replace function public.create_household(p_name text)
returns public.households
language plpgsql security definer set search_path = public
as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'nicht angemeldet'; end if;
  insert into public.households(name) values (coalesce(nullif(trim(p_name), ''), 'Familie')) returning * into h;
  insert into public.members(household_id, user_id) values (h.id, auth.uid());
  return h;
end;
$$;

-- Mit Beitrittscode einem Haushalt beitreten
create or replace function public.join_household(p_code text)
returns public.households
language plpgsql security definer set search_path = public
as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'nicht angemeldet'; end if;
  select * into h from public.households where join_code = upper(trim(p_code));
  if h.id is null then raise exception 'Code nicht gefunden'; end if;
  insert into public.members(household_id, user_id) values (h.id, auth.uid()) on conflict do nothing;
  return h;
end;
$$;

-- Einzelne Felder eines Dokuments ändern (z. B. Eintrag abhaken), ohne den Rest zu überschreiben
create or replace function public.doc_patch(p_household uuid, p_col text, p_id text, p_patch jsonb)
returns void
language sql security invoker set search_path = public
as $$
  update public.docs set data = data || p_patch, updated_at = now()
  where household_id = p_household and col = p_col and id = p_id;
$$;

revoke all on function public.create_household(text) from public, anon;
revoke all on function public.join_household(text) from public, anon;
revoke all on function public.doc_patch(uuid, text, text, jsonb) from public, anon;
grant execute on function public.create_household(text) to authenticated;
grant execute on function public.join_household(text) to authenticated;
grant execute on function public.doc_patch(uuid, text, text, jsonb) to authenticated;
grant execute on function public.is_member(uuid) to authenticated;

-- Tabellenrechte ausdrücklich setzen (unabhängig von der Projekt-Einstellung
-- "Grant API access to new tables automatically"). Nur angemeldete Nutzer, nie anonym.
revoke all on public.households, public.members, public.docs from anon;
grant usage on schema public to authenticated;
grant select on public.households, public.members to authenticated;
grant select, insert, update, delete on public.docs to authenticated;

-- Änderungen live an andere Geräte schicken
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;

-- Gemeinsamer Rezept-Grundstock: für alle angemeldeten Haushalte sichtbar, nur lesbar.
-- Befüllt wird er ausschließlich über den SQL Editor (oder den Supabase-Connector), nicht aus der App.
create table if not exists public.shared_docs (
  col text not null check (col ~ '^[a-z_]{1,40}$'),
  id text not null check (length(id) between 1 and 200),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
alter table public.shared_docs enable row level security;
drop policy if exists "Alle Angemeldeten lesen den Grundstock" on public.shared_docs;
create policy "Alle Angemeldeten lesen den Grundstock" on public.shared_docs
  for select to authenticated using (true);
revoke all on public.shared_docs from anon;
grant select on public.shared_docs to authenticated;

-- Server-Funktionen (Edge Functions) schreiben den Grundstock und die Angebote mit der service_role.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.shared_docs, public.docs, public.households, public.members to service_role;
