# Solarkon

Deutscher Online-Shop für Balkonkraftwerke und kleinere
Photovoltaik-Komplettsysteme. Der Name **Solarkon** ist eine Kombination aus
„Solar“ und „Balkon“. Der Shop verbindet vier Geschäftsbereiche:

1. Verkauf einzelner Produkte und Zubehörteile
2. Interaktiver Konfigurator für passende Komplettsets
3. Vermittlung ausgewählter Montagepartner (Bremen, Umland, Korridor bis Hamburg)
4. Beratung und Lead-Generierung

> **Entwicklungsstand:** Produktionsnaher MVP. Alle Produkte, Marken,
> Montagepartner, PLZ-Gebiete und Rechtstexte sind **gekennzeichnete
> Demo-Daten bzw. Platzhalter** und müssen vor dem Livegang ersetzt werden
> (siehe `docs/go-live-checklist.md`).

## Marke

- Markenname: **Solarkon** (konsistent in Navigation, Titeln, Metadaten,
  E-Mails, Adminbereich, Footer, strukturierten Daten).
- Platzhalter-Logo: typografischer Schriftzug in `src/components/logo.tsx` –
  an einer Stelle austauschbar gegen eine Bild-/SVG-Datei.
- Farbwelt Blau/Hellblau als Design-Tokens in `src/app/globals.css`
  (Primär `#1463d6`, Dunkelblau `#0b2a4a`, Hellblau `#dceeff`,
  Akzent `#38bdf8`, Seitenhintergrund `#f7fafd`). Kontraste sind im
  Token-Kommentar dokumentiert; der Akzentton ist rein dekorativ.

## Voraussetzungen

- Node.js ≥ 20 (entwickelt mit Node 25)
- npm ≥ 10
- Optional: Stripe-CLI (Webhooks lokal), Supabase-Projekt (Phase 2)

## Installation

```bash
npm install
cp .env.example .env.local   # Werte eintragen (siehe unten)
npm run dev                  # http://localhost:3000
```

Ohne weitere Konfiguration läuft die Anwendung vollständig lokal:
Katalog aus typisierten Demo-Daten, Bestellungen/Anfragen im Datei-Store
unter `.data/` (gitignored), Checkout im Demo-Modus, E-Mails nur als
Protokoll im Admin-Postausgang.

## Umgebungsvariablen

Alle Variablen sind in `.env.example` dokumentiert. Niemals echte Schlüssel
committen.

| Variable | Zweck |
| --- | --- |
| `NEXT_PUBLIC_BASE_URL` | Basis-URL für Canonicals, Sitemap, Checkout-Redirects |
| `STRIPE_SECRET_KEY` | Stripe-Testmodus-Schlüssel; ohne ihn läuft der Demo-Checkout |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Öffentlicher Stripe-Schlüssel |
| `STRIPE_WEBHOOK_SECRET` | Signaturprüfung des Webhooks |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase-Client (Phase 2) |
| `SUPABASE_SERVICE_ROLE_KEY` | Nur serverseitig (Phase 2) |
| `ADMIN_PASSWORD` | Passwort für `/admin/login` (Dev-Vorgabe: `solarkon-dev`) |

## Datenbankeinrichtung (Supabase)

Das vollständige relationale Schema liegt in
`supabase/migrations/0001_initial_schema.sql` (alle Tabellen inkl.
Row Level Security, Rollen, Status-Enums, Trigger), die Demo-Seeds in
`supabase/seed.sql` (alle mit `is_demo = true` gekennzeichnet).

```bash
# mit Supabase-CLI gegen ein lokales oder remotes Projekt
supabase db push          # Migrationen anwenden
psql "$DATABASE_URL" -f supabase/seed.sql   # Demo-Seeds einspielen
```

Die Anwendung nutzt aktuell eine Datei-Store-Abstraktion (`src/lib/store`)
mit identischen Tabellen-/Spaltennamen; der Umstieg auf Supabase betrifft nur
diese Schicht sowie `src/lib/catalog.ts` (siehe `docs/architecture.md`).

## Stripe-Testmodus

1. Testmodus-Schlüssel aus dem Stripe-Dashboard in `.env.local` eintragen.
2. Webhook lokal weiterleiten:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Das ausgegebene `whsec_…` als `STRIPE_WEBHOOK_SECRET` eintragen.
3. Testkarte `4242 4242 4242 4242` verwenden.

