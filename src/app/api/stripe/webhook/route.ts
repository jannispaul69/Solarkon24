import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeClient } from "@/lib/payment";
import { getStore, nowIso } from "@/lib/store";

/**
 * Stripe webhook (spec §16).
 *
 * - Signature verification via STRIPE_WEBHOOK_SECRET (raw body required).
 * - Idempotent: every processed event id is persisted in payment_events;
 *   replays are acknowledged without side effects.
 * - Orders are marked paid only after checkout.session.completed.
 */
export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe ist nicht konfiguriert." },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Signatur fehlt." }, { status: 400 });
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Ungültige Signatur." }, { status: 400 });
  }

  const store = getStore();

  // Idempotency: skip already-processed events.
  const alreadyProcessed = await store.getById("payment_events", event.id);
  if (alreadyProcessed) {
    return NextResponse.json({ received: true, duplicate: true });
  }
  await store.insert("payment_events", {
    id: event.id,
    type: event.type,
    processed_at: nowIso(),
  });

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const orderId = session.metadata?.order_id ?? session.client_reference_id;
      if (orderId) {
        await store.update("orders", orderId, {
          payment_status: session.payment_status === "paid" ? "bezahlt" : "offen",
          email: session.customer_details?.email ?? null,
        });
        await store.insert("audit_logs", {
          id: `audit_${event.id}`,
          created_at: nowIso(),
          actor: "stripe-webhook",
          action: "payment_completed",
          entity: "orders",
          entity_id: orderId,
          details: `Stripe-Session ${session.id}`,
        });
      }
      break;
    }
    case "checkout.session.expired": {
      const session = event.data.object;
      const orderId = session.metadata?.order_id ?? session.client_reference_id;
      if (orderId) {
        await store.update("orders", orderId, { status: "storniert" });
      }
      break;
    }
    default:
      // Unhandled event types are acknowledged without action.
      break;
  }

  return NextResponse.json({ received: true });
}
