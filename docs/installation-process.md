# Montagevermittlungsprozess

Interne Prozessdokumentation für die Vermittlung von Montagepartnern.
Technische Grundlage: `src/app/montage/actions.ts` (öffentliche Anfrage),
`src/app/admin/montageanfragen/actions.ts` (Admin-Workflow),
`src/types/records.ts` (Status und Datenmodell),
`src/lib/installation/service-area.ts` (PLZ-Prüfung),
`src/lib/email/templates.ts` (E-Mail-Vorlagen).

Solarkon vermittelt einen ausgewählten Montagepartner und begleitet auf Wunsch
die Kommunikation (Vertragsmodell: `shopConfig.installation.contractModel`,
derzeit `vermittlung_mit_begleitung` — vor Livegang rechtlich prüfen, siehe
`docs/go-live-checklist.md`). Der Montagevertrag kommt grundsätzlich zwischen
Kunde und Montagepartner zustande.

## Der Prozess in 11 Schritten

Die Website zeigt Kunden eine verkürzte Darstellung (`src/app/montage/page.tsx`).
Intern gliedert sich der Prozess in 11 Schritte:

| # | Schritt | Typische Statuswerte |
|---|---------|----------------------|
| 1 | Anfrage über das Formular auf `/montage` (inkl. optionaler Fotos) | `neu` |
| 2 | Automatische PLZ-Prüfung gegen die Montagegebiete | `automatisch_vorgeprueft`, `manuelle_pruefung`, `gebiet_nicht_verfuegbar` |
| 3 | Manuelle Prüfung, ggf. Nachforderung von Informationen oder Fotos | `infos_angefragt`, `infos_vollstaendig` |
| 4 | Suche nach einem passenden Montagepartner (Region, Montageart, Kapazität) | `partner_suche` |
| 5 | Auswahl und Zuordnung eines Montagepartners | `partner_ausgewaehlt` |
| 6 | Prüfung bzw. Einholung der Einwilligung zur Datenweitergabe, Freigabe | `datenweitergabe_freigegeben` |
| 7 | Übermittlung der Anfrage an den Montagepartner (nur mit Einwilligung) | `an_partner_uebermittelt` |
| 8 | Der Montagepartner prüft die technische Umsetzbarkeit und bereitet ein Angebot vor | `partner_prueft`, `angebot_in_vorbereitung`, `angebot_erstellt` |
| 9 | Der Kunde prüft das Angebot | `kunde_prueft_angebot` |
| 10 | Terminabstimmung und Durchführung der Montage | `terminabstimmung`, `termin_vereinbart`, `montage_durchgefuehrt` |
| 11 | Abschluss des Prozesses | `abgeschlossen` |

Sonderausgänge außerhalb des Regelablaufs: `storniert_kunde`,
`abgelehnt_partner`, `nicht_umsetzbar`, `keine_rueckmeldung`,
`gebiet_nicht_verfuegbar` (siehe unten).

## Alle 22 Statuswerte

Quelle: `installationStatusLabels` in `src/types/records.ts`. Jede
Statusänderung wird in `installation_request_status_history` protokolliert
(mit `from_status`, `to_status`, `note`, `actor`) und zusätzlich im Audit-Log
(`audit_logs`) erfasst.

| Status | Label | Bedeutung |
|--------|-------|-----------|
| `neu` | Neu | Anfrage ist über das Website-Formular eingegangen; noch keine Prüfung. Wird sofort durch die automatische PLZ-Prüfung abgelöst (bleibt aber als erster Eintrag in der Statushistorie sichtbar). |
| `automatisch_vorgeprueft` | Automatisch vorgeprüft | PLZ liegt in einem aktiven Montagegebiet mit Verfügbarkeit `verfuegbar`. Anfrage kann direkt in die Partnersuche gehen. |
| `manuelle_pruefung` | Manuelle Prüfung erforderlich | PLZ liegt in einem Randgebiet (`pruefung_erforderlich`). Der Montage-Koordinator entscheidet im Einzelfall. |
| `infos_angefragt` | Weitere Informationen angefragt | Dem Kunden fehlende Angaben oder Fotos wurden per E-Mail nachgefordert. |
| `infos_vollstaendig` | Informationen vollständig | Alle für die Vermittlung nötigen Angaben liegen vor. |
| `gebiet_nicht_verfuegbar` | Montagegebiet nicht verfügbar | Die PLZ liegt außerhalb aller aktiven Montagegebiete (oder in einem Gebiet mit `nicht_verfuegbar`). Sonderfall, siehe unten. |
| `partner_suche` | Montagepartner wird gesucht | Aktive Suche nach einem Partner mit passender Region, Montageart und Kapazität. |
| `partner_ausgewaehlt` | Montagepartner ausgewählt | Ein Partner wurde der Anfrage zugeordnet (`assignPartner`); der Kunde wurde informiert. Es wurden noch KEINE Daten weitergegeben. |
| `datenweitergabe_freigegeben` | Datenweitergabe freigegeben | Die Einwilligung zur Datenweitergabe liegt vor und die Übermittlung ist intern freigegeben. |
| `an_partner_uebermittelt` | An Montagepartner übermittelt | Kontaktdaten und Projektinformationen wurden an den Partner übermittelt (`transmitToPartner`); `partner_data_shared_at` und `shared_by` sind gesetzt. |
| `partner_prueft` | Montagepartner prüft Anfrage | Der Partner prüft die technische Umsetzbarkeit. |
| `angebot_in_vorbereitung` | Angebot in Vorbereitung | Der Partner erstellt gerade ein Angebot. |
| `angebot_erstellt` | Angebot erstellt | Das Angebot des Partners liegt vor; der Kunde wurde benachrichtigt. |
| `kunde_prueft_angebot` | Kunde prüft Angebot | Rückmeldung des Kunden zum Angebot steht aus. |
| `terminabstimmung` | Terminabstimmung | Kunde und Partner stimmen einen Montagetermin ab. |
| `termin_vereinbart` | Termin vereinbart | Ein konkreter Montagetermin steht fest; der Kunde wurde benachrichtigt. |
| `montage_durchgefuehrt` | Montage durchgeführt | Die Montage wurde vom Partner durchgeführt; Abschluss steht noch aus. |
| `abgeschlossen` | Abgeschlossen | Prozess vollständig beendet; Abschluss-E-Mail wurde versendet. |
| `storniert_kunde` | Vom Kunden storniert | Der Kunde hat die Anfrage zurückgezogen (Storno). |
| `abgelehnt_partner` | Vom Montagepartner abgelehnt | Der Partner hat die Anfrage abgelehnt (z. B. Kapazität, Entfernung, Montageart). Zurück zu Schritt 4 (`partner_suche`) oder Ausgang `nicht_umsetzbar`. |
| `nicht_umsetzbar` | Nicht umsetzbar | Die Vermittlung ist gescheitert (technisch nicht machbar oder kein Partner verfügbar); der Kunde wurde per E-Mail informiert. |
| `keine_rueckmeldung` | Keine Rückmeldung | Der Kunde reagiert trotz Erinnerung nicht; Anfrage wird passiv geschlossen. |