Details und Idempotenz-Konzept: `docs/payment-flow.md`.
Ohne Stripe-Schlüssel erzeugt der Checkout eine Demo-Bestellung und leitet
direkt auf die Erfolgsseite (deutlich als Demo-Modus gekennzeichnet).

## Versandkonfiguration

Versandklassen (Paket, Großpaket, Sperrgut, Spedition) und deren Beispiel-
Kosten stehen in `src/config/shipping.ts`; die Berechnungslogik in
`src/lib/shipping.ts` (höchste Klasse gewinnt, Zusatzpakete, Spedition als
Pauschale, versandkostenfreie Artikel, Teillieferungs-Hinweis). Jedes Produkt
trägt eine eigene Versandzeit (`dispatchLabel`, `deliveryWindowLabel`).
Details: `docs/shipping.md`.

## Montagegebiets- und Partnerverwaltung

- Demo-PLZ-Gebiete Bremen–Korridor–Hamburg: `src/data/service-areas.ts`
  (Prefix-Matching, längster Treffer gewinnt) bzw. Tabelle
  `installation_service_areas`.
- Demo-Partner: `src/data/partners.ts` bzw. `installation_partners`.
- Adminbereich: `/admin/montagegebiete`, `/admin/partner`,
  `/admin/montageanfragen` (Statussystem mit 22 Statuswerten,
  Partnerzuordnung, harte Einwilligungs-Sperre vor Datenweitergabe).
- Prozessbeschreibung: `docs/installation-process.md`,
  `docs/installation-partners.md`, `docs/consent-management.md`.

## Tests

```bash
npm run typecheck        # TypeScript (strict)
npm run lint             # ESLint
npm run test             # Vitest-Unit-Tests (tests/unit)
npx playwright install   # einmalig Browser installieren
npm run test:e2e         # Playwright-E2E-Tests (tests/e2e)
```

## Build & Deployment

```bash
npm run build
npm run start
```

Das Projekt ist Vercel-kompatibel (Next.js-Standard). Für produktiven
Betrieb: Supabase-Umgebungsvariablen setzen (der Datei-Store unter `.data/`
ist nur für lokale Entwicklung geeignet), Stripe-Live-Schlüssel und
Webhook-Endpunkt konfigurieren, `NEXT_PUBLIC_BASE_URL` auf die echte Domain
stellen. Vollständige Liste: `docs/go-live-checklist.md`.

## Admin-Zugang im Entwicklungsmodus

- URL: `http://localhost:3000/admin`
- Passwort: Wert von `ADMIN_PASSWORD` aus `.env.local`
  (Vorgabe der Entwicklungsumgebung: `solarkon-dev`)
- Enthält: Dashboard, Bestellungen, Montageanfragen (inkl. Statushistorie,
  Partnerzuordnung, Einwilligungs-Prüfung), Leads, Produkte (lesend),
  Partner, Montagegebiete, E-Mail-Postausgang.

## Austausch der Platzhalter

Alle veränderbaren Unternehmens- und Markendaten liegen zentral in
`src/config/shop.ts`:
`[UNTERNEHMENSNAME]`, `[DOMAIN]`, `[ADRESSE]`, `[E-MAIL]`, `[TELEFON]`,
`[UMSATZSTEUER_ID]`, `[HANDELSREGISTER]`, `[GESCHÄFTSFÜHRUNG]`.
Rechtstexte (`/impressum`, `/datenschutz`, `/agb`, `/widerruf`) sind
Platzhalter und müssen anwaltlich geprüft ersetzt werden.

## Bekannte Einschränkungen (MVP)

- Kundenkonto/Login, Admin-CRUD für Produkte sowie der Supabase-Adapter des
  Datastores folgen in Phase 2 (Schema und Abstraktionen sind vorbereitet).
- Rate Limiting ist in-memory (pro Instanz) — vor Produktion durch einen
  geteilten Store ersetzen.
- E-Mail-Versand ist bewusst deaktiviert (nur Outbox-Protokoll).
- Produktbilder sind gebrandete Platzhalter; echte Fotos folgen.
- `npm audit` meldet Findings ausschließlich in der dev-seitigen
  ESLint-Toolchain (brace-expansion); kein Laufzeit-Risiko.

Weitere Dokumentation im Verzeichnis `docs/`.
