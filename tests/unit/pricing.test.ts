import { describe, expect, it } from "vitest";
import { priceCart } from "@/lib/cart/pricing";

/**
 * Uses the real demo catalog (src/data/products.ts):
 *  - wr-800: 15900 cents, shipping class paket
 *  - set-balkon-800: 59900 cents, variants rund (+0) / gitter (+500), sperrgut
 */
describe("priceCart", () => {
  it("resolves prices server-side from the catalog", () => {
    const cart = priceCart([{ productId: "wr-800", quantity: 1 }]);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].unitPriceCents).toBe(15900);
    expect(cart.lines[0].lineTotalCents).toBe(15900);
    expect(cart.subtotalCents).toBe(15900);
    expect(cart.unavailableIds).toEqual([]);
    // paket base price
    expect(cart.shipping.costCents).toBe(495);
    expect(cart.totalCents).toBe(15900 + 495);
  });

  it("applies the variant surcharge for set-balkon-800 with gitter railing", () => {
    const cart = priceCart([
      { productId: "set-balkon-800", variantId: "gitter", quantity: 1 },
    ]);
    expect(cart.lines[0].variant?.id).toBe("gitter");
    expect(cart.lines[0].unitPriceCents).toBe(59900 + 500);
    expect(cart.subtotalCents).toBe(60400);
  });

  it("charges no surcharge for the rund variant", () => {
    const cart = priceCart([
      { productId: "set-balkon-800", variantId: "rund", quantity: 1 },
    ]);
    expect(cart.lines[0].unitPriceCents).toBe(59900);
  });

  it("collects unknown product ids in unavailableIds", () => {
    const cart = priceCart([
      { productId: "gibt-es-nicht", quantity: 1 },
      { productId: "wr-800", quantity: 1 },
    ]);
    expect(cart.unavailableIds).toEqual(["gibt-es-nicht"]);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].product.id).toBe("wr-800");
  });

  it("collects unknown variant ids in unavailableIds", () => {
    const cart = priceCart([
      { productId: "set-balkon-800", variantId: "holz", quantity: 1 },
    ]);
    expect(cart.unavailableIds).toEqual(["set-balkon-800:holz"]);
    expect(cart.lines).toHaveLength(0);
  });

  it("clamps quantity 0 up to 1", () => {
    const cart = priceCart([{ productId: "wr-800", quantity: 0 }]);
    expect(cart.lines[0].quantity).toBe(1);
    expect(cart.lines[0].lineTotalCents).toBe(15900);
  });

  it("clamps quantity 1000 down to 99", () => {
    const cart = priceCart([{ productId: "wr-800", quantity: 1000 }]);
    expect(cart.lines[0].quantity).toBe(99);
    expect(cart.lines[0].lineTotalCents).toBe(15900 * 99);
  });

  it("computes total as subtotal minus discount plus shipping", () => {
    const cart = priceCart(
      [{ productId: "wr-800", quantity: 1 }],
      "SOLARKON10",
    );
    expect(cart.coupon?.valid).toBe(true);
    expect(cart.discountCents).toBe(1590);
    expect(cart.totalCents).toBe(
      cart.subtotalCents - cart.discountCents + cart.shipping.costCents,
    );
    expect(cart.totalCents).toBe(15900 - 1590 + 495);
  });

  it("ignores invalid coupons in the total", () => {
    const cart = priceCart(
      [{ productId: "wr-800", quantity: 1 }],
      "GIBTSNICHT",
    );
    expect(cart.coupon?.valid).toBe(false);
    expect(cart.discountCents).toBe(0);
    expect(cart.totalCents).toBe(15900 + 495);
  });

  it("reports included VAT at 19 percent", () => {
    const cart = priceCart([{ productId: "wr-800", quantity: 1 }]);
    expect(cart.vatIncluded).toHaveLength(1);
    expect(cart.vatIncluded[0].rate).toBe(19);
    // gross incl. shipping: 16395 → included VAT 16395 − 16395 / 1.19
    expect(cart.vatIncluded[0].amountCents).toBe(2618);
  });

  it("returns an empty cart shape for no items", () => {
    const cart = priceCart([]);
    expect(cart.lines).toEqual([]);
    expect(cart.subtotalCents).toBe(0);
    expect(cart.totalCents).toBe(0);
    expect(cart.shipping.costCents).toBe(0);
    expect(cart.vatIncluded).toEqual([]);
  });
});
