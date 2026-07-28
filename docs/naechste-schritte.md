# Nächste Schritte (Stand: 28.07.2026)

## Was Sie selbst erledigen müssen

Diese Punkte kann ich technisch nicht übernehmen, weil sie Zugangsdaten,
Rechtsberatung oder eigene Dateien voraussetzen.

### 1. Supabase Service-Role-Key eintragen (5 Minuten, blockiert Phase 2)

Das Projekt **Solarkon** ist bereits angelegt (Region eu-central-1/Frankfurt),
das komplette Schema und die Stammdaten sind eingespielt. Es fehlt nur der
geheime Schlüssel — dieser ist aus Sicherheitsgründen nicht über die
Verwaltungs-API abrufbar:

1. https://supabase.com/dashboard → Projekt **Solarkon**
2. Project Settings → API Keys → `service_role` (secret) kopieren
3. In `.env.local` eintragen: `SUPABASE_SERVICE_ROLE_KEY=...`
4. Dev-Server neu starten

Danach schreibt die Anwendung automatisch in die Datenbank statt in den
lokalen Dateispeicher. Ohne den Key funktioniert weiterhin alles, nur eben
dateibasiert unter `.data/`.

### 2. Stripe-Testschlüssel (10 Minuten)

Stripe-Konto anlegen, in den Testmodus wechseln und in `.env.local` eintragen:
`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`. Für Webhooks lokal:
`stripe listen --forward-to localhost:3000/api/stripe/webhook` — das
ausgegebene `whsec_…` als `STRIPE_WEBHOOK_SECRET` eintragen.

### 3. Fehlende Firmendaten

- **Registergericht** für HRB 213597 (Pflichtangabe im Impressum,
  `[REGISTERGERICHT]` in `src/config/shop.ts`)
- **Umsatzsteuer-Identifikationsnummer** (Format `DE…`)

Die gelieferte Nummer 41 201 064 10 ist eine persönliche
Steuer-Identifikationsnummer. Sie gehört **nicht** ins Impressum und wird
deshalb nirgends veröffentlicht.

### 4. Logo-Datei

Legen Sie das HeatConcept-Logo als `public/images/logo.svg` oder `.png` ab.
Der Austausch betrifft genau eine Datei: `src/components/logo.tsx`.

### 5. Rechtstexte prüfen lassen

Impressum, Datenschutz, AGB und Widerruf sind gekennzeichnete Platzhalter.
Sie brauchen eine anwaltliche Prüfung, bevor der Shop live geht.

### 6. Produktdaten freigeben

Alle Produkte sind real, aber Preise und technische Angaben sind recherchierte
Richtwerte (`dataProvisional: true` in `src/data/products.ts`). Bitte gegen
Einkaufspreise und Hersteller-Datenblätter abgleichen, dann das Flag auf
`false` setzen — der Hinweis auf der Produktseite verschwindet dann
automatisch.

---

## Was ich in diesem Durchgang erledigt habe

- **Farbwelt** komplett auf das HeatConcept-Rot umgestellt (Primär `#be1622`,
  Anthrazit `#2f363c`, Orange-Akzent). Die Design-Tokens heißen jetzt
  semantisch `primary`, `heading`, `tint` statt der alten Blau-Namen.
  Kontraste geprüft: Primärrot 6,3:1, Überschriften 12,3:1 gegen Weiß.
- **Firmendaten** von HeatConcept Solutions GmbH zentral in
  `src/config/shop.ts`, Impressum um Registergericht und den Abschnitt
  „Redaktionell verantwortlich“ nach § 18 Abs. 2 MStV ergänzt (§ 55 RStV ist
  seit 2020 abgelöst).
- **Produktkatalog** auf reale Marken umgestellt: EcoFlow (PowerStream 800,
  DELTA 2, DELTA 2 Max, 400-W-Modul, Smart Plug), Anker SOLIX (Solarbank 2
  Pro, BP1600, Smart Meter), Trina Solar, JA Solar, Sunman, Hoymiles, Shelly
  sowie eigene Halterungen und Kabel. Dazu ein neues Komplettset
  „Balkonkraftwerk mit Speicher“.
- **Bilder** von Unsplash eingebunden (35 URLs vorab auf Erreichbarkeit
  geprüft), zentral in `src/lib/images.ts`, mit `next/image` und
  Fallback auf den gebrandeten Icon-Platzhalter.
- **Supabase-Projekt** angelegt und vollständig eingerichtet: Schema mit allen
  Tabellen, Enums, Row Level Security, Rollen und Triggern; Stammdaten
  (Versandklassen, Kategorien, Gutscheine, Montagepartner, PLZ-Gebiete,
  Konfigurator-Schwellen, Shop-Einstellungen) eingespielt.
- **Supabase-Adapter** hinter der bestehenden DataStore-Abstraktion, inklusive
  Abbildung der nicht-trivialen Fälle (Bestellpositionen, Einwilligungsnachweise
  in `consent_records`, Foto-Uploads).
- **Sicherheitsfix**: Der Demo-Checkout hätte in einer Produktivumgebung ohne
  Stripe-Key jede Bestellung als bezahlt markiert. Er bricht dort jetzt
  bewusst ab.

## Noch offen (technisch, kann ich übernehmen)

1. Kundenkonto mit Supabase Auth (Registrierung, Login, Passwort-Reset,
   Bestellübersicht) — Schema und Policies stehen bereits.
2. Admin-CRUD für Produkte, Preise, Versandzeiten, Montagegebiete und Partner
   direkt in der Datenbank.
3. Produktkatalog aus Supabase statt aus `src/data/products.ts` laden
   (Zugriffsschicht `src/lib/catalog.ts` ist dafür vorbereitet).
4. E-Mail-Versand anbinden (z. B. Resend) — die Abstraktion steht, es fehlt
   nur der Transport.
5. Rate Limiting auf einen geteilten Speicher umstellen, CSP-Header ergänzen.
6. Restliche Symbolbilder gegen echte Produktfotos tauschen.
