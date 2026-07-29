# Nächste Schritte (Stand: 29.07.2026)

## Zugangsdaten für Ihren Test

**Adminbereich:** http://localhost:3000/admin
E-Mail `admin@heatconcept-solutions.de`, Passwort `Solarkon24-Admin!`
Rolle: Administrator (sieht alle Bereiche).

> Bitte ändern Sie dieses Passwort unter „Kundenkonto → Passwort", sobald Sie
> sich das erste Mal angesehen haben. Es stammt aus der Einrichtung.

**Kundenkonto:** http://localhost:3000/konto/registrieren — hier können Sie
sich als normaler Kunde registrieren. Ohne Rolle sieht dieses Konto den
Adminbereich nicht.

Weitere Mitarbeitende anlegen: Person registriert sich zunächst normal über
das Kundenkonto; anschließend weisen Sie die Rolle in Supabase zu
(Tabelle `user_roles`, verfügbare Rollen in `roles`).

## Was Sie noch erledigen müssen

**Zuerst:** Die Veröffentlichung auf Vercel hängt an vier Umgebungsvariablen
— Schritt für Schritt in [deployment-vercel.md](deployment-vercel.md).

| Punkt | Aufwand | Wofür |
| --- | --- | --- |
| **Vercel-Umgebungsvariablen** | 5 Min | Ohne sie bricht jeder Build ab |
| **Domain shop.heat-concept.de** verbinden | 10 Min | Ist im Vercel-Projekt noch nicht hinterlegt |
| **Supabase Auth-URLs** auf die Domain stellen | 5 Min | Sonst zeigen Bestätigungs-Links auf localhost |
| **Stripe-Testschlüssel** (3 Werte in `.env.local`) | 10 Min | Echter Checkout statt Demo-Modus, Webhook-Test |
| **Registergericht** zu HRB 213597 | 2 Min | Pflichtangabe im Impressum |
| **Umsatzsteuer-ID** (`DE…`) | 2 Min | Pflichtangabe im Impressum |
| **Logo-Datei** nach `public/images/` | 2 Min | Ersetzt das typografische Platzhalterlogo |
| **Anwaltliche Prüfung** der vier Rechtstexte | extern | Livegang |
| **Produktpreise freigeben** | intern | Nur Sie kennen die Einkaufspreise |
| **Demo-Montagegebiete und Partner ersetzen** | intern | PLZ-Bereiche und die zwei Partnerfirmen sind Beispieldaten |

Die persönliche Steuer-Identifikationsnummer (41 201 064 10) wird bewusst
nirgends veröffentlicht — sie gehört nicht ins Impressum.

## Was inzwischen erledigt ist

- **Marke:** Shop heißt Solarkon24, betrieben von der HeatConcept Solutions
  GmbH. Farbwelt nach dem HeatConcept-Logo (Rot `#be1622`, Anthrazit).
- **Kundenkonto:** Registrierung, Anmeldung, Passwort-Reset per E-Mail-Link,
  Profil- und Adressverwaltung, Bestellübersicht — über Supabase Auth mit
  HttpOnly-Cookie-Sessions.
- **Adminbereich:** Das geteilte Passwort ist ersetzt. Anmeldung erfolgt
  persönlich, die Navigation zeigt nur Bereiche, für die die Rolle reicht;
  zusätzlich prüft jede Seite die Berechtigung serverseitig.
- **Katalog in der Datenbank:** 20 Produkte, 9 Varianten, 4 Komplettsets samt
  Bildern, technischen Daten und Kompatibilitäten. Der Shop lädt aus Supabase.
- **Produktpflege im Backend:** Preis, Vergleichspreis, Bestand, Lieferstatus,
  Versandzeit, Versandklasse und Sichtbarkeit sind bearbeitbar. Jede Änderung
  wird im Audit-Log protokolliert und ist sofort im Shop sichtbar
  (nachgewiesen: 299,00 € → 279,00 € → zurück).
- **Datenhaltung:** Bestellungen, Montageanfragen, Einwilligungen,
  Statusverläufe, E-Mail-Postausgang und Audit-Log liegen in Supabase.
- **Sicherheit:** CSP und weitere Security-Header, Row Level Security aktiv.
  Nachgewiesen: Mitarbeitende dürfen Preise ändern, anonyme Zugriffe nicht.
- **Tests:** 78 Unit-Tests und 12 End-to-End-Tests laufen grün.

## Technisch noch offen

1. Beschreibungstexte, Bilder und Varianten im Backend bearbeitbar machen —
   aktuell laufen sie über den Import (`npx tsx scripts/import-catalog.ts`).
   Preise, Bestände, Versandzeiten, Montagegebiete und Partner sind bereits
   im Backend pflegbar.
3. E-Mail-Versand anbinden (z. B. Resend) — die Abstraktion steht, es fehlt
   nur der Transport. Bis dahin landen Nachrichten im Postausgang.
4. Gastbestellungen dem Kundenkonto zuordnen (aktuell erscheinen nur
   Bestellungen, die im angemeldeten Zustand entstanden sind).
5. Rate Limiting auf einen geteilten Speicher umstellen (aktuell pro Instanz).
6. Restliche Symbolbilder gegen echte Produktfotos tauschen.
