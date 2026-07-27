# Implementierungsplan

Phasenplan für den Aufbau des Solarkon-Shops. Stand: 2026-07-27.

## Phase 1 — Analyse und Scaffold (abgeschlossen)

Leeres Repository → lauffähiges Next.js-16-Grundgerüst.

- Anforderungsanalyse und Datenmodell-Entwurf (Produkte, Bestellungen,
  Montageanfragen, Leads, Statushistorie, Audit-Log)
- Projekt-Scaffold: Next.js App Router, TypeScript strict, Tailwind CSS v4,
  ESLint, Vitest, Playwright
- Grundstruktur unter `src/` (app, components, config, data, lib, types)

## Phase 2 — Grundsystem (abgeschlossen, Stand heute)

- **Design-System:** Farb-Token-System, Basiskomponenten
  (`src/components/ui`), Layout-Konventionen, deutsche Texte in Sie-Form
- **Katalog:** Produkte, Marken, Kategorien, Produktdetailseiten,
  SEO-Metadaten und Canonicals (Demo-Daten)
- **Kaufstrecke:** Warenkorb, Versandkosten, Gutscheine, Stripe-Checkout
  mit serverseitigen Preisen, Webhook mit Signaturprüfung und Idempotenz,
  Bestellablage
- **Konfigurator:** geführte Systemempfehlung mit Lead-Erfassung
- **Montagevermittlung:** PLZ-Schnellcheck, Anfrageformular mit
  Foto-Upload, Einwilligungs-Snapshots, automatische PLZ-Vorprüfung,
  22-Status-Workflow, E-Mail-Vorlagen (Outbox), Demo-Partner und
  Demo-Montagegebiete (siehe `docs/installation-process.md`)
- **Adminbereich:** Login (Passwort + HttpOnly-Cookie, Middleware),
  Montageanfragen-Workflow mit Statushistorie, Audit-Log und
  Datenweitergabe-Sperre
- **Sicherheitsbasis:** Zod-Validierung, Rate Limiting (in-memory),
  Honeypot, Upload-Prüfung (siehe `docs/security-checklist.md`)

## Phase 3 — Qualitätssicherung (laufend)

Offene Aufgaben:

- [ ] Testabdeckung ausbauen: Unit-Tests für PLZ-Prüfung, Versandkosten,
  Preisberechnung, Rate Limiter; Playwright-Flows für Kaufstrecke,
  Montageanfrage und Admin-Workflow
- [ ] Prozess- und Sicherheitsdokumentation aktuell halten
  (`docs/…` — dieses Verzeichnis)
- [ ] Fehlerzustände und Leereszustände aller Seiten prüfen
  (ungültige PLZ, leerer Warenkorb, abgelaufene Session)
- [ ] A11y-Review der Formulare (Labels, Fehlermeldungen, Fokusführung)
- [ ] Mobile-Ansichten aller Kernseiten prüfen
- [ ] `npm audit`-Findings bewerten (derzeit nur dev-ESLint-Toolchain,
  siehe `docs/security-checklist.md`)

## Phase 4 — Supabase-Anbindung, Kundenkonto, Admin-CRUD

- [ ] File-Store (`src/lib/store`) durch Supabase-Adapter ersetzen;
  Migrationen einspielen, Schema-Parität mit `src/types/records.ts` prüfen
- [ ] Row Level Security für alle Tabellen aktivieren und Policies testen
- [ ] Supabase Auth: Admin-Login ablösen, Rollenmodell (Administrator,
  Shop-Manager, Kundenservice, Montage-Koordinator, Redakteur);
  `actor`/`shared_by` mit echter Benutzeridentität füllen
- [ ] Kundenkonto: Registrierung/Login, Bestellübersicht, Status der
  eigenen Montageanfrage, Nachreichen von Angaben und Einwilligungen
- [ ] Admin-CRUD: Produkte, Marken, Gutscheine, Montagegebiete und
  Montagepartner im Adminbereich pflegen (statt statischer Dateien in
  `src/data`)
- [ ] Foto-Uploads nach Supabase Storage mit Zugriffskontrolle umziehen
- [ ] Echten E-Mail-Versand anbinden (Outbox → Provider), inkl. Vorlagen
  für Erinnerung und Einwilligungs-Nachforderung automatisieren

## Phase 5 — Inhalte und SEO-Ausbau

- [ ] Echte Produktdaten, Bilder und Datenblätter einpflegen
- [ ] Ratgeber-/Wissensbereich ausbauen (Balkonkraftwerk-Grundlagen,
  Anmeldung, Speicher) — ohne garantierte Aussagen zu Ersparnis,
  Förderung oder Genehmigungsfreiheit
- [ ] Regionale Landingpages für das Montagegebiet (Bremen, Umland,
  Korridor bis Hamburg) auf Basis der verifizierten Gebiete
- [ ] Strukturierte Daten (Produkt, Organisation, FAQ), Sitemap und
  interne Verlinkung ausbauen
- [ ] Performance-Feinschliff (Bilder, Fonts, Bundle-Größe)

## Phase 6 — Go-Live

- [ ] `docs/go-live-checklist.md` vollständig abarbeiten (Platzhalter,
  Rechtstexte, Demo-Daten, Stripe Live, Supabase + RLS, E-Mail-Versand,
  Analytics/Consent, Lighthouse, Backups)
- [ ] Vertragsmodell der Montagevermittlung final geklärt und in
  Rechtstexten abgebildet
- [ ] Produktions-Deployment inkl. Security-Header, Monitoring und
  Backup-Test
- [ ] Finaler Smoke-Test (Kauf mit Live-Zahlung, Montageanfrage,
  Admin-Workflow), danach kontrollierter Start
