import { describe, expect, it } from "vitest";
import {
  evaluateConfigurator,
  type ConfiguratorAnswers,
} from "@/lib/configurator/engine";
import { getBundles } from "@/lib/catalog";

const bundles = getBundles();

const baseAnswers: ConfiguratorAnswers = {
  placement: "balkon",
  housing: "einfamilienhaus",
  area: "mittel",
  orientation: "sued",
  shading: "nein",
  consumption: "mittel",
  usage_time: "tagsueber",
  storage: "nein",
  installation: "nein",
  budget: "offen",
};

describe("evaluateConfigurator", () => {
  it("recommends set-balkon-800 for balcony answers and excludes flat-roof sets", () => {
    const result = evaluateConfigurator(baseAnswers, bundles);

    expect(result.recommendation?.product.id).toBe("set-balkon-800");
    expect(result.recommendation?.rating).toBe("sehr_gut_geeignet");

    const excludedIds = result.excluded.map((e) => e.product.id);
    expect(excludedIds).toContain("set-flachdach-1600");
    expect(excludedIds).toContain("set-garage-2000");
    for (const e of result.excluded) {
      expect(e.reason).toContain("Montageort");
    }
  });

  it("ranks set-garage-2000 first for garage, storage, high consumption and large budget", () => {
    const result = evaluateConfigurator(
      {
        ...baseAnswers,
        placement: "garage",
        area: "gross",
        consumption: "hoch",
        storage: "ja",
        budget: "ueber_3000",
      },
      bundles,
    );

    expect(result.recommendation?.product.id).toBe("set-garage-2000");
    // The storage-less flat-roof set is only an alternative.
    expect(result.alternatives.map((a) => a.product.id)).toContain(
      "set-flachdach-1600",
    );
  });

  it("downgrades the rating to nach_pruefung_geeignet for north orientation", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, orientation: "nord" },
      bundles,
    );
    expect(result.recommendation?.rating).toBe("nach_pruefung_geeignet");
    expect(
      result.recommendation?.openPoints.some((p) =>
        p.includes("Nordausrichtung"),
      ),
    ).toBe(true);
    expect(result.consultationSuggested).toBe(true);
  });

  it("excludes expensive sets under a tight budget (bis_750)", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, placement: "terrasse", area: "sehr_gross", budget: "bis_750" },
      bundles,
    );
    const excludedIds = result.excluded.map((e) => e.product.id);
    expect(excludedIds).toContain("set-flachdach-1600");
    expect(excludedIds).toContain("set-garage-2000");
    expect(
      result.excluded
        .filter((e) => e.product.id !== "set-balkon-800")
        .every((e) => e.reason.includes("Budget")),
    ).toBe(true);
    expect(result.recommendation).toBeNull();
    expect(result.consultationSuggested).toBe(true);
  });

  it("recommends storage when wanted but not included in the recommended set", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, storage: "ja" },
      bundles,
    );
    expect(result.recommendation?.product.id).toBe("set-balkon-800");
    expect(result.storageRecommendation.recommended).toBe(true);
    expect(result.storageRecommendation.productIds).toContain("sp-2");
  });

  it("does not recommend storage when the recommended set already includes one", () => {
    const result = evaluateConfigurator(
      {
        ...baseAnswers,
        placement: "garage",
        area: "gross",
        consumption: "hoch",
        storage: "ja",
        budget: "ueber_3000",
      },
      bundles,
    );
    expect(result.recommendation?.product.bundle?.includesStorage).toBe(true);
    expect(result.storageRecommendation.recommended).toBe(false);
  });

  it("runs the PLZ check when installation is wanted and a PLZ is given", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, installation: "ja", plz: "28195" },
      bundles,
    );
    expect(result.plzCheck).not.toBeNull();
    expect(result.plzCheck?.status).toBe("verfuegbar");
  });

  it("skips the PLZ check without a PLZ", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, installation: "ja" },
      bundles,
    );
    expect(result.plzCheck).toBeNull();
  });

  it("skips the PLZ check when no installation is wanted", () => {
    const result = evaluateConfigurator(
      { ...baseAnswers, installation: "nein", plz: "28195" },
      bundles,
    );
    expect(result.plzCheck).toBeNull();
  });
});
