import { describe, expect, it } from "vitest";
import { priceCart } from "@/lib/cart/pricing";
import { products } from "@/data/products";
import type { Product } from "@/types/catalog";

/**
 * Uses the real catalog (src/data/products.ts). Prices are read from the
 * catalog instead of being hard-coded so the tests keep verifying the pricing
 * LOGIC when product prices change.
 *  - wr-800: shipping class paket (base 495 cents)
 *  - set-balkon-800: variants rund (+0) / gitter (+500), sperrgut
 */
// Fixture aus dem typisierten Katalog; Produkt-ID ist die Artikelnummer.
const catalog: Product[] = products.map((p) => ({ ...p, id: p.sku }));
const find = (sku: string) => catalog.find((p) => p.sku === sku)!;
const WR_SKU = "EF-PS-800";
const SET_SKU = "SK-SET-B800";
const WR = find(WR_SKU).priceCents;
const SET = find(SET_SKU).priceCents;
const PAKET_BASE = 495;
describe("priceCart", () => {
  it("resolves prices server-side from the catalog", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 1 }], null, catalog);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].unitPriceCents).toBe(WR);
    expect(cart.lines[0].lineTotalCents).toBe(WR);
    expect(cart.subtotalCents).toBe(WR);
    expect(cart.unavailableIds).toEqual([]);
    // paket base price
    expect(cart.shipping.costCents).toBe(PAKET_BASE);
    expect(cart.totalCents).toBe(WR + PAKET_BASE);
  });

  it("applies the variant surcharge for set-balkon-800 with gitter railing", async () => {
    const cart = await priceCart([
      { productId: SET_SKU, variantId: "gitter", quantity: 1 },
    ], null, catalog);
    expect(cart.lines[0].variant?.id).toBe("gitter");
    expect(cart.lines[0].unitPriceCents).toBe(SET + 500);
    expect(cart.subtotalCents).toBe(SET + 500);
  });

  it("charges no surcharge for the rund variant", async () => {
    const cart = await priceCart([
      { productId: SET_SKU, variantId: "rund", quantity: 1 },
    ], null, catalog);
    expect(cart.lines[0].unitPriceCents).toBe(SET);
  });

  it("collects unknown product ids in unavailableIds", async () => {
    const cart = await priceCart([
      { productId: "gibt-es-nicht", quantity: 1 },
      { productId: WR_SKU, quantity: 1 },
    ], null, catalog);
    expect(cart.unavailableIds).toEqual(["gibt-es-nicht"]);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].product.id).toBe(WR_SKU);
  });

  it("collects unknown variant ids in unavailableIds", async () => {
    const cart = await priceCart([
      { productId: SET_SKU, variantId: "holz", quantity: 1 },
    ], null, catalog);
    expect(cart.unavailableIds).toEqual([`${SET_SKU}:holz`]);
    expect(cart.lines).toHaveLength(0);
  });

  it("clamps quantity 0 up to 1", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 0 }], null, catalog);
    expect(cart.lines[0].quantity).toBe(1);
    expect(cart.lines[0].lineTotalCents).toBe(WR);
  });

  it("clamps quantity 1000 down to 99", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 1000 }], null, catalog);
    expect(cart.lines[0].quantity).toBe(99);
    expect(cart.lines[0].lineTotalCents).toBe(WR * 99);
  });

  it("computes total as subtotal minus discount plus shipping", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 1 }], "SOLARKON10", catalog);
    expect(cart.coupon?.valid).toBe(true);
    expect(cart.discountCents).toBe(Math.round(WR * 0.1));
    expect(cart.totalCents).toBe(
      cart.subtotalCents - cart.discountCents + cart.shipping.costCents,
    );
    expect(cart.totalCents).toBe(WR - Math.round(WR * 0.1) + PAKET_BASE);
  });

  it("ignores invalid coupons in the total", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 1 }], "GIBTSNICHT", catalog);
    expect(cart.coupon?.valid).toBe(false);
    expect(cart.discountCents).toBe(0);
    expect(cart.totalCents).toBe(WR + PAKET_BASE);
  });

  it("reports included VAT at 19 percent", async () => {
    const cart = await priceCart([{ productId: WR_SKU, quantity: 1 }], null, catalog);
    expect(cart.vatIncluded).toHaveLength(1);
    expect(cart.vatIncluded[0].rate).toBe(19);
    // included VAT = gross − gross / 1.19, gross = Warenwert + Versand
    const gross = WR + PAKET_BASE;
    expect(cart.vatIncluded[0].amountCents).toBe(
      Math.round(gross - gross / 1.19),
    );
  });

  it("returns an empty cart shape for no items", async () => {
    const cart = await priceCart([], null, catalog);
    expect(cart.lines).toEqual([]);
    expect(cart.subtotalCents).toBe(0);
    expect(cart.totalCents).toBe(0);
    expect(cart.shipping.costCents).toBe(0);
    expect(cart.vatIncluded).toEqual([]);
  });
});
