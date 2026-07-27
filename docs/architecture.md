# Architektur

Dieses Dokument beschreibt die Zielarchitektur des Solarkon-Shops und begründet die
wichtigsten Entscheidungen. Grundprinzip: **Der MVP läuft vollständig lokal ohne
externe Dienste; jede externe Abhängigkeit (Supabase, Stripe, Mailversand) sitzt
hinter einer schmalen Abstraktionsschicht und wird in Phase 2 eingesteckt, ohne
dass Aufrufstellen angefasst werden müssen.**

## Tech-Stack

| Baustein | Umsetzung |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Sprache | TypeScript im strict mode |
| Styling | Tailwind CSS v4 mit Design-Tokens in `src/app/globals.css` |
| Validierung | Zod |
| Zahlungen | Stripe (Checkout Sessions), abstrahiert in `src/lib/payment` |
| Persistenz (Dev) | JSON-Dateien unter `.data/` via `src/lib/store` |
| Persistenz (Phase 2) | Supabase (Postgres + RLS), gleiche Tabellen-/Spaltennamen |

## Design-Tokens (Tailwind v4)

Alle Farben liegen als CSS-Variablen (`--sk-*`) in `src/app/globals.css` und werden
über den `@theme inline`-Block als Tailwind-Utilities verfügbar gemacht
(`bg-primary`, `text-navy`, `text-ink`, `text-muted`, `bg-sky`, `bg-sky-soft`,
`border-line`, `bg-page`, `text-success`, `text-error` usw.). In Komponenten werden
**ausschließlich diese Token-Utilities** verwendet, keine hartcodierten Hexwerte.
Dadurch ist ein Rebranding eine Änderung an genau einer Datei.

## Zentrale Konfiguration (`src/config/*`)

Fachliche Stellgrößen leben nicht im Code verstreut, sondern in typisierten
Konfigurationsmodulen:

- `src/config/shop.ts` — `shopConfig`: Marke, Unternehmensdaten (aktuell
  `[PLATZHALTER]` bis zum Livegang), `baseUrl`, Währung/Locale, MwSt.-Standard,
  Montage-Vertragsmodell und versionierte Einwilligungstexte. Komponenten
  importieren immer aus dieser Datei.
- `src/config/shipping.ts` — Versandklassen und -preise (siehe `docs/shipping.md`).
- `src/config/configurator.ts` — Fragenkatalog und `scoringParams` des
  Konfigurators (siehe `docs/configurator.md`).

Begründung: Diese Werte ändern sich geschäftlich (Preise, Texte, Schwellen) und
sollen später admin-editierbar werden. Ein einziger, typisierter Ort pro Domäne
macht die Migration in `shop_settings`-/Konfigurationstabellen trivial.

## Katalog-Zugriffsschicht (`src/lib/catalog.ts`)

Der Produktkatalog wird im MVP aus typisierten Demo-Daten (`src/data/products.ts`,
`src/data/categories.ts`, alle mit `isDemo: true`) bedient. Sämtliche Lesezugriffe
laufen über `src/lib/catalog.ts` (`getAllProducts`, `getProductBySlug`,
`getProductById`, `getProductsByCategory`, `getBundles`, `getVariant`,
`getUnitPriceCents`, `searchProducts`).

Entscheidung: **Nur diese Schicht wird beim Umstieg auf Supabase getauscht.**
Die Domain-Typen in `src/types/catalog.ts` spiegeln bereits das relationale
Zielschema (siehe `docs/database.md`), sodass Seiten und Komponenten unverändert
bleiben. Preise für Warenkorb und Checkout **müssen** immer über diese Funktionen
aufgelöst werden — niemals aus Client-Daten.

## Datastore-Abstraktion (`src/lib/store`)

Transaktionale Daten (Bestellungen, Montageanfragen, Leads, Payment-Events,
Audit-Logs, E-Mail-Outbox) laufen über das Interface `DataStore`
(`insert`, `list`, `getById`, `update`) mit einer typisierten `TableMap`:
`installation_requests`, `installation_request_status_history`, `leads`,
`orders`, `payment_events`, `audit_logs`, `email_outbox`.

- **Dev:** `FileStore` schreibt JSON-Dateien unter `.data/` (gitignored). Der
  komplette Ablauf ist damit lokal ohne externe Dienste testbar.
