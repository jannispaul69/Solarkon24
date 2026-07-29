import { scoringParams } from "@/config/configurator";
import {
  checkInstallationPlz,
  type PlzCheckResult,
} from "@/lib/installation/service-area";
import type { ServiceArea } from "@/data/service-areas";
import type { Placement, Product } from "@/types/catalog";

/**
 * Rule-based configurator evaluation (spec §13/§14).
 *
 * Pure and unit-testable: takes answers + the available bundles and returns a
 * transparent recommendation with reasons. No side effects, no data access.
 */

export interface ConfiguratorAnswers {
  placement: Placement;
  housing: string;
  area: keyof typeof scoringParams.areaSqm;
  orientation: string;
  shading: string;
  mounting?: string;
  consumption: string;
  usage_time: string;
  storage: "ja" | "nein" | "unsicher";
  installation: "ja" | "nein" | "unsicher";
  plz?: string;
  budget: keyof typeof scoringParams.budgetCeilingCents;
}

export type SuitabilityRating =
  | "sehr_gut_geeignet"
  | "geeignet"
  | "nach_pruefung_geeignet";

export interface ScoredBundle {
  product: Product;
  score: number;
  rating: SuitabilityRating;
  reasons: string[];
  openPoints: string[];
}

export interface ConfiguratorResult {
  recommendation: ScoredBundle | null;
  alternatives: ScoredBundle[];
  excluded: { product: Product; reason: string }[];
  accessoryIds: string[];
  storageRecommendation: {
    recommended: boolean;
    note: string;
    productIds: string[];
  };
  plzCheck: PlzCheckResult | null;
  consultationSuggested: boolean;
  consultationReasons: string[];
}

/**
 * Speicher, der ergänzend vorgeschlagen wird, wenn das empfohlene Set keinen
 * enthält. Artikelnummer, weil sie die fachliche Produkt-ID ist.
 * Vor dem Livegang über die Konfigurator-Regeln pflegbar machen.
 */
const STORAGE_UPSELL_SKU = "ANK-SB2-PRO";

const ratingLabels: Record<SuitabilityRating, string> = {
  sehr_gut_geeignet: "Sehr gut geeignet",
  geeignet: "Geeignet",
  nach_pruefung_geeignet: "Nach individueller Prüfung geeignet",
};

export function getRatingLabel(rating: SuitabilityRating): string {
  return ratingLabels[rating];
}

