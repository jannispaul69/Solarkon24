# Datenbank — relationales Zielmodell

Dieses Dokument beschreibt das relationale Modell für Supabase / Postgres.
Die verbindliche Quelle ist die Migration
`supabase/migrations/0001_initial_schema.sql` (inkl. Enums, Row Level
Security, Rollen-Hilfsfunktionen und `updated_at`-Triggern); die Demo-Seeds
liegen in `supabase/seed.sql` und sind mit `is_demo = true` gekennzeichnet.
Die Record-Typen in `src/types/records.ts` und die Domain-Typen in
`src/types/catalog.ts` verwenden exakt die dort definierten
Tabellen-/Spaltennamen (snake_case), damit der Datei-Store (`src/lib/store`)
und Supabase ohne Mapping-Schicht austauschbar bleiben.

## Tabellenübersicht nach Domäne

### Nutzer und Rollen

| Tabelle | Zweck |
| --- | --- |
| `users` | Konten (in Supabase gekoppelt an `auth.users`) |
| `profiles` | Profildaten zum Nutzer (1:1 zu `users`) |
| `addresses` | Liefer-/Rechnungsadressen (n:1 zu `users`) |
| `roles` | Rollenkatalog: Administrator, Shop-Manager, Kundenservice, Montage-Koordinator, Redakteur |
| `user_roles` | Zuordnung Nutzer ↔ Rolle (m:n) |

### Katalog

| Tabelle | Zweck |
| --- | --- |
| `products` | Produkte (Preis in Cent, `vat_rate`, SEO-Felder, Flags `active`, `bestseller`, `is_new`, `is_demo`) |
| `product_variants` | Varianten mit eigener SKU, Preis-Delta in Cent, Bestand |
| `product_images` | Bilder je Produkt (aktuell Platzhalter mit Alt-Text) |
| `product_documents` | Dokumente/Downloads je Produkt |
| `categories` | Kategorien (Slug, Name, Beschreibung, SEO) |
| `product_categories` | Zuordnung Produkt ↔ Kategorie (m:n) |
| `product_specifications` | Technische Daten als Gruppen/Label/Wert-Zeilen |
| `inventories` | Lagerbestände (getrennt vom Produkt, für spätere Mehrlager-Fähigkeit) |

### Versand

| Tabelle | Zweck |
| --- | --- |
| `shipping_classes` | Versandklassen — Spiegel von `src/config/shipping.ts` (`base_cents`, `per_additional_package_cents`, `flat_per_order`, `priority`, `requires_appointment`) |
| `shipping_rules` | Regeln wie Versandkostenfrei-Schwelle (heute `shippingSettings`) |

### Sets und Kompatibilität

| Tabelle | Zweck |
| --- | --- |
| `bundles` | Set-Metadaten (heute `BundleInfo`: `set_type`, `suitable_placements`, `includes_storage`, `module_power_wp_total`, `inverter_output_w`, `required_area_sqm`, `expandable`) |
| `bundle_items` | Set-Inhalte (Produkt + Menge) |
| `compatibility_rules` | Kompatibilitäten/Empfehlungen (heute `compatibleWith` / `recommendedAccessories` am Produkt) |

### Konfigurator

| Tabelle | Zweck |
| --- | --- |
| `configurator_questions` | Fragenkatalog (heute `src/config/configurator.ts`) |
| `configurator_options` | Antwortoptionen je Frage |
| `configurator_rules` | Bewertungsregeln/Schwellen (heute `scoringParams` — muss admin-editierbar werden) |
| `configurations` | Gespeicherte Konfigurator-Durchläufe |
| `configuration_answers` | Einzelantworten je Durchlauf |

### Warenkorb, Bestellungen, Zahlungen

