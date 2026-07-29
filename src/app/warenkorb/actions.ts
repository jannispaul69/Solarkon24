"use server";

import { headers } from "next/headers";
import { priceCart, type CartItemInput, type PricedCart } from "@/lib/cart/pricing";
import { getPaymentProvider } from "@/lib/payment";
import { checkRateLimit } from "@/lib/rate-limit";
import { shopConfig } from "@/config/shop";

/**
 * Server actions for cart pricing and checkout. The client sends only ids and
 * quantities; every price is resolved server-side from the catalog.
 */

const MAX_LINES = 50;

function sanitizeItems(items: CartItemInput[]): CartItemInput[] {
  if (!Array.isArray(items)) return [];
  return items.slice(0, MAX_LINES).map((i) => ({
    productId: String(i.productId),
    variantId: i.variantId ? String(i.variantId) : null,
    quantity: Number(i.quantity) || 1,
  }));
}

export async function priceCartAction(
  items: CartItemInput[],
  couponCode?: string | null,
): Promise<PricedCart> {
  return await priceCart(sanitizeItems(items), couponCode ?? null);
}

export async function startCheckoutAction(
  items: CartItemInput[],
  couponCode?: string | null,
): Promise<{ url?: string; error?: string }> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(`checkout:${ip}`, { limit: 10, windowMs: 60_000 }).allowed) {
    return {
      error: "Zu viele Anfragen. Bitte versuchen Sie es in einer Minute erneut.",
    };
  }

  const cart = await priceCart(sanitizeItems(items), couponCode ?? null);
  if (cart.lines.length === 0) {
    return { error: "Ihr Warenkorb ist leer." };
  }
  if (cart.unavailableIds.length > 0) {
    return {
      error:
        "Einige Artikel in Ihrem Warenkorb sind nicht mehr verfügbar. Bitte aktualisieren Sie Ihren Warenkorb.",
    };
  }

  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${proto}://${host}` : shopConfig.baseUrl;

  try {
    const result = await getPaymentProvider().createCheckout({
      cart,
      couponCode: couponCode ?? null,
      origin,
    });
    return { url: result.url };
  } catch (err) {
    console.error("Checkout konnte nicht gestartet werden:", err);
    return {
      error:
        "Die Zahlung konnte nicht gestartet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns.",
    };
  }
}
