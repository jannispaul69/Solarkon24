# Consent-Management — Einwilligungen

Interne Dokumentation zum Umgang mit Einwilligungen. Quellen:
`src/config/shop.ts` (`shopConfig.consent`), `src/types/records.ts`
(`ConsentSnapshot`), `src/app/montage/actions.ts` (Erfassung),
`src/app/admin/montageanfragen/actions.ts` (harte Sperre, Protokollierung).

## Einwilligungstexte und Versionierung

Die Einwilligungstexte liegen zentral in `shopConfig.consent` und sind
versioniert. Bei JEDER Änderung am Wortlaut muss die Version angehoben
werden (Schema `JJJJ-MM-TT.n`):

| Schlüssel | Zweck | Aktuelle Version |
|-----------|-------|------------------|
| `consent.contact` | Kontaktaufnahme zur Bearbeitung der Anfrage (E-Mail/Telefon) | `2026-07-27.1` |
| `consent.partnerReferral` | Weitergabe von Kontaktdaten und Projektinformationen an einen ausgewählten Montagepartner | `2026-07-27.1` |

Beim Absenden des Formulars wird der zum Zeitpunkt der Einwilligung gültige
Text mitsamt Version als Snapshot am Datensatz gespeichert — spätere
Textänderungen verändern bestehende Einwilligungen also nicht rückwirkend.

## Gespeicherte Felder (`ConsentSnapshot`)

Jede Einwilligung wird als Objekt mit folgenden Feldern gespeichert:

| Feld | Bedeutung |
|------|-----------|
| `version` | Version des Einwilligungstextes zum Zeitpunkt der Abgabe |
| `text` | Vollständiger Wortlaut der Einwilligung |
| `granted_at` | Zeitpunkt der Abgabe (ISO-Zeitstempel) |
| `purpose` | Zweck der Verarbeitung (z. B. „Weitergabe an einen ausgewählten Montagepartner“) |
| `data_categories` | Betroffene Datenkategorien (z. B. Kontaktdaten, Adresse, Projektangaben, Fotos) |

Am Montageanfrage-Datensatz (`InstallationRequestRecord`):

- `consent_contact` — Pflicht; ohne diese Einwilligung scheitert die
  Zod-Validierung des Formulars.
- `consent_partner_referral` — optional (`null`, wenn nicht erteilt).
  Kann nachträglich eingeholt werden (Vorlage
  `montage_einwilligung_datenweitergabe`).

## Keine vorangekreuzten Checkboxen

Beide Einwilligungen werden im Formular als NICHT vorangekreuzte Checkboxen
dargestellt. Der Server wertet nur explizit gesetzte Werte (`"on"`/`"true"`)
als Zustimmung. Diese Regel gilt für alle künftigen Formulare mit
Einwilligungen (auch Newsletter, Consent-Banner usw.).

## Harte Sperre der Datenweitergabe

Die Server Action `transmitToPartner`
(`src/app/admin/montageanfragen/actions.ts`) verweigert die Übermittlung an
den Partner, wenn `consent_partner_referral` nicht vorliegt — unabhängig
davon, was im Admin-UI angezeigt oder angeklickt wird. Die Sperre sitzt
bewusst serverseitig in der Action, nicht nur im Frontend. Zusätzlich muss
zuvor ein Partner zugeordnet sein (`partner_id`).

Ist die Einwilligung nicht vorhanden, wird sie über den Status
`infos_angefragt` beim Kunden nachgeholt.

## Protokollierung

Bei der tatsächlichen Übermittlung werden dokumentiert:

- `partner_data_shared_at` — Zeitpunkt der Datenweitergabe am Datensatz,
- `shared_by` — wer die Weitergabe ausgelöst hat (derzeit statisch `admin`;
  echte Benutzeridentität folgt mit Supabase Auth),
- Eintrag in der Statushistorie (`installation_request_status_history`) mit
  Verweis auf die Einwilligungsversion
  (z. B. „Daten an … übermittelt (Einwilligung v2026-07-27.1)“),
- Eintrag im Audit-Log (`audit_logs`, Aktion
  `daten_an_partner_uebermittelt` mit Partnernamen),
- Kundeninformation per E-Mail (`montage_an_partner_uebermittelt`).

Damit ist jede Weitergabe nachvollziehbar: wann, durch wen, an wen und auf
Grundlage welcher Einwilligungsversion.

## Rechtlicher Hinweis

Diese Dokumentation und die Implementierung stellen KEINE Behauptung der
DSGVO-Konformität dar. Die beschriebenen Mechanismen (Versionierung,
Snapshots, Opt-in, Sperre, Protokollierung) sind technische Vorkehrungen.
Vor dem Livegang sind zwingend anwaltlich bzw. durch eine
Datenschutzberatung zu prüfen:

- Wortlaut und Rechtsgrundlagen der Einwilligungen,
- Datenschutzerklärung und Informationspflichten (Art. 13/14 DSGVO),
- Auftragsverarbeitungs- bzw. Übermittlungskonstellation mit den
  Montagepartnern (siehe `privacyStatus` in `docs/installation-partners.md`),
- Speicher- und Löschfristen (auch für hochgeladene Fotos),
- Umsetzung von Betroffenenrechten (Auskunft, Löschung, Widerruf).

Siehe auch `docs/go-live-checklist.md`.
