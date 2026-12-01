-- Venteliste for Freelio (landingssiden).
-- Alt ligger i et eget schema, "venteliste", adskilt fra appens tabeller i "public".
-- Anonyme besøkende kan bare sette inn rader. De kan ikke lese, endre eller slette.
--
-- Kjør hele filen i Supabase: SQL Editor -> New query -> lim inn -> Run.
-- Etterpå: Project Settings -> Data API -> Exposed schemas -> legg til "venteliste" -> Save.

create schema if not exists venteliste;

-- Ingen får noe i schemaet som standard. Tilgang gis eksplisitt under.
revoke all on schema venteliste from public, anon, authenticated;
grant usage on schema venteliste to anon;

create table if not exists venteliste.waitlist (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique,
  role        text not null,
  area        text not null,
  consent     boolean not null,
  created_at  timestamptz not null default now(),
  source      text,

  -- E-post lagres med små bokstaver og uten mellomrom, så Ola@x.no og ola@x.no er samme adresse.
  constraint waitlist_email_format check (
    email = lower(btrim(email))
    and char_length(email) between 6 and 254
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint waitlist_role_gyldig check (role in ('trenger_hjelp', 'tar_oppdrag')),
  constraint waitlist_area_gyldig check (area in ('oslo', 'asker', 'baerum', 'akershus', 'annet')),
  constraint waitlist_consent_ja check (consent = true),
  constraint waitlist_source_format check (source is null or source ~ '^[a-z0-9._-]{1,64}$')
);

comment on table venteliste.waitlist is
  'Venteliste fra landingssiden. Anon kan bare sette inn. Les i Table Editor (schema venteliste).';

-- Rekkefølgen avgjør hvem som er blant de første 100.
create index if not exists waitlist_created_at_idx on venteliste.waitlist (created_at);

alter table venteliste.waitlist enable row level security;

-- Tabelltilgang: anon får bare INSERT, og bare på kolonnene skjemaet sender.
-- id og created_at settes alltid av databasen.
revoke all on venteliste.waitlist from public, anon, authenticated;
grant insert (email, role, area, consent, source) on venteliste.waitlist to anon;

drop policy if exists "anon kan melde seg på" on venteliste.waitlist;
create policy "anon kan melde seg på"
  on venteliste.waitlist
  for insert
  to anon
  with check (consent = true);

-- Ingen policy for select, update eller delete. Med RLS på betyr det at anon ikke kan gjøre noe av det.