export function evaluateConfigurator(
  answers: ConfiguratorAnswers,
  bundles: Product[],
  /** Montagegebiete; ohne Angabe greifen die Beispieldaten aus src/data. */
  serviceAreas?: ServiceArea[],
): ConfiguratorResult {
  const w = scoringParams.weights;
  const availableArea = scoringParams.areaSqm[answers.area] ?? 6;
  const budgetCeiling = scoringParams.budgetCeilingCents[answers.budget] ?? null;

  const excluded: { product: Product; reason: string }[] = [];
  const scored: ScoredBundle[] = [];

  for (const product of bundles) {
    const bundle = product.bundle;
    if (!bundle) continue;

    // Hard exclusions with transparent reasons.
    if (!bundle.suitablePlacements.includes(answers.placement)) {
      excluded.push({
        product,
        reason: `Nicht für den Montageort „${placementLabel(answers.placement)}“ vorgesehen.`,
      });
      continue;
    }
    if (bundle.requiredAreaSqm > availableArea) {
      excluded.push({
        product,
        reason: `Benötigt ca. ${bundle.requiredAreaSqm} m² Fläche – mehr als die angegebene verfügbare Fläche.`,
      });
      continue;
    }
    if (budgetCeiling !== null && product.priceCents > budgetCeiling * 1.1) {
      excluded.push({
        product,
        reason: "Liegt deutlich über dem angegebenen Budget.",
      });
      continue;
    }

    let score = w.placementFit;
    const reasons: string[] = [
      `Für den Montageort „${placementLabel(answers.placement)}“ vorgesehen.`,
    ];
    const openPoints: string[] = [];
    let needsReview = false;

    // Budget fit.
    if (budgetCeiling === null || product.priceCents <= budgetCeiling) {
      score += w.budgetFit;
      if (budgetCeiling !== null) reasons.push("Liegt innerhalb Ihres Budgets.");
    } else {
      openPoints.push(
        "Der Preis liegt leicht über Ihrem angegebenen Budget – prüfen Sie, ob das für Sie passt.",
      );
    }

    // Consumption fit: larger systems for higher consumption.
    const big = bundle.modulePowerWpTotal >= 1500;
    if (
      (["hoch", "sehr_hoch"].includes(answers.consumption) && big) ||
      (["niedrig", "mittel"].includes(answers.consumption) && !big)
    ) {
      score += w.consumptionFit;
      reasons.push("Die Systemgröße passt zu Ihrem angegebenen Stromverbrauch.");
    } else if (["hoch", "sehr_hoch"].includes(answers.consumption) && !big) {
      reasons.push(
        "Ein Einstieg ist möglich – bei Ihrem Verbrauch kann sich später eine Erweiterung lohnen.",
      );
    }

    // Storage fit.
    if (answers.storage === "ja" && bundle.includesStorage) {
      score += w.storageFit;
      reasons.push("Enthält den gewünschten Speicher.");
    } else if (answers.storage === "nein" && !bundle.includesStorage) {
      score += w.storageFit;
    } else if (answers.storage === "ja" && !bundle.includesStorage) {
      openPoints.push("Ein Speicher ist nicht enthalten, kann aber ergänzt werden.");
    }

    // Usage time: evening consumption without storage → storage hint handled globally.
    if (
      answers.usage_time === "morgens_abends" &&
      !bundle.includesStorage &&
      answers.storage !== "nein"
    ) {
      openPoints.push(
        "Da Sie überwiegend morgens und abends Strom verbrauchen, kann ein Speicher sinnvoll sein.",
      );
    }

    // Orientation.
    if (answers.orientation === "nord") {
      score += w.orientationPenaltyNorth;
      needsReview = true;
      openPoints.push(
        "Eine Nordausrichtung reduziert den Ertrag deutlich – wir empfehlen eine individuelle Prüfung.",
      );
    } else if (answers.orientation === "unbekannt") {
      openPoints.push("Die Ausrichtung sollte vor dem Kauf geprüft werden.");
    } else if (["sued", "suedost_suedwest"].includes(answers.orientation)) {
      reasons.push("Die Ausrichtung Ihrer Fläche ist gut für Solarerträge geeignet.");
    }

    // Shading.
    if (answers.shading === "stark") {
      score += w.shadingPenaltyStrong;
      needsReview = true;
      openPoints.push(
        "Deutliche Verschattung sollte vor dem Kauf fachlich geprüft werden.",
      );
    } else if (answers.shading === "teilweise") {
      score += w.shadingPenaltyPartial;
      openPoints.push("Zeitweise Verschattung kann den Ertrag mindern.");
    }

    // Housing: rental situations need landlord/WEG clarification.
    if (["mietwohnung", "mehrfamilienhaus"].includes(answers.housing)) {
      openPoints.push(
        "Klären Sie bitte vorab, ob Zustimmungen (z. B. Vermietung oder Eigentümergemeinschaft) erforderlich sind.",
      );
    }

    // Mounting situation unknown → open point.
    if (answers.mounting === "unbekannt") {
      openPoints.push(
        "Die Befestigungssituation sollte vor der Bestellung geklärt werden – gerne per Foto über unsere Beratung.",
      );
    }

    const rating: SuitabilityRating = needsReview
      ? "nach_pruefung_geeignet"
      : score >= scoringParams.ratings.sehrGutMin
        ? "sehr_gut_geeignet"
        : score >= scoringParams.ratings.geeignetMin
          ? "geeignet"
          : "nach_pruefung_geeignet";

    scored.push({ product, score, rating, reasons, openPoints });
  }

  scored.sort((a, b) => b.score - a.score);
  const recommendation = scored[0] ?? null;
  const alternatives = scored.slice(1, 3);

  // Accessories: measuring device always useful; cable for balcony placements.
  const accessoryIds: string[] = [];
  if (recommendation) {
    accessoryIds.push(...recommendation.product.recommendedAccessories.slice(0, 3));
  }

  // Storage recommendation.
  const wantsOrUnsure = answers.storage === "ja" || answers.storage === "unsicher";
  const eveningUse = answers.usage_time === "morgens_abends";
  const storageRecommended =
    wantsOrUnsure || (eveningUse && answers.storage !== "nein");
  const storageRecommendation = {
    recommended: storageRecommended && !recommendation?.product.bundle?.includesStorage,
    note: storageRecommended
      ? eveningUse
        ? "Da Sie überwiegend morgens und abends Strom verbrauchen, kann ein Speicher helfen, mehr Ihres Solarstroms selbst zu nutzen. Ob er sich rechnet, hängt vom Einzelfall ab."
        : "Ein Speicher kann Ihren Eigenverbrauch erhöhen. Ob er sich rechnet, hängt vom Einzelfall ab – gerne beraten wir Sie dazu."
      : "Nach Ihren Angaben ist ein Speicher aktuell nicht erforderlich. Die empfohlenen Systeme lassen sich später erweitern.",
    productIds: storageRecommended ? [STORAGE_UPSELL_SKU] : [],
  };

  // PLZ / installation availability.
  const plzCheck =
    answers.installation !== "nein" && answers.plz
      ? checkInstallationPlz(answers.plz, serviceAreas)
      : null;

  // Consultation suggestion.
  const consultationReasons: string[] = [];
  if (!recommendation) {
    consultationReasons.push(
      "Auf Basis Ihrer Angaben konnten wir kein Set eindeutig empfehlen.",
    );
  }
  if (recommendation?.rating === "nach_pruefung_geeignet") {
    consultationReasons.push(
      "Ihre Angaben sprechen für eine individuelle Prüfung vor dem Kauf.",
    );
  }
  if (
    answers.orientation === "unbekannt" ||
    answers.shading === "unbekannt" ||
    answers.consumption === "unbekannt"
  ) {
    consultationReasons.push(
      "Einige Angaben waren noch unsicher – eine kurze Beratung schafft Klarheit.",
    );
  }

  return {
    recommendation,
    alternatives,
    excluded,
    accessoryIds,
    storageRecommendation,
    plzCheck,
    consultationSuggested: consultationReasons.length > 0,
    consultationReasons,
  };
}

function placementLabel(p: Placement): string {
  const labels: Record<Placement, string> = {
    balkon: "Balkon",
    fassade: "Fassade",
    flachdach: "Flachdach",
    schraegdach: "Schrägdach",
    garage: "Garage",
    terrasse: "Terrasse",
    garten: "Garten",
  };
  return labels[p];
}
