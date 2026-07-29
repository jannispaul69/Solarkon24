# Deployment auf Vercel

Projekt: **solarkon24** (Team `kontakt-4577s-projects`), verbunden mit
`github.com/jannispaul69/Solarkon24`. Jeder Push auf `main` startet ein
Deployment.

## 1. Umgebungsvariablen setzen (blockiert das Deployment)

Der bisherige Build ist mit `supabaseUrl is required` abgebrochen: In Vercel
sind noch keine Variablen hinterlegt. Ohne sie kann der Katalog beim Build
nicht geladen werden.

Vercel → Projekt **solarkon24** → Settings → Environment Variables →
für **Production, Preview und Development** anlegen:

| Name | Wert |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ovrxumnrloutsxlsbkmm.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | der `sb_publishable_…`-Schlüssel |
| `SUPABASE_SERVICE_ROLE_KEY` | der `sb_secret_…`-Schlüssel |
| `NEXT_PUBLIC_BASE_URL` | `https://shop.heat-concept.de` |

Beide Schlüssel stehen in der lokalen `.env.local` und im Supabase-Dashboard
unter Project Settings → API Keys. Der `sb_secret_…`-Schlüssel darf nur als
serverseitige Variable gesetzt werden — niemals mit `NEXT_PUBLIC_`-Präfix,
sonst landet er im Browser-Bundle.

Anschließend in Vercel unter Deployments den letzten Eintrag → **Redeploy**,
oder einen neuen Commit pushen.

## 2. Domain verbinden

Laut Vercel-API sind dem Projekt aktuell nur die beiden automatischen
Adressen zugeordnet:

- `solarkon24-kontakt-4577s-projects.vercel.app`
- `solarkon24-git-main-kontakt-4577s-projects.vercel.app`

`shop.heat-concept.de` ist dort **noch nicht hinterlegt**. Hinzufügen unter
Settings → Domains. Vercel nennt dann den nötigen DNS-Eintrag — für eine
Subdomain üblicherweise ein `CNAME` auf `cname.vercel-dns.com`, der beim
Anbieter von `heat-concept.de` eingetragen wird.

## 3. Supabase auf die Produktionsdomain einstellen

Wichtig, sonst zeigen Bestätigungs- und Passwort-Reset-Links weiterhin auf
`localhost`. Supabase-Dashboard → Authentication → URL Configuration:

- **Site URL:** `https://shop.heat-concept.de`
- **Redirect URLs** zusätzlich eintragen:
  - `https://shop.heat-concept.de/auth/confirm`
  - `https://shop.heat-concept.de/konto/passwort`
  - `http://localhost:3000/**` (für die weitere Entwicklung)

## 4. Nach dem ersten erfolgreichen Deployment prüfen

- Startseite, Shop und eine Produktseite laden (Katalog kommt aus Supabase)
- `/admin` leitet auf die Anmeldung um
- Anmeldung im Adminbereich funktioniert
- Eine Testregistrierung im Kundenkonto: Kommt die Bestätigungsmail an und
  führt der Link auf die Produktionsdomain?
- `/sitemap.xml` und `/robots.txt` zeigen die richtige Domain

## Hinweise zum Betrieb

- **Stripe fehlt noch.** Ohne `STRIPE_SECRET_KEY` bricht der Checkout in der
  Produktion bewusst mit einer Fehlermeldung ab, statt Bestellungen
  stillschweigend als bezahlt zu markieren. Vor dem Verkaufsstart die drei
  Stripe-Variablen ergänzen und den Webhook auf
  `https://shop.heat-concept.de/api/stripe/webhook` einrichten.
- **Rate Limiting** liegt im Arbeitsspeicher und gilt daher pro Instanz. Auf
  Vercel mit mehreren Instanzen ist der Schutz entsprechend schwächer; vor
  echtem Traffic auf einen geteilten Speicher umstellen.
- **Der Dateispeicher `.data/` funktioniert auf Vercel nicht** (kein
  beschreibbares Dateisystem). Deshalb muss `SUPABASE_SERVICE_ROLE_KEY`
  gesetzt sein — sonst schlagen Bestellungen und Montageanfragen fehl.
