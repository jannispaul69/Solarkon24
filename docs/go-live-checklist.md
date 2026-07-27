# Go-Live-Checkliste

Alle Punkte müssen vor dem produktiven Start abgearbeitet sein.
Verantwortlichkeiten und Termine bei der Abarbeitung ergänzen.

## Stammdaten und Rechtstexte

- [ ] **Alle Platzhalter in `src/config/shop.ts` ersetzen** —
  `[UNTERNEHMENSNAME]`, `[DOMAIN]`, `[ADRESSE]`, `[E-MAIL]`, `[TELEFON]`,
  `[UMSATZSTEUER_ID]`, `[HANDELSREGISTER]`, `[GESCHÄFTSFÜHRUNG]`.
  Danach das gesamte Projekt nach `[` in Klammern gesetzten Platzhaltern
  durchsuchen (E-Mail-Signaturen, Impressum, Rechtstexte ziehen aus
  `shopConfig.company`).
- [ ] **`NEXT_PUBLIC_BASE_URL` auf die Produktionsdomain setzen**
  (Canonical-URLs, Sitemap, strukturierte Daten).
- [ ] **Rechtstexte anwaltlich prüfen lassen** — Impressum, Datenschutz,
  AGB, Widerruf, Einwilligungstexte (`shopConfig.consent`, Versionen bei
  Änderungen anheben — siehe `docs/consent-management.md`).
- [ ] **Vertragsmodell der Montagevermittlung rechtlich klären** —
  `shopConfig.installation.contractModel` (derzeit Annahme
  `vermittlung_mit_begleitung`): Wer wird Vertragspartner der Montage,
  welche Pflichten übernimmt Solarkon, wie ist die Haftung geregelt?
  Ergebnis in den Rechtstexten und auf `/montage` abbilden.

## Demo-Daten ersetzen

- [ ] **Demo-Produkte und Demo-Marken** durch das echte Sortiment ersetzen
  (Preise, USt-Sätze, Bilder, Datenblätter).
- [ ] **Demo-PLZ-Gebiete verifizieren** — `src/data/service-areas.ts` ist
  Beispieldaten; Montagegebiete fachlich prüfen (Präfixe, Verfügbarkeit,
  Anfahrtspauschalen) und künftig über den Adminbereich pflegen.
- [ ] **Demo-Partner ersetzen** — `src/data/partners.ts` enthält erfundene
  Firmen (`isDemo: true`); echte Partner mit Vertragsstatus und
  AV-/Datenschutzstatus anlegen (siehe `docs/installation-partners.md`).
- [ ] **Demo-Gutscheine deaktivieren/ersetzen** — echte Gutscheincodes und
  Konditionen anlegen.
- [ ] **Demo-Datensätze bereinigen** — Bestellungen, Leads und
  Montageanfragen mit `is_demo: true` nicht in die Produktion übernehmen.

## Zahlungen und Backend

- [ ] **Echte Stripe-Live-Keys hinterlegen** (Secret Key nur serverseitig)
  und den Demo-Zahlungsweg deaktivieren.
- [ ] **Stripe-Webhook produktiv einrichten** — Live-Endpoint registrieren,
  `STRIPE_WEBHOOK_SECRET` setzen, Signaturprüfung und Idempotenz mit einem
  Testevent verifizieren.
- [ ] **Supabase produktiv anbinden** — Migrationen einspielen, File-Store
  ablösen, **RLS für alle Tabellen aktivieren und Policies testen**
  (siehe `docs/security-checklist.md`).
- [ ] **E-Mail-Versand anbinden** — echten Mail-Provider an
  `src/lib/email` anschließen (bisher nur Outbox-Logging), Absenderdomain
  mit SPF/DKIM/DMARC, alle Vorlagen mit echten Firmendaten testen.

## Shop-Konfiguration

- [ ] **Versandkosten prüfen** — `src/lib/shipping.ts` gegen die realen
  Konditionen (Speditions-/Paketversand, Freigrenzen) abgleichen.
- [ ] **USt-Sätze prüfen** — `defaultVatRate` und produktspezifische Sätze
  (z. B. 0 %-Regelung für PV) steuerlich klären.
- [ ] **Admin-Zugang härten** — starkes `ADMIN_PASSWORD` bzw. Umstieg auf
  Supabase Auth mit Rollen; offene Punkte aus
  `docs/security-checklist.md` abarbeiten.

## Tracking, Qualität, Betrieb

- [ ] **Analytics und Consent-Banner** — falls Tracking eingesetzt wird:
  datenschutzkonforme Einbindung mit echtem Opt-in (keine vorangekreuzten
  Checkboxen), Aufnahme in die Datenschutzerklärung.
- [ ] **Lighthouse- und A11y-Prüfung** — Performance, Accessibility, SEO
  und Best Practices auf den Kernseiten (Start, Produktliste, Produkt,
  Checkout, Konfigurator, Montage) prüfen und Findings beheben.
- [ ] **Backups einrichten** — automatische Datenbank-Backups (Supabase)
  inkl. Wiederherstellungstest; Upload-Storage in die Sicherung einbeziehen.
- [ ] **Monitoring/Fehlerlogging** — Serverfehler und Webhook-Fehler
  sichtbar machen (z. B. Logdrain oder Error-Tracking).
- [ ] **Finaler Smoke-Test** — kompletter Kauf mit Live-Zahlung (kleiner
  Betrag), Montageanfrage inkl. E-Mails, Admin-Workflow bis
  `an_partner_uebermittelt` durchspielen.
