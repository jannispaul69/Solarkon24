# Solarkon24 – Online-Shop für Balkonkraftwerke

Hinweis: Eine eventuell im Elternverzeichnis vorhandene CLAUDE.md (CINE-CRAFT)
gehört zu einem ANDEREN Projekt und gilt hier nicht. Für dieses Repository ist
ausschließlich diese Datei maßgeblich.

## Über das Projekt

Solarkon24 (Kombination aus „Solar“ und „Balkon“) ist ein deutscher Online-Shop
der HeatConcept Solutions GmbH
für Balkonkraftwerke und kleinere Photovoltaik-Komplettsysteme mit vier
Geschäftsbereichen: Produktverkauf, Komplettset-Konfigurator, Vermittlung
ausgewählter Montagepartner (Bremen ↔ Hamburg) sowie Beratung/Lead-Generierung.

## Tech-Stack

- Next.js 16 (App Router), React 19, TypeScript strict
- Tailwind CSS v4 (Design-Tokens in `src/app/globals.css`, KEINE hartcodierten Hexwerte)
- Zod (Validierung), React Hook Form (Formulare)
- Stripe (Zahlung, abstrahiert in `src/lib/payment`)
- Supabase als Ziel-Backend (`supabase/migrations`); lokal Datei-Store unter `.data/`
- Vitest (Unit), Playwright (E2E), ESLint, Prettier

## Marke & Sprache

- Markenname immer **Solarkon24** (nicht SOLARKON, nicht Solar-Kon).
- Alle Website-Texte deutsch, Sie-Anrede, Sentence case in Überschriften.
- Code, Kommentare, Variablennamen englisch.
- Preise: deutsche Formatierung über `formatPrice()` aus `src/lib/format.ts` (z. B. 1.249,00 €).
- Farbwelt nach dem HeatConcept-Logo (Rot/Anthrazit): Token-Utilities
  `bg-primary` (#be1622), `text-heading` (#2f363c), `bg-tint`, `bg-tint-soft`,
  `text-ink`, `text-muted`, `border-line`, `bg-page`. KEINE Blau-Tokens mehr.
  Grün nur für Erfolgsmeldungen (`text-success`), `text-error` ist dunkler als
  das Markenrot und wird nie allein durch Farbe kommuniziert.
  `--sk-accent` (#f5851f) ist rein dekorativ – nie als Textfarbe auf hellem Grund.

## Architektur-Grundsätze

- Zentrale Konfiguration: Unternehmens-/Markendaten NUR in `src/config/shop.ts`;
  Versandklassen in `src/config/shipping.ts`; Konfigurator-Fragen und
  Bewertungsparameter in `src/config/configurator.ts`.
- Katalogzugriff NUR über `src/lib/catalog.ts` (aktuell Demo-Daten aus
  `src/data/`, später Supabase — nur diese Schicht tauschen).
- Preise werden IMMER serverseitig aufgelöst (`src/lib/cart/pricing.ts`);
  der Client sendet nur Produkt-IDs, Varianten-IDs und Mengen.
- Transaktionsdaten über die Store-Abstraktion `src/lib/store` (Dev: JSON in
  `.data/`; Tabellen-/Spaltennamen identisch zu `supabase/migrations`).
- E-Mails über `src/lib/email` (Dev: nur Outbox-Protokoll, kein echter Versand).
- Öffentliche Formulare: Zod-Validierung serverseitig, Honeypot, Rate Limit.
- Admin unter `/admin`, geschützt per Middleware (`src/middleware.ts`);
  Passwort über `ADMIN_PASSWORD` (Dev-Wert in `.env.local`: `solarkon-dev`).

## Was Claude NICHT tun soll

- KEINE erfundenen Bewertungen, Zertifikate, Prüfzeichen oder Herstellerdaten.
- KEINE garantierten Aussagen zu Ersparnis, Ertrag, Amortisation, Förderung,
  Genehmigungsfreiheit oder Montageterminen.
- KEINE Rechtstexte als „rechtssicher“ oder „DSGVO-konform“ ausgeben —
  Rechtstexte sind gekennzeichnete Platzhalter.
- KEINE Weitergabe-Logik an Montagepartner ohne dokumentierte Einwilligung
  (harte Sperre in `transmitToPartner`).
- KEINE Demo-Daten entfernen, ohne die `isDemo`/`is_demo`-Kennzeichnung und
  die Go-live-Checkliste zu beachten.
- KEINE Secrets committen; alle Schlüssel über `.env.local` (siehe `.env.example`).

## Wichtige Befehle

```bash
npm run dev         # Entwicklung (http://localhost:3000)
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run test        # Vitest-Unit-Tests
npm run test:e2e    # Playwright (benötigt npx playwright install)
npm run build       # Produktions-Build
```

## Dokumentation

Details in `docs/`: architecture, database, configurator, payment-flow,
shipping, installation-process, installation-partners, consent-management,
security-checklist, go-live-checklist, implementation-plan.