| Tabelle | Zweck |
| --- | --- |
| `carts` / `cart_items` | Serverseitig persistierte Warenkörbe (MVP: nur Client-`localStorage`) |
| `orders` | Bestellungen — Spalten wie `OrderRecord`: `order_number`, `email`, `payment_provider`, `stripe_session_id`, `payment_status`, `status`, `currency`, Summenfelder in Cent, `coupon_code`, `is_demo` |
| `order_items` | Positionen (`product_id`, `variant_id`, `name`, `quantity`, `unit_price_cents`; MVP speichert sie eingebettet als `items` im Order-Record) |
| `payments` | Zahlungsvorgänge je Bestellung |
| `payment_events` | Verarbeitete Webhook-Events (`id` = Stripe-Event-ID, `type`, `processed_at`) — Grundlage der Webhook-Idempotenz |
| `coupons` | Gutscheine (heute Demo-Liste in `src/lib/cart/coupons.ts`: `type` prozent/betrag, `value`, `min_order_cents`, `active`) |

### Leads und Beratung

| Tabelle | Zweck |
| --- | --- |
| `leads` | Anfragen aus Formularen — Spalten wie `LeadRecord` inkl. `type`, `source`, `configurator_summary`, `consent_contact`, `status`, `is_demo` |
| `consultation_requests` | Beratungsanfragen (heute über `leads` mit `type: "beratung"` abgebildet) |

### Montage

| Tabelle | Zweck |
| --- | --- |
| `installation_requests` | Montageanfragen — Spalten wie `InstallationRequestRecord` (Kontakt, Objekt, Montage-Details, Foto-Referenzen, Consent-Snapshots, `status`, `plz_check_status`, `service_area_id`, `partner_id`) |
| `installation_request_files` | Hochgeladene Dateien/Fotos zur Anfrage (MVP: nur Dateinamen in `photo_names`) |
| `installation_request_status_history` | Statusverlauf (`request_id`, `from_status`, `to_status`, `note`, `actor`, `created_at`) |
| `installation_partners` | Montagepartner (Demo: `src/data/partners.ts`) |
| `installation_partner_services` | Leistungsangebot je Partner |
| `installation_service_areas` | Montagegebiete per PLZ-Präfix (Demo: `src/data/service-areas.ts` — `plz_prefix`, `availability`, `partner_id`, `max_travel_distance_km`, `possible_surcharge`, `active`) |
| `partner_assignments` | Zuordnung Anfrage ↔ Partner |
| `partner_communications` | Kommunikation mit Partnern zur Anfrage |

### Einwilligungen, Inhalte, System

| Tabelle | Zweck |
| --- | --- |
| `consent_records` | Einwilligungen als Snapshot (`version`, `text`, `granted_at`, `purpose`, `data_categories` — heute `ConsentSnapshot`, eingebettet in Anfrage/Lead; Textversionen kommen aus `shopConfig.consent`) |
| `blog_posts` / `blog_categories` | Ratgeber-Inhalte (Demo: `src/data/ratgeber.ts`) |
| `faqs` | FAQ-Einträge |
| `audit_logs` | Revisionsspur (`actor`, `action`, `entity`, `entity_id`, `details`) — wird u. a. vom Stripe-Webhook geschrieben |
| `shop_settings` | Zentrale Einstellungen (Versandschwelle, Konfigurator-Parameter u. Ä.) |

Zusätzlich nutzt der Dev-Store eine Tabelle `email_outbox` (gerenderte, nicht
versendete E-Mails, sichtbar unter `/admin/postausgang`); in Produktion
übernimmt ein echter Mail-Transport, die Outbox kann als Log-Tabelle bestehen
bleiben.

## Wichtige Beziehungen

- `users` 1:1 `profiles`, 1:n `addresses`, m:n `roles` über `user_roles`.
- `products` 1:n `product_variants` / `product_images` / `product_documents` /
  `product_specifications`; m:n `categories` über `product_categories`.
- `bundles` gehört zu einem Produkt (Set-Produkt) und referenziert über
  `bundle_items` die enthaltenen Einzelprodukte.
- `orders` 1:n `order_items`; `payments` n:1 `orders`; `payment_events` sind
  providerseitige Events (Idempotenz-Schlüssel = Event-ID).
