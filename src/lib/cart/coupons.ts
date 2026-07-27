/**
 * Coupon validation (DEMO data).
 *
 * Coupons live in the coupons table in production; this in-memory list is the
 * dev stand-in and clearly marked demo data. Validation always runs
 * server-side.
 */

export interface Coupon {
  code: string;
  type: "prozent" | "betrag";
  /** Percent (e.g. 10) or amount in cents depending on type. */
  value: number;
  minOrderCents: number;
  active: boolean;
  isDemo: true;
}

export const demoCoupons: Coupon[] = [
  {
    code: "SOLARKON10",
    type: "prozent",
    value: 10,
    minOrderCents: 10000,
    active: true,
    isDemo: true,
  },
  {
    code: "WILLKOMMEN25",
    type: "betrag",
    value: 2500,
    minOrderCents: 25000,
    active: true,
    isDemo: true,
  },
];

export interface CouponValidation {
  code: string;
  valid: boolean;
  discountCents: number;
  message: string;
}

export function validateCoupon(
  code: string,
  subtotalCents: number,
  coupons: Coupon[] = demoCoupons,
): CouponValidation {
  const normalized = code.trim().toUpperCase();
  const coupon = coupons.find((c) => c.code === normalized && c.active);

  if (!coupon) {
    return {
      code: normalized,
      valid: false,
      discountCents: 0,
      message: "Dieser Gutscheincode ist leider nicht gültig.",
    };
  }
  if (subtotalCents < coupon.minOrderCents) {
    return {
      code: normalized,
      valid: false,
      discountCents: 0,
      message: `Dieser Gutschein gilt ab einem Bestellwert von ${(coupon.minOrderCents / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" })}.`,
    };
  }

  const discountCents =
    coupon.type === "prozent"
      ? Math.round((subtotalCents * coupon.value) / 100)
      : Math.min(coupon.value, subtotalCents);

  return {
    code: normalized,
    valid: true,
    discountCents,
    message: "Der Gutschein wurde angewendet.",
  };
}
