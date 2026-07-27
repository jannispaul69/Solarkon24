/**
 * DEMO-DATEN — Montagegebiete (Postleitzahlbereiche).
 *
 * Diese PLZ-Bereiche für Bremen, das Bremer Umland, den Korridor bis Hamburg
 * und Hamburg sind BEISPIELDATEN. Sie müssen vor dem Livegang fachlich geprüft
 * und über den Adminbereich gepflegt werden. Das Modell entspricht der Tabelle
 * installation_service_areas in supabase/migrations.
 */

export type ServiceAreaAvailability =
  | "verfuegbar"
  | "pruefung_erforderlich"
  | "nicht_verfuegbar";

export interface ServiceArea {
  id: string;
  /** PLZ prefix — longest matching prefix wins (e.g. "28", "2872", "21"). */
  plzPrefix: string;
  place: string;
  region: string;
  active: boolean;
  availability: ServiceAreaAvailability;
  /** Default partner responsible for this area (installation_partners.id). */
  partnerId: string | null;
  maxTravelDistanceKm: number | null;
  possibleSurcharge: string | null;
  internalNotes: string | null;
  isDemo: true;
}

export const serviceAreas: ServiceArea[] = [
  {
    id: "area-hb-stadt",
    plzPrefix: "28",
    place: "Bremen und angrenzendes Umland",
    region: "Bremen",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-elektronord",
    maxTravelDistanceKm: 40,
    possibleSurcharge: null,
    internalNotes: "DEMO: Kerngebiet Bremen, Stadtgebiet + Achim/Weyhe (288xx).",
    isDemo: true,
  },
  {
    id: "area-hb-nord",
    plzPrefix: "277",
    place: "Delmenhorst / Landkreis Oldenburg",
    region: "Bremer Umland",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-elektronord",
    maxTravelDistanceKm: 50,
    possibleSurcharge: "Anfahrtspauschale möglich (Demo)",
    internalNotes: "DEMO: westliches Umland.",
    isDemo: true,
  },
  {
    id: "area-osterholz",
    plzPrefix: "2771",
    place: "Osterholz-Scharmbeck und Umgebung",
    region: "Bremer Umland",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-elektronord",
    maxTravelDistanceKm: 50,
    possibleSurcharge: null,
    internalNotes: "DEMO: nördliches Umland.",
    isDemo: true,
  },
  {
    id: "area-verden",
    plzPrefix: "273",
    place: "Verden / Achim-Land",
    region: "Korridor Bremen–Hamburg",
    active: true,
    availability: "pruefung_erforderlich",
    partnerId: "partner-elektronord",
    maxTravelDistanceKm: 60,
    possibleSurcharge: "Anfahrtspauschale möglich (Demo)",
    internalNotes: "DEMO: Randlage, Einzelfallprüfung.",
    isDemo: true,
  },
  {
    id: "area-rotenburg",
    plzPrefix: "2735",
    place: "Rotenburg (Wümme) / Sottrum",
    region: "Korridor Bremen–Hamburg",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 60,
    possibleSurcharge: null,
    internalNotes: "DEMO: Korridor entlang der A1.",
    isDemo: true,
  },
  {
    id: "area-zeven",
    plzPrefix: "274",
    place: "Zeven / Sittensen und Umgebung",
    region: "Korridor Bremen–Hamburg",
    active: true,
    availability: "pruefung_erforderlich",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 70,
    possibleSurcharge: "Anfahrtspauschale möglich (Demo)",
    internalNotes: "DEMO: Korridor, Einzelfallprüfung.",
    isDemo: true,
  },
  {
    id: "area-hh-sued",
    plzPrefix: "212",
    place: "Buchholz / Seevetal / Winsen",
    region: "Hamburg Süd / Korridor",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 40,
    possibleSurcharge: null,
    internalNotes: "DEMO: südliches Hamburger Umland.",
    isDemo: true,
  },
  {
    id: "area-hh-harburg",
    plzPrefix: "210",
    place: "Hamburg-Harburg und Umgebung",
    region: "Hamburg",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 35,
    possibleSurcharge: null,
    internalNotes: "DEMO: Hamburg Süd.",
    isDemo: true,
  },
  {
    id: "area-hh-mitte",
    plzPrefix: "20",
    place: "Hamburg (Stadtgebiet)",
    region: "Hamburg",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 35,
    possibleSurcharge: null,
    internalNotes: "DEMO: Hamburg Zentrum/West.",
    isDemo: true,
  },
  {
    id: "area-hh-ost",
    plzPrefix: "22",
    place: "Hamburg (Stadtgebiet Nord/Ost)",
    region: "Hamburg",
    active: true,
    availability: "verfuegbar",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 35,
    possibleSurcharge: null,
    internalNotes: "DEMO: Hamburg Nord/Ost.",
    isDemo: true,
  },
  {
    id: "area-hh-bergedorf",
    plzPrefix: "214",
    place: "Hamburg-Bergedorf / Geesthacht",
    region: "Hamburg",
    active: true,
    availability: "pruefung_erforderlich",
    partnerId: "partner-hansesolar",
    maxTravelDistanceKm: 45,
    possibleSurcharge: "Anfahrtspauschale möglich (Demo)",
    internalNotes: "DEMO: östlicher Rand, Einzelfallprüfung.",
    isDemo: true,
  },
];
