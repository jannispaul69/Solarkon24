# Zahlungsablauf

Alle Preise werden **ausschließlich serverseitig** berechnet. Der Client kennt
nur Produkt-/Varianten-IDs und Mengen. Ohne Stripe-Keys läuft der komplette
Ablauf im Demo-Modus — lokal testbar ohne Zugangsdaten.

## Beteiligte Module

| Schritt | Datei |
| --- | --- |
| Warenkorb (Client-State, localStorage `solarkon.cart.v1`) | `src/components/cart/cart-provider.tsx` |
| Warenkorb-Seite / Checkout-Start | `src/app/warenkorb/cart-view.tsx` |
| Server Actions | `src/app/warenkorb/actions.ts` |
| Serverseitige Preisberechnung | `src/lib/cart/pricing.ts` (+ `src/lib/shipping.ts`, `src/lib/cart/coupons.ts`) |
| Payment-Abstraktion (Stripe/Demo) | `src/lib/payment/index.ts` |
| Webhook | `src/app/api/stripe/webhook/route.ts` |
| Erfolg / Abbruch | `src/app/kasse/erfolg/page.tsx`, `src/app/kasse/abbruch/page.tsx` |

## Ablauf im Detail

### 1. Warenkorb (Client)

Der `CartProvider` hält nur `{ productId, variantId, quantity }`-Einträge und
persistiert sie in `localStorage`. Es werden **keine Preise** im Client
gespeichert oder übertragen.

### 2. `priceCartAction` — serverseitige Bepreisung

Die Warenkorb-Seite ruft bei jeder Änderung `priceCartAction(items, couponCode)`
auf. Serverseitig passiert in `priceCart()`:

- Sanitisierung (max. 50 Positionen, Menge 1–99, IDs als Strings),
- Auflösung jeder Position gegen den Katalog (`getProductById`,
  `getUnitPriceCents` inkl. Varianten-Aufpreis); nicht auflösbare IDs landen in
  `unavailableIds`,
- Versandkosten über `calculateShipping()` (siehe `docs/shipping.md`),
- Gutschein-Validierung über `validateCoupon()` (Demo-Coupons, immer serverseitig),
- Summen und enthaltene MwSt. je Steuersatz (Bruttopreise).

### 3. `startCheckoutAction`

- Rate-Limit: max. 10 Checkout-Starts pro Minute und IP.
- Erneute serverseitige Bepreisung; Abbruch bei leerem Warenkorb oder
  nicht mehr verfügbaren Artikeln.
- `origin` wird aus den Request-Headern (`host`, `x-forwarded-proto`) bestimmt,
  Fallback `shopConfig.baseUrl`.
- Übergabe an `getPaymentProvider().createCheckout({ cart, couponCode, origin })`.

### 4. Stripe Checkout Session (`StripeProvider`)

Aktiv, sobald `STRIPE_SECRET_KEY` gesetzt ist:

1. `line_items` werden aus dem **serverseitig** bepreisten Warenkorb gebaut
   (`price_data` mit `unit_amount` in Cent, Produkt-Metadaten `product_id`/
   `variant_id`); Versandkosten als eigene Position.
2. Rabatte: bei `discountCents > 0` wird ad hoc ein Stripe-Coupon
   (`amount_off`, `duration: "once"`) erstellt und der Session mitgegeben.
3. **Vor** dem Stripe-Aufruf wird die Bestellung als `OrderRecord` im Store
   angelegt (`payment_status: "offen"`, `status: "neu"`, `is_demo: true`,
   Bestellnummer `SK-<base36-timestamp>`).
4. Die Checkout Session wird mit `mode: "payment"`, `locale: "de"`,
   `client_reference_id = order.id`, `metadata.order_id = order.id`,
   `success_url = <origin>/kasse/erfolg?session_id={CHECKOUT_SESSION_ID}`,
   `cancel_url = <origin>/kasse/abbruch` erstellt — und zwar mit
   **`idempotencyKey: order.id`**, sodass Wiederholungen keine doppelte Session
   erzeugen.
5. Die `session.id` wird anschließend in der Bestellung gespeichert
   (`stripe_session_id`); der Client wird auf `session.url` weitergeleitet.

Welche Zahlarten angeboten werden, steuert zentral das Stripe-Dashboard —
im Code ist nichts hartcodiert.

### 5. Webhook `/api/stripe/webhook`

- Erfordert `STRIPE_SECRET_KEY` **und** `STRIPE_WEBHOOK_SECRET`, sonst 503.
- **Signaturprüfung** über `stripe.webhooks.constructEvent(rawBody, signature,
  webhookSecret)` — ungültige Signatur → 400.
- **Idempotenz:** Jede verarbeitete Event-ID wird in `payment_events`
  persistiert; bereits bekannte Events werden mit
  `{ received: true, duplicate: true }` quittiert, ohne Seiteneffekte.
- `checkout.session.completed`: Bestellung wird über `metadata.order_id`
  (Fallback `client_reference_id`) gefunden; `payment_status` wird auf
  `"bezahlt"` gesetzt (nur wenn `session.payment_status === "paid"`, sonst
  bleibt `"offen"`), die Kunden-E-Mail aus `customer_details` übernommen und
  ein `audit_logs`-Eintrag (`actor: "stripe-webhook"`,
  `action: "payment_completed"`) geschrieben.
- `checkout.session.expired`: Bestellung wird auf `status: "storniert"` gesetzt.
- Alle anderen Event-Typen werden ohne Aktion quittiert.

### 6. Erfolg- und Abbruchseite

- `/kasse/erfolg`: leert den Client-Warenkorb (`ClearCartOnMount`). Mit
  `session_id` wird die Session serverseitig bei Stripe nachgeladen, um
  Zahlstatus und Bestellnummer anzuzeigen (die verbindliche Statusänderung
  kommt aber immer vom Webhook, nicht von dieser Seite). Im Demo-Modus
  (`?demo=1&order=<id>`) wird die Bestellung aus dem Store gelesen und ein
  Demo-Hinweis angezeigt.
- `/kasse/abbruch`: Hinweis, dass die Zahlung nicht abgeschlossen wurde; der
  Warenkorb bleibt gefüllt.

## Demo-Modus (ohne Stripe-Keys)

Ist `STRIPE_SECRET_KEY` nicht gesetzt, liefert `getPaymentProvider()` den
`DemoProvider`: Er legt die Bestellung direkt mit `payment_status: "bezahlt"`
an und leitet auf `/kasse/erfolg?demo=1&order=<id>` weiter. Es findet keine
echte Zahlung statt; die Erfolgsseite zeigt einen entsprechenden Demo-Hinweis.

## Lokales Testen mit der Stripe CLI

1. Testschlüssel in `.env.local` eintragen:

   ```bash
   STRIPE_SECRET_KEY=sk_test_...
   ```

2. Webhook-Weiterleitung starten:

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

   Die CLI gibt ein Webhook-Secret (`whsec_...`) aus — dieses als
   `STRIPE_WEBHOOK_SECRET` in `.env.local` eintragen und den Dev-Server neu
   starten.

3. Checkout im Shop durchlaufen (Testkarte `4242 4242 4242 4242`, beliebiges
   Zukunftsdatum/CVC). Die CLI zeigt die eingehenden Events; nach
   `checkout.session.completed` steht die Bestellung unter
   `/admin/bestellungen` auf „bezahlt“.

4. Optional Events erneut senden, um die Idempotenz zu prüfen:

   ```bash
   stripe events resend <event_id>
   ```

   Erwartete Antwort beim zweiten Mal: `{ "received": true, "duplicate": true }`.
