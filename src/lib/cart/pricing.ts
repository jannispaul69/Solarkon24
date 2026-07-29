import { getUnitPriceCents, getVariant, loadCatalog } from "@/lib/catalog";
import { calculateShipping, type ShippingResult } from "@/lib/shipping";
import { validateCoupon, type CouponValidation } from "@/lib/cart/coupons";
import type { Product, ProductVariant } from "@/types/catalog";

/**
 * Server-side cart pricing. The client only ever sends product/variant ids and
 * quantities — every price is resolved from the catalog here (spec §15).
 */

export interface CartItemInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export interface PricedCartLine {
  product: Product;
  variant: ProductVariant | null;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface PricedCart {
  lines: PricedCartLine[];
  /** Items that could not be resolved (removed from catalog etc.). */
  unavailableIds: string[];
  subtotalCents: number;
  shipping: ShippingResult;
  coupon: CouponValidation | null;
  discountCents: number;
  totalCents: number;
  /** Included VAT, grouped by rate — German gross prices. */
  vatIncluded: { rate: number; amountCents: number }[];
}

const MAX_QUANTITY_PER_LINE = 99;

export async function priceCart(
  items: CartItemInput[],
  couponCode?: string | null,
  /** Nur für Tests: Katalog injizieren statt aus der Datenbank zu laden. */
  catalogOverride?: Product[],
): Promise<PricedCart> {
  const catalog = catalogOverride ?? (await loadCatalog());
  const byId = new Map(catalog.filter((p) => p.active).map((p) => [p.id, p]));
  const lines: PricedCartLine[] = [];
  const unavailableIds: string[] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    const quantity = Math.min(
      Math.max(1, Math.floor(item.quantity)),
      MAX_QUANTITY_PER_LINE,
    );
    if (!product) {
      unavailableIds.push(item.productId);
      continue;
    }
    const variant = getVariant(product, item.variantId);
    if (item.variantId && !variant) {
      unavailableIds.push(`${item.productId}:${item.variantId}`);
      continue;
    }
    const unitPriceCents = getUnitPriceCents(product, item.variantId);
    lines.push({
      product,
      variant,
      quantity,
      unitPriceCents,
      lineTotalCents: unitPriceCents * quantity,
    });
  }

  const subtotalCents = lines.reduce((s, l) => s + l.lineTotalCents, 0);

  const shipping = calculateShipping(
    lines.map((l) => ({ product: l.product, quantity: l.quantity })),
  );

  const coupon = couponCode ? validateCoupon(couponCode, subtotalCents) : null;
  const discountCents = coupon?.valid ? coupon.discountCents : 0;

  const totalCents = Math.max(
    0,
    subtotalCents - discountCents + shipping.costCents,
  );

  // Included VAT per rate (prices are gross). Discount and shipping are
  // attributed proportionally to the standard rate for the MVP.
  const byRate = new Map<number, number>();
  for (const line of lines) {
    const rate = line.product.vatRate;
    byRate.set(rate, (byRate.get(rate) ?? 0) + line.lineTotalCents);
  }
  const vatIncluded = [...byRate.entries()].map(([rate, gross]) => {
    const share = subtotalCents > 0 ? gross / subtotalCents : 0;
    const grossWithExtras =
      gross - discountCents * share + shipping.costCents * share;
    return {
      rate,
      amountCents: Math.round(
        grossWithExtras - grossWithExtras / (1 + rate / 100),
      ),
    };
  });

  return {
    lines,
    unavailableIds,
    subtotalCents,
    shipping,
    coupon,
    discountCents,
    totalCents,
    vatIncluded,
  };
}
