-- ============================================================================
-- Nachtrag zu 0001_initial_schema.sql
--
-- Zwei Ergänzungen, die mit der Anbindung der Anwendung an Supabase nötig
-- wurden (Phase 2):
--  1. email_outbox — im Entwicklungsmodus werden E-Mails nicht versendet,
--     sondern protokolliert. Die Tabelle bildet den Dateispeicher 1:1 ab.
--  2. products.data_provisional — kennzeichnet reale Produkte, deren Preis-
--     und Datenblattangaben noch nicht mit Hersteller und Einkauf
--     abgeglichen sind.
-- ============================================================================

create table if not exists public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient text not null,
  subject text not null,
  body text not null,
  template text not null,
  sent boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.email_outbox enable row level security;

create policy "staff_read_outbox" on public.email_outbox
  for select using (public.is_staff());

alter table public.products
  add column if not exists data_provisional boolean not null default true;

-- Montagegebiete sind öffentlich lesbar, damit die PLZ-Prüfung ohne
-- Service-Key funktioniert; interne Notizen werden von der Anwendung
-- nicht an den Client durchgereicht.
create policy "service_areas_read" on public.installation_service_areas
  for select using (active or public.is_staff());
