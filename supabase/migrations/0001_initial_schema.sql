-- ============================================================================
-- Solarkon – Initiales Datenbankschema (Supabase / PostgreSQL)
--
-- Hinweise:
--  * "users" wird von Supabase Auth verwaltet (auth.users). Öffentliche
--    Profildaten liegen in public.profiles (1:1 zu auth.users).
--  * Alle Tabellen haben Row Level Security aktiviert. Öffentliche Formulare
--    dürfen ausschließlich INSERTs ausführen; Lesen/Ändern ist Admin-Rollen
--    vorbehalten (siehe Policies am Ende).
--  * Preise werden als Integer-Cents gespeichert (price_cents).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------

create type public.role_name as enum (
  'administrator', 'shop_manager', 'kundenservice', 'montage_koordinator', 'redakteur'
);

create type public.shipping_class_id as enum (
  'paket', 'paket_gross', 'sperrgut', 'spedition'
);

create type public.delivery_status as enum (
  'auf_lager', 'wenige_verfuegbar', 'lieferbar', 'nicht_verfuegbar'
);

create type public.order_status as enum (
  'neu', 'in_bearbeitung', 'versendet', 'abgeschlossen', 'storniert'
);

create type public.payment_status as enum (
  'offen', 'bezahlt', 'fehlgeschlagen', 'erstattet'
);

create type public.lead_type as enum (
  'beratung', 'rueckruf', 'konfigurator_ergebnis', 'produktfrage',
  'verfuegbarkeit', 'termin', 'newsletter', 'ratgeber_download'
);

create type public.lead_status as enum ('neu', 'in_bearbeitung', 'abgeschlossen');

create type public.installation_request_status as enum (
  'neu', 'automatisch_vorgeprueft', 'manuelle_pruefung', 'infos_angefragt',
  'infos_vollstaendig', 'gebiet_nicht_verfuegbar', 'partner_suche',
  'partner_ausgewaehlt', 'datenweitergabe_freigegeben', 'an_partner_uebermittelt',
  'partner_prueft', 'angebot_in_vorbereitung', 'angebot_erstellt',
  'kunde_prueft_angebot', 'terminabstimmung', 'termin_vereinbart',
  'montage_durchgefuehrt', 'abgeschlossen', 'storniert_kunde',
  'abgelehnt_partner', 'nicht_umsetzbar', 'keine_rueckmeldung'
);

create type public.service_area_availability as enum (
  'verfuegbar', 'pruefung_erforderlich', 'nicht_verfuegbar'
);

create type public.partner_contract_status as enum ('aktiv', 'in_pruefung', 'beendet');

create type public.installation_service_type as enum (
  'balkongelaender', 'fassade', 'flachdach', 'schraegdach', 'garage',
  'terrasse', 'speicherintegration', 'elektrische_pruefung', 'sondermontage'
);

