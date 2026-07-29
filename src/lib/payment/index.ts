import "server-only";
import Stripe from "stripe";
import { shopConfig } from "@/config/shop";
import type { PricedCart } from "@/lib/cart/pricing";
import { getStore, newId, nowIso } from "@/lib/store";
import type { OrderRecord } from "@/types/records";

/**
 * Payment abstraction (spec §16).
 *
 * All online payments run through Stripe; the interface keeps the door open
 * for additional providers. Which payment methods are offered is controlled
 * centrally in the Stripe dashboard — nothing is hard-coded in the frontend.
 *
 * Without STRIPE_SECRET_KEY (local development) a demo provider creates a
 * test order and redirects straight to the success page, so the full flow is
 * testable without credentials.
 */

export interface CheckoutInput {
  cart: PricedCart;
  couponCode: string | null;
  origin: string;
  /** Angemeldete Kundin oder Kunde, falls vorhanden. */
  user?: { id: string; email: string | null } | null;
}

export interface CheckoutResult {
  url: string;
  provider: "stripe" | "demo";
}

export interface PaymentProvider {
  id: "stripe" | "demo";
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
}

function buildOrderRecord(
  input: CheckoutInput,
  provider: "stripe" | "demo",
  sessionId: string | null,
  paymentStatus: OrderRecord["payment_status"],
): OrderRecord {
  const { cart } = input;
  return {
    id: newId(),
    created_at: nowIso(),
    order_number: `SK-${Date.now().toString(36).toUpperCase()}`,
    user_id: input.user?.id ?? null,
    email: input.user?.email ?? null,
    payment_provider: provider,
    stripe_session_id: sessionId,
    payment_status: paymentStatus,
    status: "neu",
    currency: "eur",
    items: cart.lines.map((l) => ({
      product_id: l.product.id,
      variant_id: l.variant?.id ?? null,
      name: l.variant ? `${l.product.name} – ${l.variant.label}` : l.product.name,
      quantity: l.quantity,
      unit_price_cents: l.unitPriceCents,
    })),
    subtotal_cents: cart.subtotalCents,
    shipping_cents: cart.shipping.costCents,
    discount_cents: cart.discountCents,
    total_cents: cart.totalCents,
    coupon_code: cart.coupon?.valid ? cart.coupon.code : null,
    is_demo: true,
  };
}

class StripeProvider implements PaymentProvider {
  id = "stripe" as const;
  private stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey);
  }

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const { cart, origin } = input;

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      cart.lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: "eur",
          unit_amount: l.unitPriceCents,
          product_data: {
            name: l.variant
              ? `${l.product.name} – ${l.variant.label}`
              : l.product.name,
            metadata: {
              product_id: l.product.id,
              variant_id: l.variant?.id ?? "",
            },
          },
        },
      }));

    if (cart.shipping.costCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: cart.shipping.costCents,
          product_data: { name: "Versandkosten" },
        },
      });
    }

    // Discounts: for the MVP we pass the already validated discount as a
    // negative-free approach — Stripe coupons are created ad hoc.
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (cart.discountCents > 0) {
      const coupon = await this.stripe.coupons.create({
        amount_off: cart.discountCents,
        currency: "eur",
        duration: "once",
        name: cart.coupon?.code ?? "Rabatt",
      });
      discounts = [{ coupon: coupon.id }];
    }

    const order = buildOrderRecord(input, "stripe", null, "offen");
    await getStore().insert("orders", order);

    const session = await this.stripe.checkout.sessions.create(
      {
        mode: "payment",
        locale: "de",
        line_items: lineItems,
        discounts,
        client_reference_id: order.id,
        metadata: { order_id: order.id, shop: shopConfig.name },
        success_url: `${origin}/kasse/erfolg?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/kasse/abbruch`,
      },
      { idempotencyKey: order.id },
    );

    await getStore().update("orders", order.id, {
      stripe_session_id: session.id,
    });

    if (!session.url) {
      throw new Error("Stripe hat keine Checkout-URL zurückgegeben.");
    }
    return { url: session.url, provider: "stripe" };
  }
}

class DemoProvider implements PaymentProvider {
  id = "demo" as const;

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const order = buildOrderRecord(input, "demo", null, "bezahlt");
    await getStore().insert("orders", order);
    return {
      url: `${input.origin}/kasse/erfolg?demo=1&order=${order.id}`,
      provider: "demo",
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  const key = process.env.STRIPE_SECRET_KEY;
  if (key) return new StripeProvider(key);

  // Fail closed in production: without Stripe credentials the demo provider
  // would mark every order as paid. Only development may fall back.
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "STRIPE_SECRET_KEY ist nicht gesetzt. Der Demo-Checkout ist in der Produktion deaktiviert.",
    );
  }
  return new DemoProvider();
}

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}
