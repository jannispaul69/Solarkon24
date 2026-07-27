import {
  serviceAreas,
  type ServiceArea,
  type ServiceAreaAvailability,
} from "@/data/service-areas";

export interface PlzCheckResult {
  status: ServiceAreaAvailability;
  area: ServiceArea | null;
  /** Customer-facing message — deliberately non-binding until reviewed. */
  message: string;
}

export function isValidPlz(plz: string): boolean {
  return /^\d{5}$/.test(plz.trim());
}

/**
 * Checks whether an installation referral can likely be offered for a PLZ.
 * Longest matching active prefix wins. The result is never a binding promise —
 * every request is reviewed individually.
 */
export function checkInstallationPlz(
  plz: string,
  areas: ServiceArea[] = serviceAreas,
): PlzCheckResult {
  const normalized = plz.trim();
  if (!isValidPlz(normalized)) {
    return {
      status: "nicht_verfuegbar",
      area: null,
      message: "Bitte geben Sie eine gültige fünfstellige Postleitzahl ein.",
    };
  }

  const match = areas
    .filter((a) => a.active && normalized.startsWith(a.plzPrefix))
    .sort((a, b) => b.plzPrefix.length - a.plzPrefix.length)[0];

  if (!match || match.availability === "nicht_verfuegbar") {
    return {
      status: "nicht_verfuegbar",
      area: match ?? null,
      message:
        "Montagevermittlung derzeit nicht direkt verfügbar. Der deutschlandweite Produktversand ist weiterhin möglich. Kontaktieren Sie uns gerne, damit wir prüfen können, ob wir Sie bei der Suche nach einer passenden Montagelösung unterstützen können.",
    };
  }

  if (match.availability === "pruefung_erforderlich") {
    return {
      status: "pruefung_erforderlich",
      area: match,
      message:
        "Ihre Region liegt am Rand unseres Montagegebietes. Wir prüfen Ihre Anfrage individuell und melden uns, ob wir Ihnen einen Montagepartner vermitteln können.",
    };
  }

  return {
    status: "verfuegbar",
    area: match,
    message:
      "Für Ihre Region können wir Ihnen voraussichtlich einen ausgewählten Montagepartner vermitteln. Auf Wunsch begleiten wir die Kommunikation und den weiteren Ablauf.",
  };
}
