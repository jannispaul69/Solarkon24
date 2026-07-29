# Sicherheits-Checkliste

Stand: 2026-07-27. Status je Punkt: **[x] erledigt** / **[ ] offen**.
Diese Liste wird bei jeder sicherheitsrelevanten Änderung gepflegt.

## Umgesetzt

- [x] **Serverseitige Validierung mit Zod** — alle öffentlichen Formulare
  validieren serverseitig (z. B. `installationRequestSchema` in
  `src/lib/installation/schema.ts`); Client-Validierung ist nur Komfort.
- [x] **Serverseitige Preise** — Preise, Versandkosten und Rabatte werden
  ausschließlich serverseitig berechnet; Client-Eingaben (z. B. aus dem
  Warenkorb) werden nie als Preisquelle verwendet.
- [x] **Admin-Middleware** — `src/middleware.ts` schützt alle
  `/admin`-Routen außer `/admin/login`; ungültige Sessions werden zur
  Login-Seite umgeleitet.
- [x] **HttpOnly-Cookie für Admin-Session** — Session-Token (`sk_admin`)
  als HttpOnly-Cookie; Token ist ein SHA-256-Derivat aus `ADMIN_PASSWORD`
  (`src/lib/admin/auth.ts`), Edge-kompatibel über Web Crypto.
- [x] **Rate Limiting öffentlicher Formulare** — Sliding-Window-Limiter
  (`src/lib/rate-limit.ts`), z. B. 5 Montageanfragen pro 5 Minuten je IP.
  ACHTUNG: in-memory, gilt nur je Server-Instanz — vor Produktion durch
  einen shared Store (Upstash/Redis oder Postgres-Zähler) ersetzen; die
  Aufrufstellen bleiben unverändert.
- [x] **Honeypot-Feld** — verstecktes Feld `website` in öffentlichen
  Formularen; ausgefüllte Honeypots werden still verworfen (Antwort sieht
  wie Erfolg aus).
- [x] **Upload-Prüfung** — Foto-Uploads werden serverseitig auf Typ
  (JPG/PNG/WebP/HEIC) und Größe (max. 8 MB) geprüft; Dateinamen werden
  bereinigt; Ablage unter `.data/uploads/<requestId>` (nur Dev).
- [x] **Keine Secrets im Client** — Stripe-Secret-Key, Webhook-Secret und
  `ADMIN_PASSWORD` werden nur serverseitig gelesen; im Client landen
  ausschließlich `NEXT_PUBLIC_*`-Werte.
- [x] **.env-Handling** — `.env*` ist nicht eingecheckt; Konfiguration über
  Umgebungsvariablen (`ADMIN_PASSWORD`, Stripe-Keys,
  `NEXT_PUBLIC_BASE_URL`). Beispielwerte gehören in eine `.env.example`
  ohne echte Secrets.
- [x] **Stripe-Webhook: Signaturprüfung + Idempotenz** —
  `src/app/api/stripe/webhook/route.ts` verifiziert die Signatur über
  `stripe.webhooks.constructEvent`; verarbeitete Event-IDs werden in
  `payment_events` persistiert und Duplikate übersprungen. Checkout nutzt
  zusätzlich einen Idempotency-Key je Bestellung
  (`src/lib/payment/index.ts`).
- [x] **Datenschutz-Sperre Montagevermittlung** — keine Datenweitergabe an
  Partner ohne dokumentierte Einwilligung (serverseitig erzwungen in
  `transmitToPartner`, siehe `docs/consent-management.md`).

## Offen

- [ ] **CSP-Header** — Content-Security-Policy (und weitere Security-Header
  wie `X-Content-Type-Options`, `Referrer-Policy`,
  `Strict-Transport-Security`) in `next.config.ts` bzw. am Reverse Proxy
  konfigurieren.
- [ ] **Supabase RLS aktivieren** — beim Umstieg vom File-Store auf
  Supabase (Phase 4) Row Level Security für alle Tabellen aktivieren und
  Policies testen; ohne RLS keine Produktivdaten.
- [ ] **Echte Rollen** — das MVP-Modell (ein Admin-Passwort) durch Supabase
  Auth mit Rollen ersetzen (Administrator, Shop-Manager, Kundenservice,
  Montage-Koordinator, Redakteur); `shared_by`/`actor` dann mit echter
  Benutzeridentität füllen.
- [ ] **Login-Brute-Force-Schutz über persistenten Store** — Fehlversuche
  am Admin-Login persistent begrenzen (der in-memory-Limiter reicht nicht:
  Neustart oder mehrere Instanzen setzen ihn zurück); zusätzlich
  Timing-sicheren Token-Vergleich erwägen.
- [ ] **Rate Limiting produktionsfest machen** — in-memory-Limiter durch
  shared Store ersetzen (siehe oben, gleicher Punkt wie beim Login).
- [ ] **npm audit** — aktuelle Findings betreffen `brace-expansion`
  ausschließlich in der dev-ESLint-Toolchain (kein Produktions-Runtime-Code
  betroffen). Bei Toolchain-Updates erneut prüfen; vor dem Livegang
  `npm audit --omit=dev` sauber halten.
- [ ] **Upload-Ablage produktionsfest machen** — `.data/uploads` ist nur
  für die Entwicklung; in Produktion Objekt-Storage (z. B. Supabase
  Storage) mit Zugriffskontrolle verwenden, Uploads nie öffentlich
  ausliefern.
- [ ] **Dateityp serverseitig verifizieren** — die Upload-Prüfung in
  `src/app/montage/actions.ts` vertraut auf den vom Browser gemeldeten
  `file.type`, der fälschbar ist. Mit dem Umstieg auf Objekt-Storage eine
  Magic-Byte-/Content-Prüfung ergänzen (Auswirkung heute gering, da die
  Dateien nicht ausgeliefert und Dateinamen bereinigt werden).
- [ ] **Webhook-Idempotenz atomar machen** — die Prüfung in
  `src/app/api/stripe/webhook/route.ts` ist ein read-then-insert auf dem
  nicht-transaktionalen File-Store; bei gleichzeitiger Doppelzustellung
  könnten beide Aufrufe den Guard passieren. Mit Supabase über einen
  `INSERT`-Konflikt auf dem Primärschlüssel von `payment_events` lösen
  (die Tabelle ist dafür bereits angelegt).

## Nachtrag (29.07.2026, nach dem Livegang)

- **Rate Limiting läuft jetzt über die Datenbank** (`public.check_rate_limit`,
  Migration `0008_shared_rate_limit`). Der frühere Speicher-Zähler galt pro
  Instanz und war auf Vercel damit weitgehend wirkungslos. Fällt die Datenbank
  aus, wird der Zugriff bewusst zugelassen — eine Störung der Zählung darf den
  Shop nicht blockieren. Abgelaufene Einträge räumt
  `public.prune_rate_limits()` auf; ein regelmäßiger Aufruf ist sinnvoll,
  zwingend ist er nicht.
- **Kein stiller Dateispeicher in der Produktion:** Fehlt
  `SUPABASE_SERVICE_ROLE_KEY`, bricht die Anwendung mit klarer Meldung ab,
  statt auf ein Dateisystem auszuweichen, das es auf Vercel nicht gibt.
- **Security-Header sind live geprüft** (CSP, HSTS, X-Content-Type-Options,
  Referrer-Policy, X-Frame-Options) — siehe docs/deployment-vercel.md.
- **Offen:** Die CSP erlaubt weiterhin `'unsafe-inline'` für Skripte. Eine
  nonce-basierte Policy ist der nächste Ausbauschritt.
