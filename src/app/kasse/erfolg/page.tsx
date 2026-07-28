import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { getStripeClient } from "@/lib/payment";
import { getStore } from "@/lib/store";
import { ClearCartOnMount } from "./clear-cart";

export const metadata: Metadata = {
  title: "Vielen Dank für Ihre Bestellung",
  robots: { index: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; demo?: string; order?: string }>;
}) {
  const { session_id, demo, order } = await searchParams;

  let orderNumber: string | null = null;
  let paid = false;

  if (demo === "1" && order) {
    const record = await getStore().getById("orders", order);
    if (record) {
      orderNumber = record.order_number;
      paid = record.payment_status === "bezahlt";
    }
  } else if (session_id) {
    const stripe = getStripeClient();
    if (stripe) {
      try {
        const session = await stripe.checkout.sessions.retrieve(session_id);
        paid = session.payment_status === "paid";
        const orderId = session.metadata?.order_id;
        if (orderId) {
          const record = await getStore().getById("orders", orderId);
          orderNumber = record?.order_number ?? null;
        }
      } catch {
        // Session not found — show the generic confirmation below.
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <ClearCartOnMount />
      <CheckCircle2 size={56} aria-hidden className="mx-auto text-success" />
      <h1 className="mt-6 text-3xl font-semibold">
        Vielen Dank für Ihre Bestellung!
      </h1>
      <p className="mt-4 text-muted">
        {paid
          ? "Ihre Zahlung wurde erfolgreich abgeschlossen. Sie erhalten in Kürze eine Bestellbestätigung per E-Mail."
          : "Ihre Bestellung ist bei uns eingegangen. Sobald die Zahlung bestätigt ist, erhalten Sie eine Bestellbestätigung per E-Mail."}
      </p>
      {orderNumber && (
        <p className="mt-3 text-sm text-muted">
          Ihre Bestellnummer: <span className="font-medium text-heading">{orderNumber}</span>
        </p>
      )}
      {demo === "1" && (
        <p className="mt-4 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning">
          Demo-Modus: Es wurde keine echte Zahlung durchgeführt, da keine
          Stripe-Schlüssel konfiguriert sind.
        </p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/shop" variant="outline">
          Weiter einkaufen
        </ButtonLink>
        <ButtonLink href="/montage">Montage anfragen</ButtonLink>
      </div>
    </div>
  );
}