## Automatische Status nach der PLZ-Prüfung

Beim Absenden des Formulars (`createInstallationRequest`) läuft
`checkInstallationPlz` (`src/lib/installation/service-area.ts`) über die
Montagegebiete aus `src/data/service-areas.ts`. Der längste passende, aktive
PLZ-Präfix gewinnt. Daraus ergibt sich der Anfangsstatus:

| Ergebnis PLZ-Prüfung | Anfangsstatus |
|----------------------|---------------|
| `verfuegbar` | `automatisch_vorgeprueft` |
| `pruefung_erforderlich` | `manuelle_pruefung` |
| `nicht_verfuegbar` (kein Treffer oder Gebiet nicht verfügbar) | `gebiet_nicht_verfuegbar` |

In die Statushistorie werden dabei zwei Einträge geschrieben
(`neu` → Anfangsstatus), jeweils mit `actor: "system"`. Zusätzlich werden
`plz_check_status` und `service_area_id` am Datensatz gespeichert. Der
öffentliche PLZ-Schnellcheck (`checkPlzAction`) gibt nur kundensichere Felder
zurück (Status, Meldungstext, Region) — keine internen Notizen.

## Sonderfälle

- **Region nicht abgedeckt:** Anfangsstatus `gebiet_nicht_verfuegbar`. Der
  Kunde erhält die nicht-bindende Meldung, dass der Produktversand weiterhin
  möglich ist. Der Koordinator kann trotzdem eine individuelle Lösung prüfen;
  andernfalls wird beim Setzen dieses Status (oder `nicht_umsetzbar`) die
  E-Mail `montage_nicht_vermittelbar` versendet.
- **Kein Partner verfügbar:** Anfrage bleibt in `partner_suche`. Findet sich
  dauerhaft kein Partner, endet der Prozess in `nicht_umsetzbar` (mit
  Kundeninformation).
- **Kunde reagiert nicht:** Erinnerung per `montage_erinnerung` (Vorlage
  vorhanden, Versand derzeit manuell). Bleibt die Rückmeldung aus, wird die
  Anfrage auf `keine_rueckmeldung` gesetzt.
- **Partner lehnt ab:** Status `abgelehnt_partner`; danach neue Partnersuche
  (`partner_suche`) oder Ausgang `nicht_umsetzbar`.
- **Storno durch den Kunden:** Status `storniert_kunde`; keine automatische
  E-Mail.
- **Fehlende Einwilligung zur Datenweitergabe:** `transmitToPartner` bricht
  hart ab, wenn `consent_partner_referral` fehlt (siehe
  `docs/consent-management.md`). Die Einwilligung muss zuerst nachgeholt
  werden (Status `infos_angefragt`, Vorlage
  `montage_einwilligung_datenweitergabe`).

## E-Mail-Trigger

In der Entwicklung werden keine echten Mails versendet — alles landet im
`email_outbox`-Store (`src/lib/email`). Automatische Trigger:

| Auslöser | Vorlage |
|----------|---------|
| Formular abgesendet (`createInstallationRequest`) | `montage_bestaetigung` |
| Statuswechsel auf `infos_angefragt` | `montage_infos_angefragt` (Notiz wird als Detail eingefügt) |
| Partner zugeordnet (`assignPartner`) | `montage_partner_gefunden` |
| Übermittlung an den Partner (`transmitToPartner`) | `montage_an_partner_uebermittelt` |
| Statuswechsel auf `angebot_erstellt` | `montage_angebot_liegt_vor` |
| Statuswechsel auf `termin_vereinbart` | `montage_termin_vereinbart` (Notiz wird als Detail eingefügt) |
| Statuswechsel auf `nicht_umsetzbar` oder `gebiet_nicht_verfuegbar` | `montage_nicht_vermittelbar` |
| Statuswechsel auf `abgeschlossen` | `montage_abgeschlossen` |

Vorlagen ohne automatischen Trigger (manueller Versand bzw. spätere
Automatisierung): `montage_einwilligung_datenweitergabe`,
`montage_partner_benoetigt_angaben`, `montage_erinnerung`.
