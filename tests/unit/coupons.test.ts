import { describe, expect, it } from "vitest";
import { validateCoupon, type Coupon } from "@/lib/cart/coupons";

describe("validateCoupon", () => {
  it("applies the percent coupon SOLARKON10 above the minimum order value", () => {
    const result = validateCoupon("SOLARKON10", 20000);
    expect(result.valid).toBe(true);
    expect(result.discountCents).toBe(2000);
    expect(result.code).toBe("SOLARKON10");
  });

  it("rounds the percent discount to whole cents", () => {
    // 10 % of 10005 = 1000.5 → 1001
    const result = validateCoupon("SOLARKON10", 10005);
    expect(result.valid).toBe(true);
    expect(result.discountCents).toBe(1001);
  });

  it("applies the amount coupon WILLKOMMEN25 above the minimum order value", () => {
    const result = validateCoupon("WILLKOMMEN25", 30000);
    expect(result.valid).toBe(true);
    expect(result.discountCents).toBe(2500);
  });

  it("rejects a coupon below its minimum order value", () => {
    const result = validateCoupon("SOLARKON10", 9999);
    expect(result.valid).toBe(false);
    expect(result.discountCents).toBe(0);
    expect(result.message).toContain("Bestellwert");
  });

  it("rejects WILLKOMMEN25 below its minimum order value", () => {
    const result = validateCoupon("WILLKOMMEN25", 24999);
    expect(result.valid).toBe(false);
    expect(result.discountCents).toBe(0);
  });

  it("rejects unknown codes", () => {
    const result = validateCoupon("GIBTSNICHT", 50000);
    expect(result.valid).toBe(false);
    expect(result.discountCents).toBe(0);
    expect(result.message).toContain("nicht gültig");
  });

  it("ignores case and surrounding whitespace", () => {
    const result = validateCoupon("  solarkon10 ", 20000);
    expect(result.valid).toBe(true);
    expect(result.code).toBe("SOLARKON10");
    expect(result.discountCents).toBe(2000);
  });

  it("never discounts more than the subtotal for amount coupons", () => {
    const coupons: Coupon[] = [
      {
        code: "GROSS50",
        type: "betrag",
        value: 5000,
        minOrderCents: 1000,
        active: true,
        isDemo: true,
      },
    ];
    const result = validateCoupon("GROSS50", 3000, coupons);
    expect(result.valid).toBe(true);
    expect(result.discountCents).toBe(3000);
  });

  it("treats inactive coupons as invalid", () => {
    const coupons: Coupon[] = [
      {
        code: "ALT10",
        type: "prozent",
        value: 10,
        minOrderCents: 0,
        active: false,
        isDemo: true,
      },
    ];
    const result = validateCoupon("ALT10", 50000, coupons);
    expect(result.valid).toBe(false);
  });
});