- `installation_requests` n:1 `installation_service_areas` und n:1
  `installation_partners`; 1:n `installation_request_files`,
  `installation_request_status_history`, `partner_assignments`,
  `partner_communications`.
- `installation_service_areas` n:1 `installation_partners` (Default-Partner).
- `configurations` 1:n `configuration_answers`; Antworten referenzieren
  `configurator_questions`/`configurator_options`.

## Status-Enums (im Code definiert, `src/types/records.ts`)

- **`orders.payment_status`:** `offen` | `bezahlt` | `fehlgeschlagen` | `erstattet`
- **`orders.status`:** `neu` | `in_bearbeitung` | `versendet` | `abgeschlossen` | `storniert`
- **`leads.status`:** `neu` | `in_bearbeitung` | `abgeschlossen`
- **`leads.type`:** `beratung` | `rueckruf` | `konfigurator_ergebnis` |
  `produktfrage` | `verfuegbarkeit` | `termin` | `newsletter` | `ratgeber_download`
- **`installation_requests.status`** (21 Schritte inkl. deutscher Labels in
  `installationStatusLabels`): `neu`, `automatisch_vorgeprueft`,
  `manuelle_pruefung`, `infos_angefragt`, `infos_vollstaendig`,
  `gebiet_nicht_verfuegbar`, `partner_suche`, `partner_ausgewaehlt`,
  `datenweitergabe_freigegeben`, `an_partner_uebermittelt`, `partner_prueft`,
  `angebot_in_vorbereitung`, `angebot_erstellt`, `kunde_prueft_angebot`,
  `terminabstimmung`, `termin_vereinbart`, `montage_durchgefuehrt`,
  `abgeschlossen`, `storniert_kunde`, `abgelehnt_partner`, `nicht_umsetzbar`,
  `keine_rueckmeldung`
- **`installation_service_areas.availability`:** `verfuegbar` |
  `pruefung_erforderlich` | `nicht_verfuegbar`
- **Versandklassen:** `paket` | `paket_gross` | `sperrgut` | `spedition`
- **Lieferstatus (Produkt):** `auf_lager` | `wenige_verfuegbar` | `lieferbar` |
  `nicht_verfuegbar`

## RLS-Prinzip

Row Level Security ist auf allen Tabellen aktiv. Grundregeln:

- **`anon` (öffentlicher Client):** ausschließlich `INSERT` auf die
  Formulartabellen (`leads`, `consultation_requests`, `installation_requests`,
  `installation_request_files`, `configurations`, `configuration_answers`,
  `consent_records`). Kein `SELECT`/`UPDATE`/`DELETE` auf transaktionale Daten.
  Lesender Katalogzugriff (`products`, `categories`, `faqs`, `blog_posts`, …)
  nur auf aktive/veröffentlichte Zeilen.
- **Authentifizierte Nutzer:** Zugriff nur auf eigene Zeilen
  (`user_id = auth.uid()`), z. B. eigene Bestellungen und Adressen.
- **Admin/Backoffice:** über die Rollen aus `roles`/`user_roles` (Policies
  prüfen die Rollenzugehörigkeit); Schreibzugriffe auf Katalog, Bestellungen,
  Montage-Workflow und Einstellungen sind Rollen vorbehalten.
- **Server-Prozesse** (Server Actions, Stripe-Webhook) schreiben mit dem
  Service-Role-Key an RLS vorbei — der Key existiert nur serverseitig.

## Migrationen

Migrationen liegen unter `supabase/migrations` (SQL, über die Supabase CLI
verwaltet); die initiale Migration ist
`supabase/migrations/0001_initial_schema.sql`, Demo-Seeds in
`supabase/seed.sql`. Für Folge-Migrationen gilt: Tabellen- und Spaltennamen
müssen exakt den Record-Typen in `src/types/records.ts` entsprechen, damit der
Supabase-Adapter den `FileStore` in `src/lib/store` ohne Codeänderungen an den
Aufrufstellen ersetzen kann (siehe `docs/architecture.md`).
