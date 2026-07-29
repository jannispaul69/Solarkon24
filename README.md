# Solarkon24

Deutscher Online-Shop für Balkonkraftwerke und kleinere
Photovoltaik-Komplettsysteme, betrieben von der **HeatConcept Solutions
GmbH**. Der Name **Solarkon24** ist eine Kombination aus „Solar“ und
„Balkon“. Der Shop verbindet vier Geschäftsbereiche:

1. Verkauf einzelner Produkte und Zubehörteile
2. Interaktiver Konfigurator für passende Komplettsets
3. Vermittlung ausgewählter Montagepartner (Bremen, Umland, Korridor bis Hamburg)
4. Beratung und Lead-Generierung

> **Entwicklungsstand:** Produktionsnaher Stand mit angebundener Supabase-
> Datenbank. Die Produkte sind real, ihre **Preise und technischen Angaben
> aber noch nicht freigegeben** (`data_provisional`). Montagepartner,
> PLZ-Gebiete und Rechtstexte sind weiterhin Platzhalter bzw. Beispieldaten
> (siehe `docs/go-live-checklist.md` und `docs/naechste-schritte.md`).

## Marke

- Markenname: **Solarkon24** (konsistent in Navigation, Titeln, Metadaten,
  E-Mails, Adminbereich, Footer, strukturierten Daten).
- Platzhalter-Logo: typografischer Schriftzug in `src/components/logo.tsx` –
  an einer Stelle austauschbar gegen eine Bild-/SVG-Datei.
- Farbwelt nach dem HeatConcept-Logo als Design-Tokens in
  `src/app/globals.css` (Primärrot `#be1622`, Anthrazit `#2f363c`,
  heller Rotton `#fbe3e5`, Akzent-Orange `#f5851f`, Seitenhintergrund
  `#faf9f8`). Kontraste sind im Token-Kommentar dokumentiert; der Akzentton
  ist rein dekorativ.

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

Mit gesetzten Supabase-Variablen laufen Katalog, Bestellungen, Anfragen und
Protokolle über die Datenbank. Fehlt der Service-Role-Key, weicht die
Anwendung für Schreibzugriffe auf einen Dateispeicher unter `.data/`
(gitignored) aus. Ohne Stripe-Schlüssel läuft der Checkout im Demo-Modus;
E-Mails werden grundsätzlich nur im Admin-Postausgang protokolliert.

## Umgebungsvariablen

Alle Variablen sind in `.env.example` dokumentiert. Niemals echte Schlüssel
committen.

| Variable | Zweck |
| --- | --- |
| `NEXT_PUBLIC_BASE_URL` | Basis-URL für Canonicals, Sitemap, Checkout-Redirects |
| `STRIPE_SECRET_KEY` | Stripe-Testmodus-Schlüssel; ohne ihn läuft der Demo-Checkout |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Öffentlicher Stripe-Schlüssel |
| `STRIPE_WEBHOOK_SECRET` | Signaturprüfung des Webhooks |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase-Client (Katalog, Auth) |
| `SUPABASE_SERVICE_ROLE_KEY` | Nur serverseitig; nötig für Gastbestellungen und Protokolle |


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

Der Produktkatalog wird einmalig aus den typisierten Daten importiert:

```bash
IMPORT_PASSWORD='…' npx tsx scripts/import-catalog.ts
```

Danach ist die Datenbank die führende Quelle; gepflegt wird im Adminbereich
(`src/lib/catalog.ts` liest ausschließlich aus Supabase).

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
- Anmeldung persönlich über Supabase Auth; der eingerichtete Zugang steht in
  `docs/naechste-schritte.md`. Welche Bereiche sichtbar sind, hängt von der
  Rolle ab (`administrator`, `shop_manager`, `kundenservice`,
  `montage_koordinator`, `redakteur` — Tabelle `user_roles`).
- Enthält: Dashboard, Bestellungen, Montageanfragen (inkl. Statushistorie,
  Partnerzuordnung, Einwilligungs-Prüfung), Leads, Produkte (lesend),
  Partner, Montagegebiete, E-Mail-Postausgang. Produkte sind bearbeitbar
  (Preis, Bestand, Lieferstatus, Versandzeit, Versandklasse, Sichtbarkeit);
  jede Änderung landet im Audit-Log.

## Austausch der Platzhalter

Alle veränderbaren Unternehmens- und Markendaten liegen zentral in
`src/config/shop.ts`:
Offen sind dort nur noch `[REGISTERGERICHT]` und `[UMSATZSTEUER_ID]`.
Rechtstexte (`/impressum`, `/datenschutz`, `/agb`, `/widerruf`) sind
Platzhalter und müssen anwaltlich geprüft ersetzt werden.

## Bekannte Einschränkungen (MVP)

- Beschreibungstexte, Bilder und Varianten werden über den Katalog-Import
  gepflegt, nicht im Backend.
- Montagegebiete und Partner werden im Backend nur angezeigt, noch nicht
  bearbeitet.
- Gastbestellungen werden dem Kundenkonto nicht automatisch zugeordnet.
- Rate Limiting ist in-memory (pro Instanz) — vor Produktion durch einen
  geteilten Store ersetzen.
- E-Mail-Versand ist bewusst deaktiviert (nur Outbox-Protokoll).
- Produktbilder sind Symbolbilder von Unsplash; echte Produktfotos folgen.
- `npm audit` meldet Findings ausschließlich in der dev-seitigen
  ESLint-Toolchain (brace-expansion); kein Laufzeit-Risiko.

Weitere Dokumentation im Verzeichnis `docs/`.