- **Phase 2:** Ein Supabase-Adapter ersetzt den `FileStore` in `getStore()`
  (TODO-Markierung im Code), sobald `NEXT_PUBLIC_SUPABASE_URL` +
  `SUPABASE_SECRET_KEY` konfiguriert sind.

Entscheidung: Die Record-Typen in `src/types/records.ts` verwenden bewusst
**snake_case-Spaltennamen, die 1:1 den späteren Tabellen unter
`supabase/migrations` entsprechen**. Der Datei-Store und Supabase bleiben dadurch
austauschbar, ohne Mapping-Schicht.

## Payment-Abstraktion (`src/lib/payment`)

Interface `PaymentProvider` mit `createCheckout(input)`; `getPaymentProvider()`
wählt anhand von `STRIPE_SECRET_KEY`:

- `StripeProvider` — erstellt serverseitig eine Stripe Checkout Session mit
  serverseitig berechneten Preisen und `idempotencyKey = order.id`.
- `DemoProvider` — ohne Stripe-Keys wird eine Demo-Bestellung angelegt und direkt
  auf die Erfolgsseite weitergeleitet.

Details in `docs/payment-flow.md`. Entscheidung: Welche Zahlarten angeboten
werden, wird zentral im Stripe-Dashboard gesteuert — nichts davon ist im Frontend
hartcodiert. Das Interface hält die Tür für weitere Provider offen.

## E-Mail-Abstraktion (`src/lib/email`)

`sendMail(to, template, data)` rendert eine Vorlage aus
`src/lib/email/templates.ts` und schreibt sie in die `email_outbox` des Stores
(einsehbar unter `/admin/postausgang`). In der Entwicklung wird **nie** eine
echte E-Mail versendet. Ein echter Transport (z. B. Resend, SMTP) kann später
hinter `sendMail` eingehängt werden, ohne Aufrufstellen zu ändern.

## Admin-Auth

MVP-Ansatz (bewusst minimal, aber Edge-kompatibel):

- `src/middleware.ts` schützt alle `/admin/*`-Routen (außer `/admin/login`).
- `src/lib/admin/auth.ts` leitet aus `ADMIN_PASSWORD` (Env) per Web-Crypto einen
  SHA-256-Token ab (`sha256("solarkon-admin-v1:" + Passwort)`), der als
  HttpOnly-Cookie (`sk_admin`, SameSite=Lax, 8 h, secure in Produktion) gesetzt
  wird. Web Crypto statt Node-Crypto, damit derselbe Code in Middleware (Edge)
  und Server Actions läuft.
- Der Login (`/admin/login`) ist ratenlimitiert (5 Versuche / 5 Minuten / IP).

**Phase 2:** Ablösung durch Supabase Auth plus die Tabellen `roles`/`user_roles`
(Rollen: Administrator, Shop-Manager, Kundenservice, Montage-Koordinator,
Redakteur).

## Serverseitige Preisvalidierung

Der Client (Warenkorb in `localStorage`, `src/components/cart/cart-provider.tsx`)
speichert und sendet **ausschließlich Produkt-/Varianten-IDs und Mengen** —
niemals Preise. Server Actions (`priceCartAction`, `startCheckoutAction` in
`src/app/warenkorb/actions.ts`) sanitisiert die Eingaben (max. 50 Positionen,
Menge 1–99) und lösen jede Zeile über `src/lib/cart/pricing.ts` gegen den Katalog
auf: Einzelpreise, Versand, Gutschein-Validierung, enthaltene MwSt. Auch die an
Stripe übergebenen `line_items` stammen ausschließlich aus dieser serverseitigen
Berechnung.

Begründung: Client-Preise sind manipulierbar; die einzige Preisquelle ist der
serverseitige Katalog. Das ist zugleich die Nahtstelle, an der später Lagerstand
und Tagespreise aus Supabase kommen.

## Weitere Bausteine

- **Rate-Limiting** (`src/lib/rate-limit.ts`): In-Memory-Sliding-Window pro
  Instanz — ausreichend für MVP; in Produktion hinter mehreren Instanzen durch
  einen geteilten Store (Redis/Postgres) ersetzen, Aufrufstellen bleiben gleich.
- **Montagegebiete** (`src/data/service-areas.ts`, `src/lib/installation/`):
  PLZ-Präfix-Modell, Demo-Daten; entspricht der Zieltabelle
  `installation_service_areas`.
- **Demo-Kennzeichnung:** Alle Seed-Daten tragen `isDemo`/`is_demo` und müssen
  vor dem Livegang ersetzt werden.
