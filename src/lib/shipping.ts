import {
  shippingClasses,
  shippingSettings,
  type ShippingClassConfig,
} from "@/config/shipping";
import type { Product, ShippingClassId } from "@/types/catalog";

/**
 * Cart shipping calculation.
 *
 * Rules (configurable via src/config/shipping.ts):
 *  - Products with freeShipping contribute no packages and no cost.
 *  - If any line ships via freight ("spedition"), the freight fee is charged
 *    once per order and covers all items (flatPerOrder).
 *  - Otherwise the highest-priority shipping class in the cart determines the
 *    base cost; every additional package is charged at that class's
 *    per-additional-package rate.
 *  - An optional free-shipping threshold can zero the cost.
 */

export interface ShippingLineInput {
  product: Pick<Product, "id" | "name" | "shipping" | "priceCents">;
  quantity: number;
}

export interface ShippingResult {
  costCents: number;
  /** Shipping class that determined the price (null if no shippable items). */
  effectiveClass: ShippingClassId | null;
  totalPackages: number;
  hasFreight: boolean;
  hasBulky: boolean;
  /** True if items have different dispatch times → possible split delivery. */
  mixedDispatchTimes: boolean;
  freeShippingApplied: boolean;
  /** Human-readable notes for cart/checkout display. */
  notes: string[];
}

export function calculateShipping(lines: ShippingLineInput[]): ShippingResult {
  const notes: string[] = [];
  const shippable = lines.filter(
    (l) => l.quantity > 0 && l.product.shipping.shippable,
  );

  if (shippable.length === 0) {
    return {
      costCents: 0,
      effectiveClass: null,
      totalPackages: 0,
      hasFreight: false,
      hasBulky: false,
      mixedDispatchTimes: false,
      freeShippingApplied: false,
      notes,
    };
  }

  const paidLines = shippable.filter((l) => !l.product.shipping.freeShipping);
  const hasFreight = shippable.some(
    (l) => l.product.shipping.shippingClass === "spedition",
  );
  const hasBulky = shippable.some((l) => l.product.shipping.bulky);

  const dispatchLabels = new Set(
    shippable.map((l) => l.product.shipping.dispatchLabel),
  );
  const mixedDispatchTimes = dispatchLabels.size > 1;
  if (mixedDispatchTimes) {
    notes.push(
      "Die Produkte Ihrer Bestellung können aufgrund unterschiedlicher Versandzeiten in mehreren Lieferungen versendet werden.",
    );
  }

  const totalPackages = paidLines.reduce(
    (sum, l) => sum + l.product.shipping.packageCount * l.quantity,
    0,
  );

  let costCents = 0;
  let effectiveClass: ShippingClassId | null = null;

  if (paidLines.length > 0) {
    const highest = paidLines
      .map((l) => shippingClasses[l.product.shipping.shippingClass])
      .reduce((a, b) => (b.priority > a.priority ? b : a));
    effectiveClass = highest.id;

    if (highest.flatPerOrder) {
      costCents = highest.baseCents;
    } else {
      costCents =
        highest.baseCents +
        Math.max(0, totalPackages - 1) * highest.perAdditionalPackageCents;
    }
  } else {
    notes.push("Alle Artikel Ihrer Bestellung werden versandkostenfrei geliefert.");
  }

  if (hasFreight) {
    notes.push(
      "Ihre Bestellung enthält Speditionsware. Die Spedition vereinbart nach Bestelleingang einen Liefertermin mit Ihnen.",
    );
  }

  let freeShippingApplied = false;
  const threshold = shippingSettings.freeShippingThresholdCents;
  if (threshold !== null && costCents > 0) {
    const goodsValue = shippable.reduce(
      (sum, l) => sum + l.product.priceCents * l.quantity,
      0,
    );
    if (goodsValue >= threshold) {
      costCents = 0;
      freeShippingApplied = true;
    }
  }

  return {
    costCents,
    effectiveClass,
    totalPackages,
    hasFreight,
    hasBulky,
    mixedDispatchTimes,
    freeShippingApplied,
    notes,
  };
}

export function getShippingClassConfig(id: ShippingClassId): ShippingClassConfig {
  return shippingClasses[id];
}