-- ----------------------------------------------------------------------------
-- Benutzer, Rollen, Adressen
-- ----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  last_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name public.role_name not null unique,
  description text
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role_id uuid not null references public.roles (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  kind text not null check (kind in ('liefer', 'rechnung')),
  first_name text not null,
  last_name text not null,
  street text not null,
  postal_code text not null check (postal_code ~ '^[0-9]{5}$'),
  city text not null,
  country text not null default 'DE',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses (user_id);

-- ----------------------------------------------------------------------------
-- Katalog
-- ----------------------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  seo_title text,
  seo_description text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipping_classes (
  id public.shipping_class_id primary key,
  label text not null,
  description text,
  base_cents int not null check (base_cents >= 0),
  per_additional_package_cents int not null default 0 check (per_additional_package_cents >= 0),
  flat_per_order boolean not null default false,
  priority int not null,
  requires_appointment boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.shipping_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  free_shipping_threshold_cents int,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text,
  sku text not null unique,
  short_description text,
  description text,
  price_cents int not null check (price_cents >= 0),
  compare_at_price_cents int check (compare_at_price_cents >= 0),
  vat_rate numeric(4, 2) not null default 19.00,
  shipping_class public.shipping_class_id not null default 'paket'
    references public.shipping_classes (id),
  delivery_status public.delivery_status not null default 'auf_lager',
  dispatch_days_min int,
  dispatch_days_max int,
  dispatch_label text not null default 'Versandfertig in 1–3 Werktagen',
  delivery_window_label text,
  processing_note text,
  package_count int not null default 1 check (package_count >= 1),
  bulky boolean not null default false,
  free_shipping boolean not null default false,
  pickup_available boolean not null default true,
  shippable boolean not null default true,
  delivery_notes text,
  dimensions text,
  weight_kg numeric(8, 2),
  scope_of_delivery jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  active boolean not null default true,
  bestseller boolean not null default false,
  is_new boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dispatch_range check (
    dispatch_days_min is null or dispatch_days_max is null
    or dispatch_days_min <= dispatch_days_max
  )
);
create index products_active_idx on public.products (active);
create index products_bestseller_idx on public.products (bestseller) where bestseller;

create table public.product_categories (
  product_id uuid not null references public.products (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (product_id, category_id)
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  sku text not null unique,
  price_delta_cents int not null default 0,
  stock int not null default 0 check (stock >= 0),
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id);

create table public.product_documents (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

-- Strukturierte technische Daten (kein Freitext-Blob).
create table public.product_specifications (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  spec_group text not null,
  label text not null,
  value text not null,
  sort_order int not null default 0,
  unique (product_id, spec_group, label)
);

create table public.inventories (
  product_id uuid primary key references public.products (id) on delete cascade,
  stock int not null default 0 check (stock >= 0),
  low_stock_threshold int not null default 10,
  updated_at timestamptz not null default now()
);

create table public.compatibility_rules (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  related_product_id uuid not null references public.products (id) on delete cascade,
  kind text not null check (kind in ('kompatibel', 'inkompatibel', 'empfohlen')),
  note text,
  unique (product_id, related_product_id, kind),
  check (product_id <> related_product_id)
);

-- Komplettsets
create table public.bundles (
  product_id uuid primary key references public.products (id) on delete cascade,
  set_type text not null check (set_type in ('balkon', 'dach', 'garage', 'terrasse')),
  suitable_placements text[] not null default '{}',
  includes_storage boolean not null default false,
  module_power_wp_total int,
  inverter_output_w int,
  required_area_sqm numeric(6, 1),
  expandable boolean not null default true
);

create table public.bundle_items (
  bundle_product_id uuid not null references public.bundles (product_id) on delete cascade,
  component_product_id uuid not null references public.products (id) on delete restrict,
  quantity int not null default 1 check (quantity >= 1),
  primary key (bundle_product_id, component_product_id)
);

-- ----------------------------------------------------------------------------
-- Konfigurator
-- ----------------------------------------------------------------------------

create table public.configurator_questions (
  id text primary key,
  title text not null,
  help_text text,
  question_type text not null default 'single' check (question_type in ('single', 'plz')),
  sort_order int not null default 0,
  show_if_question text references public.configurator_questions (id),
  show_if_values text[],
  active boolean not null default true
);

create table public.configurator_options (
  id uuid primary key default gen_random_uuid(),
  question_id text not null references public.configurator_questions (id) on delete cascade,
  value text not null,
  label text not null,
  hint text,
  sort_order int not null default 0,
  unique (question_id, value)
);

-- Bewertungsregeln / Schwellenwerte – admin-editierbar, nicht im Code.
create table public.configurator_rules (
  id uuid primary key default gen_random_uuid(),
  rule_key text not null unique,
  description text,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Gespeicherte Konfigurationen (auch anonym möglich).
create table public.configurations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  recommended_product_id uuid references public.products (id) on delete set null,
  rating text,
  result jsonb,
  created_at timestamptz not null default now()
);

create table public.configuration_answers (
  configuration_id uuid not null references public.configurations (id) on delete cascade,
  question_id text not null references public.configurator_questions (id),
  answer_value text not null,
  primary key (configuration_id, question_id)
);

-- ----------------------------------------------------------------------------
-- Warenkorb & Bestellungen
-- ----------------------------------------------------------------------------

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  session_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  quantity int not null check (quantity between 1 and 99),
  unique (cart_id, product_id, variant_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  email text,
  status public.order_status not null default 'neu',
  payment_status public.payment_status not null default 'offen',
  payment_provider text not null default 'stripe',
  stripe_session_id text unique,
  currency text not null default 'eur',
  subtotal_cents int not null default 0,
  shipping_cents int not null default 0,
  discount_cents int not null default 0,
  total_cents int not null default 0,
  coupon_code text,
  shipping_address jsonb,
  billing_address jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  name text not null,
  sku text,
  quantity int not null check (quantity >= 1),
  unit_price_cents int not null check (unit_price_cents >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null default 'stripe',
  provider_reference text,
  amount_cents int not null,
  status public.payment_status not null default 'offen',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Verarbeitete Webhook-Events – Idempotenzschutz.
create table public.payment_events (
  id text primary key, -- Stripe-Event-ID
  type text not null,
  payload jsonb,
  processed_at timestamptz not null default now()
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  coupon_type text not null check (coupon_type in ('prozent', 'betrag')),
  value int not null check (value > 0),
  min_order_cents int not null default 0,
  valid_from timestamptz,
  valid_until timestamptz,
  max_redemptions int,
  redemption_count int not null default 0,
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Leads & Beratung
-- ----------------------------------------------------------------------------

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_type public.lead_type not null,
  name text not null,
  email text not null,
  phone text,
  message text,
  source text,
  product_id uuid references public.products (id) on delete set null,
  configuration_id uuid references public.configurations (id) on delete set null,
  status public.lead_status not null default 'neu',
  internal_notes text,
  assignee uuid references auth.users (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_status_idx on public.leads (status);

create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  topic text,
  preferred_contact text check (preferred_contact in ('email', 'telefon')),
  preferred_time text,
  status public.lead_status not null default 'neu',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Montagevermittlung
-- ----------------------------------------------------------------------------

create table public.installation_partners (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_person text,
  email text not null,
  phone text,
  address text,
  website text,
  partner_number text not null unique,
  active boolean not null default true,
  max_distance_km int,
  capacity_note text,
  avg_response_time_days int,
  internal_quality_rating int check (internal_quality_rating between 1 and 5),
  required_documents text,
  contract_status public.partner_contract_status not null default 'in_pruefung',
  privacy_status text not null default 'in_klaerung',
  internal_notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.installation_partner_services (
  partner_id uuid not null references public.installation_partners (id) on delete cascade,
  service public.installation_service_type not null,
  primary key (partner_id, service)
);

create table public.installation_service_areas (
  id uuid primary key default gen_random_uuid(),
  plz_prefix text not null,
  place text not null,
  region text not null,
  active boolean not null default true,
  availability public.service_area_availability not null default 'pruefung_erforderlich',
  partner_id uuid references public.installation_partners (id) on delete set null,
  max_travel_distance_km int,
  possible_surcharge text,
  internal_notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plz_prefix, region)
);
create index service_areas_prefix_idx on public.installation_service_areas (plz_prefix);

create table public.installation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  street text not null,
  plz text not null check (plz ~ '^[0-9]{5}$'),
  city text not null,
  object_type text not null,
  ownership text not null,
  placement text not null,
  desired_system text not null,
  ordered_product text,
  order_number text,
  existing_components text,
  railing_type text,
  mounting_height text,
  power_outlet text,
  preferred_period text,
  contact_preference text not null default 'email',
  message text,
  status public.installation_request_status not null default 'neu',
  plz_check_status public.service_area_availability,
  service_area_id uuid references public.installation_service_areas (id) on delete set null,
  partner_id uuid references public.installation_partners (id) on delete set null,
  partner_data_shared_at timestamptz,
  shared_by uuid references auth.users (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index installation_requests_status_idx on public.installation_requests (status);
create index installation_requests_partner_idx on public.installation_requests (partner_id);

create table public.installation_request_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.installation_requests (id) on delete cascade,
  category text not null check (
    category in ('gesamtansicht', 'untergrund', 'anschluss', 'umgebung', 'sonstiges')
  ),
  storage_path text not null,
  original_filename text,
  content_type text,
  size_bytes int,
  created_at timestamptz not null default now()
);
create index installation_request_files_request_idx
  on public.installation_request_files (request_id);

create table public.installation_request_status_history (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.installation_requests (id) on delete cascade,
  from_status public.installation_request_status,
  to_status public.installation_request_status not null,
  note text,
  actor text not null default 'system',
  created_at timestamptz not null default now()
);
create index status_history_request_idx
  on public.installation_request_status_history (request_id);

create table public.partner_assignments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.installation_requests (id) on delete cascade,
  partner_id uuid not null references public.installation_partners (id) on delete cascade,
  assigned_by uuid references auth.users (id) on delete set null,
  assigned_at timestamptz not null default now(),
  outcome text,
  unique (request_id, partner_id)
);

create table public.partner_communications (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.installation_requests (id) on delete cascade,
  partner_id uuid references public.installation_partners (id) on delete set null,
  direction text not null check (direction in ('intern', 'an_kunde', 'an_partner', 'von_kunde', 'von_partner')),
  channel text not null default 'email',
  subject text,
  body text,
  task_due_at timestamptz,
  task_done boolean,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index partner_communications_request_idx
  on public.partner_communications (request_id);

-- Einwilligungsprotokoll (DSGVO-Nachweis).
create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  subject_email text not null,
  request_id uuid references public.installation_requests (id) on delete set null,
  lead_id uuid references public.leads (id) on delete set null,
  consent_key text not null, -- z. B. 'partner_referral', 'contact'
  consent_version text not null,
  consent_text text not null,
  purpose text not null,
  data_categories text[] not null default '{}',
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  shared_with_partner_id uuid references public.installation_partners (id) on delete set null,
  shared_at timestamptz,
  processed_by uuid references auth.users (id) on delete set null
);
create index consent_records_email_idx on public.consent_records (subject_email);

-- ----------------------------------------------------------------------------
-- Inhalte
-- ----------------------------------------------------------------------------

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content jsonb,
  category_id uuid references public.blog_categories (id) on delete set null,
  reading_minutes int,
  published_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text,
  sort_order int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Audit & Einstellungen
-- ----------------------------------------------------------------------------

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);

create table public.shop_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Hilfsfunktionen & Row Level Security
-- ----------------------------------------------------------------------------

-- Rollenprüfung für Policies.
create or replace function public.has_role(required public.role_name)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and r.name = required
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
  );
$$;

-- RLS überall aktivieren.
do $$
declare
  t text;
begin
  for t in
    select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Öffentlicher Katalog: lesbar für alle (auch anonym).
create policy "catalog_read" on public.products
  for select using (active or public.is_staff());
create policy "categories_read" on public.categories
  for select using (active or public.is_staff());
create policy "variants_read" on public.product_variants
  for select using (active or public.is_staff());
create policy "images_read" on public.product_images for select using (true);
create policy "documents_read" on public.product_documents for select using (true);
create policy "specs_read" on public.product_specifications for select using (true);
create policy "product_categories_read" on public.product_categories for select using (true);
create policy "bundles_read" on public.bundles for select using (true);
create policy "bundle_items_read" on public.bundle_items for select using (true);
create policy "shipping_classes_read" on public.shipping_classes for select using (true);
create policy "compat_read" on public.compatibility_rules for select using (true);
create policy "faqs_read" on public.faqs for select using (active or public.is_staff());
create policy "blog_read" on public.blog_posts
  for select using (published_at is not null or public.is_staff());
create policy "blog_categories_read" on public.blog_categories for select using (true);
create policy "configurator_questions_read" on public.configurator_questions
  for select using (active or public.is_staff());
create policy "configurator_options_read" on public.configurator_options
  for select using (true);

-- Öffentliche Formulare: nur INSERT für anon/authenticated.
create policy "leads_insert" on public.leads
  for insert with check (true);
create policy "consultation_insert" on public.consultation_requests
  for insert with check (true);
create policy "installation_requests_insert" on public.installation_requests
  for insert with check (true);
create policy "installation_files_insert" on public.installation_request_files
  for insert with check (true);
create policy "configurations_insert" on public.configurations
  for insert with check (true);
create policy "configuration_answers_insert" on public.configuration_answers
  for insert with check (true);
create policy "consent_insert" on public.consent_records
  for insert with check (true);

-- Eigene Daten: Kundenkonto.
create policy "profiles_own" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());
create policy "addresses_own" on public.addresses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "orders_own_read" on public.orders
  for select using (user_id = auth.uid() or public.is_staff());
create policy "order_items_own_read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())
    )
  );
create policy "installation_requests_own_read" on public.installation_requests
  for select using (user_id = auth.uid() or public.is_staff());
create policy "carts_own" on public.carts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cart_items_own" on public.cart_items
  for all using (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
  );

-- Mitarbeitendenzugriff (Feinabstufung nach Rollen folgt in Phase 2).
create policy "staff_manage_products" on public.products
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_orders" on public.orders
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_leads" on public.leads
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_installation" on public.installation_requests
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_partners" on public.installation_partners
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_areas" on public.installation_service_areas
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_read_history" on public.installation_request_status_history
  for select using (public.is_staff());
create policy "staff_insert_history" on public.installation_request_status_history
  for insert with check (public.is_staff());
create policy "staff_read_files" on public.installation_request_files
  for select using (public.is_staff());
create policy "staff_read_consents" on public.consent_records
  for select using (public.is_staff());
create policy "staff_manage_coupons" on public.coupons
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_settings" on public.shop_settings
  for all using (public.has_role('administrator'))
  with check (public.has_role('administrator'));
create policy "staff_read_audit" on public.audit_logs
  for select using (public.has_role('administrator'));
create policy "staff_manage_communications" on public.partner_communications
  for all using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_assignments" on public.partner_assignments
  for all using (public.is_staff()) with check (public.is_staff());

-- updated_at-Trigger.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  for t in
    select tablename from pg_tables
    where schemaname = 'public'
      and tablename in (
        'profiles', 'addresses', 'categories', 'products', 'product_variants',
        'orders', 'payments', 'coupons', 'leads', 'consultation_requests',
        'installation_partners', 'installation_service_areas',
        'installation_requests', 'blog_posts', 'shop_settings',
        'shipping_classes', 'shipping_rules', 'carts', 'configurator_rules'
      )
  loop
    execute format(
      'create trigger %I before update on public.%I
       for each row execute function public.set_updated_at()',
      t || '_updated_at', t
    );
  end loop;
end $$;
