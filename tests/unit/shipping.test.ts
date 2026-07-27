import { describe, expect, it } from "vitest";
import { calculateShipping, type ShippingLineInput } from "@/lib/shipping";
import { shippingClasses } from "@/config/shipping";
import type { ProductShipping } from "@/types/catalog";

/** Minimal test products built around the ship shape from src/types/catalog.ts. */
function makeShipping(overrides: Partial<ProductShipping> = {}): ProductShipping {
  return {
    shippingClass: "paket",
    deliveryStatus: "auf_lager",
    dispatchDaysMin: 1,
    dispatchDaysMax: 3,
    dispatchLabel: "Versandfertig in 1–3 Werktagen",
    deliveryWindowLabel: null,
    packageCount: 1,
    bulky: false,
    freeShipping: false,
    pickupAvailable: true,
    shippable: true,
    deliveryNotes: null,
    ...overrides,
  };
}

function line(
  id: string,
  quantity: number,
  shippingOverrides: Partial<ProductShipping> = {},
  priceCents = 10000,
): ShippingLineInput {
  return {
    product: {
      id,
      name: `Testprodukt ${id}`,
      priceCents,
      shipping: makeShipping(shippingOverrides),
    },
    quantity,
  };
}

describe("calculateShipping", () => {
  it("returns zero cost and no class for an empty cart", () => {
    const result = calculateShipping([]);
    expect(result.costCents).toBe(0);
    expect(result.effectiveClass).toBeNull();
    expect(result.totalPackages).toBe(0);
    expect(result.hasFreight).toBe(false);
    expect(result.hasBulky).toBe(false);
    expect(result.notes).toEqual([]);
  });

  it("charges nothing for a cart with only freeShipping items and adds a note", () => {
    const result = calculateShipping([
      line("frei-1", 2, { freeShipping: true }),
    ]);
    expect(result.costCents).toBe(0);
    expect(result.effectiveClass).toBeNull();
    expect(
      result.notes.some((n) => n.includes("versandkostenfrei")),
    ).toBe(true);
  });

  it("charges the base price for a single package", () => {
    const result = calculateShipping([line("p-1", 1)]);
    expect(result.costCents).toBe(shippingClasses.paket.baseCents);
    expect(result.costCents).toBe(495);
    expect(result.effectiveClass).toBe("paket");
    expect(result.totalPackages).toBe(1);
  });

  it("charges base plus per-additional-package for multiple packages", () => {
    const result = calculateShipping([line("p-1", 3)]);
    // 495 + 2 × 295
    expect(result.totalPackages).toBe(3);
    expect(result.costCents).toBe(495 + 2 * 295);
  });

  it("counts packageCount per unit when totalling packages", () => {
    const result = calculateShipping([line("p-2", 2, { packageCount: 2 })]);
    expect(result.totalPackages).toBe(4);
    expect(result.costCents).toBe(495 + 3 * 295);
  });

  it("lets the highest-priority class win when combining paket and sperrgut", () => {
    const result = calculateShipping([
      line("p-1", 1, { shippingClass: "paket" }),
      line("s-1", 1, { shippingClass: "sperrgut", bulky: true }),
    ]);
    expect(result.effectiveClass).toBe("sperrgut");
    expect(result.totalPackages).toBe(2);
    // sperrgut base + 1 additional package at sperrgut rate
    expect(result.costCents).toBe(2995 + 995);
    expect(result.hasBulky).toBe(true);
    expect(result.hasFreight).toBe(false);
  });

  it("charges the freight flat rate only once, even with further items", () => {
    const result = calculateShipping([
      line("sped-1", 1, { shippingClass: "spedition", bulky: true }),
      line("p-1", 3, { shippingClass: "paket" }),
    ]);
    expect(result.effectiveClass).toBe("spedition");
    expect(result.costCents).toBe(6900);
    expect(result.hasFreight).toBe(true);
    expect(result.notes.some((n) => n.includes("Speditionsware"))).toBe(true);
  });

  it("flags mixed dispatch times and adds a split-delivery note", () => {
    const result = calculateShipping([
      line("p-1", 1, { dispatchLabel: "Versandfertig in 1–3 Werktagen" }),
      line("p-2", 1, { dispatchLabel: "Versandfertig in 3–5 Werktagen" }),
    ]);
    expect(result.mixedDispatchTimes).toBe(true);
    expect(
      result.notes.some((n) => n.includes("mehreren Lieferungen")),
    ).toBe(true);
  });

  it("does not flag mixed dispatch times when all labels match", () => {
    const result = calculateShipping([
      line("p-1", 1),
      line("p-2", 2),
    ]);
    expect(result.mixedDispatchTimes).toBe(false);
  });

  it("exposes hasFreight and hasBulky flags independently", () => {
    const bulkyOnly = calculateShipping([
      line("s-1", 1, { shippingClass: "sperrgut", bulky: true }),
    ]);
    expect(bulkyOnly.hasBulky).toBe(true);
    expect(bulkyOnly.hasFreight).toBe(false);

    const freightOnly = calculateShipping([
      line("sped-1", 1, { shippingClass: "spedition" }),
    ]);
    expect(freightOnly.hasFreight).toBe(true);
    expect(freightOnly.hasBulky).toBe(false);
  });

  it("ignores lines with quantity 0 and non-shippable products", () => {
    const result = calculateShipping([
      line("p-0", 0),
      line("np-1", 1, { shippable: false }),
    ]);
    expect(result.costCents).toBe(0);
    expect(result.effectiveClass).toBeNull();
    expect(result.totalPackages).toBe(0);
  });
});
