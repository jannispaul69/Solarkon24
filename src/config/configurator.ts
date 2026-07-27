/**
 * Configurator questions, options and scoring parameters.
 *
 * This is the central configuration layer (spec §13) — the UI renders from
 * this structure and the engine (src/lib/configurator/engine.ts) evaluates
 * against it. Values are DEMO defaults; thresholds that influence
 * recommendations must become admin-editable before go-live (they are
 * intentionally collected in `scoringParams`, not scattered in code).
 */

export type ConfiguratorQuestionId =
  | "placement"
  | "housing"
  | "area"
  | "orientation"
  | "shading"
  | "mounting"
  | "consumption"
  | "usage_time"
  | "storage"
  | "installation"
  | "plz"
  | "budget";

export interface ConfiguratorOption {
  value: string;
  label: string;
  hint?: string;
}

export interface ConfiguratorQuestion {
  id: ConfiguratorQuestionId;
  title: string;
  help?: string;
  type: "single" | "plz";
  options?: ConfiguratorOption[];
  /** Only shown when a previous answer matches. */
  showIf?: { questionId: ConfiguratorQuestionId; values: string[] };
  optional?: boolean;
}

export const configuratorQuestions: ConfiguratorQuestion[] = [
  {
    id: "placement",
    title: "Wo soll das System installiert werden?",
    type: "single",
    options: [
      { value: "balkon", label: "Balkon" },
      { value: "fassade", label: "Fassade" },
      { value: "flachdach", label: "Flachdach" },
      { value: "schraegdach", label: "Schrägdach" },
      { value: "garage", label: "Garage" },
      { value: "terrasse", label: "Terrasse" },
      { value: "garten", label: "Garten" },
    ],
  },
  {
    id: "housing",
    title: "Um welche Wohnsituation handelt es sich?",
    type: "single",
    options: [
      { value: "mietwohnung", label: "Mietwohnung" },
      { value: "eigentumswohnung", label: "Eigentumswohnung" },
      { value: "einfamilienhaus", label: "Einfamilienhaus" },
      { value: "mehrfamilienhaus", label: "Mehrfamilienhaus" },
      { value: "anderes", label: "Anderes Objekt" },
    ],
  },
  {
    id: "area",
    title: "Wie viel Fläche ist ungefähr verfügbar?",
    help: "Eine grobe Schätzung reicht – ein Standardmodul benötigt etwa 2 m².",
    type: "single",
    options: [
      { value: "klein", label: "Bis ca. 3 m²", hint: "z. B. kleines Balkongeländer" },
      { value: "mittel", label: "Ca. 3–6 m²", hint: "z. B. großer Balkon" },
      { value: "gross", label: "Ca. 6–12 m²", hint: "z. B. Garagendach" },
      { value: "sehr_gross", label: "Mehr als 12 m²", hint: "z. B. Hausdach, Garten" },
    ],
  },
  {
    id: "orientation",
    title: "Wie ist die Fläche ausgerichtet?",
    type: "single",
    options: [
      { value: "sued", label: "Süden" },
      { value: "suedost_suedwest", label: "Südosten oder Südwesten" },
      { value: "ost_west", label: "Osten oder Westen" },
      { value: "nord", label: "Norden" },
      { value: "unbekannt", label: "Weiß ich nicht" },
    ],
  },
  {
    id: "shading",
    title: "Gibt es zeitweise Verschattung?",
    help: "Zum Beispiel durch Bäume, Nachbargebäude oder einen Balkon darüber.",
    type: "single",
    options: [
      { value: "nein", label: "Nein, weitgehend frei" },
      { value: "teilweise", label: "Ja, zeitweise" },
      { value: "stark", label: "Ja, deutlich" },
      { value: "unbekannt", label: "Weiß ich nicht" },
    ],
  },
  {
    id: "mounting",
    title: "Welche Befestigung bzw. welches Geländer ist vorhanden?",
    type: "single",
    showIf: { questionId: "placement", values: ["balkon", "fassade"] },
    options: [
      { value: "gelaender_rund", label: "Rundes Geländer" },
      { value: "gelaender_eckig", label: "Eckiges Geländer" },
      { value: "gelaender_gitter", label: "Gitterstab-Geländer" },
      { value: "betonbruestung", label: "Betonbrüstung / massive Brüstung" },
      { value: "wand", label: "Wandmontage geplant" },
      { value: "unbekannt", label: "Weiß ich nicht" },
    ],
  },
  {
    id: "consumption",
    title: "Wie hoch ist ungefähr Ihr jährlicher Stromverbrauch?",
    help: "Sie finden den Wert auf Ihrer letzten Stromrechnung.",
    type: "single",
    options: [
      { value: "niedrig", label: "Bis ca. 1.500 kWh", hint: "1-Personen-Haushalt" },
      { value: "mittel", label: "Ca. 1.500–3.000 kWh", hint: "2–3 Personen" },
      { value: "hoch", label: "Ca. 3.000–4.500 kWh", hint: "3–4 Personen" },
      { value: "sehr_hoch", label: "Mehr als 4.500 kWh", hint: "große Haushalte" },
      { value: "unbekannt", label: "Weiß ich nicht" },
    ],
  },
  {
    id: "usage_time",
    title: "Wann verbrauchen Sie überwiegend Strom?",
    type: "single",
    options: [
      { value: "tagsueber", label: "Überwiegend tagsüber" },
      { value: "morgens_abends", label: "Morgens und abends" },
      { value: "gleichmaessig", label: "Relativ gleichmäßig" },
      { value: "unbekannt", label: "Weiß ich nicht" },
    ],
  },
  {
    id: "storage",
    title: "Ist ein Speicher gewünscht?",
    help: "Ein Speicher bewahrt tagsüber erzeugten Strom für die Abendstunden auf.",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nein", label: "Nein" },
      { value: "unsicher", label: "Noch unsicher" },
    ],
  },
  {
    id: "installation",
    title: "Ist eine Montage durch einen Fachbetrieb gewünscht?",
    type: "single",
    options: [
      { value: "ja", label: "Ja, Montage gewünscht" },
      { value: "nein", label: "Nein, ich montiere selbst" },
      { value: "unsicher", label: "Noch unsicher" },
    ],
  },
  {
    id: "plz",
    title: "Wie lautet die Postleitzahl des Installationsortes?",
    help: "Damit prüfen wir, ob wir Ihnen einen Montagepartner vermitteln können.",
    type: "plz",
    showIf: { questionId: "installation", values: ["ja", "unsicher"] },
  },
  {
    id: "budget",
    title: "Wie hoch ist ungefähr Ihr Budget?",
    type: "single",
    options: [
      { value: "bis_750", label: "Bis ca. 750 €" },
      { value: "bis_1500", label: "Ca. 750–1.500 €" },
      { value: "bis_3000", label: "Ca. 1.500–3.000 €" },
      { value: "ueber_3000", label: "Mehr als 3.000 €" },
      { value: "offen", label: "Noch offen" },
    ],
  },
];

/**
 * Scoring parameters (DEMO). These drive the engine and are the values that
 * must become editable in the admin area — no legally or technically binding
 * thresholds are hard-coded elsewhere.
 */
export const scoringParams = {
  budgetCeilingCents: {
    bis_750: 75000,
    bis_1500: 150000,
    bis_3000: 300000,
    ueber_3000: null as number | null,
    offen: null as number | null,
  },
  areaSqm: {
    klein: 3,
    mittel: 6,
    gross: 12,
    sehr_gross: 30,
  },
  /** Score weights — relative, unitless. */
  weights: {
    placementFit: 40,
    budgetFit: 15,
    consumptionFit: 15,
    storageFit: 15,
    orientationPenaltyNorth: -15,
    shadingPenaltyStrong: -15,
    shadingPenaltyPartial: -5,
  },
  /** Rating thresholds on the normalized score. */
  ratings: {
    sehrGutMin: 60,
    geeignetMin: 35,
  },
};
