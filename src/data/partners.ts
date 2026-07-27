/**
 * DEMO-DATEN — Montagepartner.
 *
 * Beide Partner sind frei erfundene Beispielfirmen für die Entwicklung.
 * Interne Qualitätsbewertungen sind nicht öffentlich sichtbar.
 */

export type InstallationServiceType =
  | "balkongelaender"
  | "fassade"
  | "flachdach"
  | "schraegdach"
  | "garage"
  | "terrasse"
  | "speicherintegration"
  | "elektrische_pruefung"
  | "sondermontage";

export interface InstallationPartner {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  website: string | null;
  partnerNumber: string;
  active: boolean;
  services: InstallationServiceType[];
  maxDistanceKm: number;
  /** Free-text capacity note, maintained by the Montage-Koordinator. */
  capacityNote: string;
  avgResponseTimeDays: number;
  /** Internal only — never shown publicly. */
  internalQualityRating: number;
  contractStatus: "aktiv" | "in_pruefung" | "beendet";
  privacyStatus: "av_vertrag_liegt_vor" | "in_klaerung";
  internalNotes: string;
  isDemo: true;
}

export const installationPartners: InstallationPartner[] = [
  {
    id: "partner-elektronord",
    companyName: "ElektroNord Montagen GmbH (Demo)",
    contactPerson: "M. Beispiel",
    email: "demo-partner-1@example.invalid",
    phone: "+49 421 0000000 (Demo)",
    address: "Beispielstraße 1, 28195 Bremen (Demo)",
    website: null,
    partnerNumber: "SK-P-0001",
    active: true,
    services: [
      "balkongelaender",
      "fassade",
      "flachdach",
      "elektrische_pruefung",
    ],
    maxDistanceKm: 60,
    capacityNote: "DEMO: ca. 4 Montagen pro Woche.",
    avgResponseTimeDays: 2,
    internalQualityRating: 4,
    contractStatus: "aktiv",
    privacyStatus: "av_vertrag_liegt_vor",
    internalNotes: "DEMO-Partner für Bremen und westliches Umland.",
    isDemo: true,
  },
  {
    id: "partner-hansesolar",
    companyName: "HanseSolar Technik (Demo)",
    contactPerson: "K. Muster",
    email: "demo-partner-2@example.invalid",
    phone: "+49 40 0000000 (Demo)",
    address: "Musterweg 2, 21217 Seevetal (Demo)",
    website: null,
    partnerNumber: "SK-P-0002",
    active: true,
    services: [
      "schraegdach",
      "flachdach",
      "garage",
      "terrasse",
      "speicherintegration",
      "elektrische_pruefung",
    ],
    maxDistanceKm: 70,
    capacityNote: "DEMO: ca. 3 Montagen pro Woche.",
    avgResponseTimeDays: 3,
    internalQualityRating: 5,
    contractStatus: "aktiv",
    privacyStatus: "av_vertrag_liegt_vor",
    internalNotes: "DEMO-Partner für Hamburg und den Korridor.",
    isDemo: true,
  },
];

export function getPartnerById(id: string): InstallationPartner | undefined {
  return installationPartners.find((p) => p.id === id);
}
