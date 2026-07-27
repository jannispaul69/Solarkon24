# Montagepartner — Datenmodell und Verwaltung

Interne Dokumentation zum Partnerdatenmodell. Quelle:
`src/data/partners.ts` (Datenmodell und Demo-Daten),
`src/data/service-areas.ts` (Zuordnung über Montagegebiete).

Wichtig: Die hinterlegten Partner sind DEMO-DATEN (frei erfundene
Beispielfirmen). Vor dem Livegang müssen echte Partner mit echten
Vertrags- und Datenschutzunterlagen gepflegt werden
(siehe `docs/go-live-checklist.md`).

## Partnerdatenmodell (`InstallationPartner`)

| Feld | Typ | Bedeutung |
|------|-----|-----------|
| `id` | `string` | Eindeutige interne ID (z. B. `partner-elektronord`). Referenziert von `service_areas.partnerId` und `installation_requests.partner_id`. |
| `companyName` | `string` | Firmenname des Partners. |
| `contactPerson` | `string` | Ansprechpartner beim Partner. |
| `email` | `string` | Kontakt-E-Mail des Partners. |
| `phone` | `string` | Telefonnummer des Partners. |
| `address` | `string` | Anschrift des Partners. |
| `website` | `string \| null` | Website des Partners, sofern vorhanden. |
| `partnerNumber` | `string` | Interne Partnernummer (Schema `SK-P-XXXX`). |
| `active` | `boolean` | Nur aktive Partner können Anfragen zugeordnet werden — `assignPartner` lehnt inaktive Partner ab. |
| `services` | `InstallationServiceType[]` | Angebotene Montagearten (siehe unten). |
| `maxDistanceKm` | `number` | Maximaler Einsatzradius in Kilometern. |
| `capacityNote` | `string` | Freitext-Kapazitätsnotiz, gepflegt vom Montage-Koordinator (z. B. Montagen pro Woche). INTERN. |
| `avgResponseTimeDays` | `number` | Durchschnittliche Reaktionszeit in Tagen (Planungsgröße). INTERN. |
| `internalQualityRating` | `number` | Interne Qualitätsbewertung. NIEMALS öffentlich anzeigen — weder auf der Website noch in Kunden-E-Mails. |
| `contractStatus` | `"aktiv" \| "in_pruefung" \| "beendet"` | Status des Rahmen-/Partnervertrags mit Solarkon. |
| `privacyStatus` | `"av_vertrag_liegt_vor" \| "in_klaerung"` | Datenschutzstatus: Liegt ein Auftragsverarbeitungs- bzw. Datenschutzvertrag vor? Vor einer Datenweitergabe sollte `av_vertrag_liegt_vor` gegeben sein (derzeit organisatorische Regel, nicht technisch erzwungen). |
| `internalNotes` | `string` | Interne Notizen. INTERN. |
| `isDemo` | `true` | Kennzeichnung als Demo-Datensatz (siehe unten). |

## Montagearten (`InstallationServiceType`)

- `balkongelaender` — Montage am Balkongeländer
- `fassade` — Fassadenmontage
- `flachdach` — Flachdachmontage
- `schraegdach` — Schrägdachmontage
- `garage` — Montage auf Garagendach
- `terrasse` — Terrassenmontage
- `speicherintegration` — Integration von Speichern
- `elektrische_pruefung` — elektrische Prüfung / Anschlussprüfung
- `sondermontage` — Sonderlösungen nach Absprache

Bei der Partnersuche (Schritt 4 des Prozesses, siehe
`docs/installation-process.md`) wird die gewünschte Montageart der Anfrage
(`placement`) mit den `services` des Partners abgeglichen.

## Interne Felder — nicht öffentlich

Die Felder `capacityNote`, `avgResponseTimeDays`, `internalQualityRating`
und `internalNotes` sind ausschließlich für den Adminbereich bestimmt.
Sie dürfen nicht in öffentliche Seiten, API-Antworten oder Kunden-E-Mails
gelangen. Kunden gegenüber wird ein Partner erst nach Zuordnung und mit
Einwilligung namentlich genannt (E-Mail `montage_an_partner_uebermittelt`).

## Vertrags- und Datenschutzstatus

- `contractStatus` steuert die geschäftliche Zusammenarbeit: Nur Partner mit
  Status `aktiv` (und Flag `active: true`) sollten Anfragen erhalten.
- `privacyStatus` dokumentiert, ob die datenschutzrechtliche Grundlage für
  die Weitergabe von Kundendaten geklärt ist. Partner mit `in_klaerung`
  dürfen keine Kundendaten erhalten, bis die Klärung abgeschlossen ist.
  Hinweis: Diese Regel ist derzeit NICHT technisch erzwungen —
  `transmitToPartner` prüft nur die Kundeneinwilligung. Vor dem Livegang
  entscheiden, ob eine zusätzliche technische Sperre ergänzt wird.

## Zuordnung über Montagegebiete

Die Verbindung Kunde → Partner läuft über die Montagegebiete
(`src/data/service-areas.ts`, Modell `ServiceArea`):

- Jedes Gebiet ist ein PLZ-Präfix (`plzPrefix`); bei der PLZ-Prüfung gewinnt
  der längste passende aktive Präfix.
- Jedes Gebiet kann einen Standardpartner referenzieren
  (`partnerId` → `InstallationPartner.id`) sowie
  `maxTravelDistanceKm` und einen möglichen Aufschlag (`possibleSurcharge`).
- Die Verfügbarkeit des Gebietes (`verfuegbar`, `pruefung_erforderlich`,
  `nicht_verfuegbar`) bestimmt den automatischen Anfangsstatus der Anfrage.
- Die tatsächliche Zuordnung eines Partners zur Anfrage erfolgt manuell im
  Adminbereich (`assignPartner`); der Standardpartner des Gebietes ist ein
  Vorschlag, keine Automatik.

## Demo-Partner-Kennzeichnung

Alle aktuellen Partner tragen `isDemo: true` und sind zusätzlich in
`companyName`, `email` (`@example.invalid`), `phone` und `address` als Demo
gekennzeichnet. Demo-Datensätze:

- dürfen nicht in Produktionsdaten übernommen werden,
- werden vor dem Livegang durch echte Partner ersetzt,
- ermöglichen es, Demo-Bestände in Auswertungen und Migrationsläufen sauber
  zu filtern (analog `is_demo` bei Anfragen, Bestellungen und Leads).
