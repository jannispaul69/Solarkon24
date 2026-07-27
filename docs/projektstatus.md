# Projektstatus Solarkon (Stand: 27.07.2026)

## Was fertiggestellt wurde

- **Grundsystem:** Next.js 16 (App Router), TypeScript strict, Tailwind v4 mit
  blau-hellblauem Token-Design-System, zentrale Konfiguration
  (`src/config/shop.ts`, `shipping.ts`, `configurator.ts`).
- **Kaufstrecke (im Browser verifiziert):** Startseite → Shop/Suche →
  Kategorie → Produktdetailseite (Varianten, produktspezifische Versandzeiten,
  strukturierte technische Daten, JSON-LD) → Warenkorb (serverseitige Preise,
  Gutscheine, Versandberechnung inkl. Sperrgut/Spedition, MwSt.-Ausweis) →
  Stripe-Checkout (Testmodus-fähig, Demo-Modus ohne Keys) → Erfolg/Abbruch;
  Webhook mit Signaturprüfung und Idempotenz.
- **Konfigurator:** 12 Fragen (zentral konfiguriert, bedingte Fragen), mobile
  Schrittführung, regelbasierte Bewertung mit transparenten Gründen,
  Hauptempfehlung + Alternativen, Speicher-Empfehlung, PLZ-Prüfung,
  Ergebnis per E-Mail, Beratungs-Übergabe.
- **Montagevermittlung (im Browser verifiziert):** PLZ-Schnellcheck,
  vollständiges Anfrageformular inkl. Foto-Upload (5 Kategorien, Typ-/
  Größenprüfung), Einwilligungen mit Version/Zeitstempel, automatische
  Vorprüfung, 22-Status-Workflow mit Historie, Partnerzuordnung,
  harte Einwilligungs-Sperre vor Datenweitergabe, E-Mail-Templates (Outbox).
- **Admin:** Middleware-geschützter Bereich mit Dashboard (Live-Kennzahlen),
  Bestellungen, Montageanfragen (Detail + Workflow), Leads, Produkten,
  Partnern, Montagegebieten, E-Mail-Postausgang; Audit-Log.
- **Datenbank:** Vollständige Supabase-Migration (alle Tabellen aus der
  Spezifikation, RLS, Rollen, Enums, Trigger) + gekennzeichnete Demo-Seeds.
- **Qualität:** 77 Unit-Tests grün, 5 E2E-Spezifikationen, ESLint 0 Fehler,
  TypeScript 0 Fehler, Produktions-Build erfolgreich (61 statische Seiten),
  alle öffentlichen Routen per Smoke-Test geprüft.
- **Doku:** README + 12 Dokumente unter `docs/`, projektspezifische CLAUDE.md.

## Getroffene Annahmen

1. **Datenhaltung im MVP:** Ohne konfigurierte Supabase-Umgebung nutzt die
   Anwendung einen Datei-Store (`.data/`, gitignored) mit identischem Schema —
   so ist die Abnahme „Anwendung startet lokal“ ohne externe Dienste erfüllt.
2. **Vertragsmodell Montage:** Standardmodell „Solarkon vermittelt und
   begleitet; Montagevertrag zwischen Kunde und Partner“ — als geschäftliche
   Annahme gekennzeichnet, konfigurierbar in `shopConfig.installation`.
3. **Versandkosten:** Beispielwerte je Versandklasse in
   `src/config/shipping.ts`; Kombinationsregel „höchste Klasse + Zusatzpakete,
   Spedition pauschal“.
4. **Admin-Auth im MVP:** Ein Passwort (`ADMIN_PASSWORD`) mit
   Middleware-Schutz; Rollenmodell ist im DB-Schema angelegt und folgt mit
   Supabase Auth (Phase 2).
5. **Demo-PLZ-Gebiete:** Prefix-basierte Beispielbereiche für Bremen, Umland,
   A1-Korridor und Hamburg — vor Livegang fachlich zu verifizieren.
6. **Konfigurator-Schwellen:** Demo-Werte in `scoringParams` bzw. Tabelle
   `configurator_rules`; als admin-pflegbare Werte vorgesehen.

## Offene Platzhalter

- `src/config/shop.ts`: [UNTERNEHMENSNAME], [DOMAIN], [ADRESSE], [E-MAIL],
  [TELEFON], [UMSATZSTEUER_ID], [HANDELSREGISTER], [GESCHÄFTSFÜHRUNG]
- Rechtstexte: `/impressum`, `/datenschutz`, `/agb`, `/widerruf` (anwaltlich
  prüfen lassen)
- Stripe-Keys, Supabase-Keys (`.env.example`)
- Logo-Datei (Platzhalter in `src/components/logo.tsx` austauschen)
- Produktbilder (gebrandete Platzhalter-Komponente ersetzen)
- Alle Demo-Daten: Produkte, Marken, Partner, PLZ-Gebiete, Gutscheine,
  Ratgeber-Artikel, FAQ (jeweils als Demo gekennzeichnet)

## Nächste Aufgaben (Phase 2)

1. Supabase-Anbindung: Store-Adapter + Katalog aus DB, Supabase Auth für
   Kundenkonto (Registrierung, Login, Passwort-Reset, Bestellübersicht).
2. Admin-CRUD: Produkte, Preise, Versandzeiten, Montagegebiete, Partner,
   Gutscheine, Konfigurator-Regeln — mit Audit-Protokollierung.
3. E-Mail-Versand anbinden (z. B. Resend/SMTP) hinter der bestehenden
   Abstraktion; Consent-Banner + Analytics-Abstraktion aktivieren.
4. Rate Limiting auf geteilten Store umstellen; CSP/Security-Header ergänzen.
5. E2E-Suite in CI ausführen (`npx playwright install` + `npm run test:e2e`).
6. Inhalte: weitere Ratgeber, lokale Landingpages mit eigenständigem Inhalt.

Details: `docs/implementation-plan.md` und `docs/go-live-checklist.md`.
