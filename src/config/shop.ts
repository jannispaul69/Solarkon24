/**
 * Central, typed shop configuration.
 *
 * All brand, company and business data that may change lives here.
 * Do NOT scatter these values across components — always import from this file.
 *
 * Placeholders in [BRACKETS] must be replaced before go-live
 * (see docs/go-live-checklist.md).
 */

export const shopConfig = {
  /** Shop brand. The operating company is `company` below. */
  name: "Solarkon24",
  claim: "Ihr passendes Solarsystem – einfach gefunden.",
  brandMeaning:
    "Der Name Solarkon24 ist eine Kombination aus „Solar“ und „Balkon“.",

  /** Operating company (Betreiber des Shops). */
  company: {
    legalName: "HeatConcept Solutions GmbH",
    street: "Hanns-Hoerbiger-Straße 11",
    postalCode: "29664",
    city: "Walsrode",
    /** Single-line address for compact display. */
    address: "Hanns-Hoerbiger-Straße 11, 29664 Walsrode",
    domain: "heatconcept-solutions.de",
    email: "info@heatconcept-solutions.de",
    phone: "0173 7136673",
    /**
     * OFFEN: Für das Impressum ist zusätzlich das Registergericht
     * erforderlich (§ 5 Abs. 1 Nr. 4 DDG). Bitte ergänzen.
     */
    commercialRegister: "HRB 213597",
    registerCourt: "[REGISTERGERICHT]",
    /**
     * OFFEN: Umsatzsteuer-Identifikationsnummer (Format DE…).
     * Die vom Auftraggeber gelieferte Nummer 41 201 064 10 ist eine
     * persönliche Steuer-Identifikationsnummer und wird bewusst NICHT
     * veröffentlicht — sie gehört nicht ins Impressum.
     */
    vatId: "[UMSATZSTEUER_ID]",
    management: "Patrik Lampa",
    /** Verantwortlich i. S. d. § 18 Abs. 2 MStV (löst § 55 Abs. 2 RStV ab). */
    contentResponsible: "Patrik Lampa",
  },

  /** Base URL used for canonical URLs, sitemap and structured data. */
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",

  /** Commerce */
  currency: "EUR",
  locale: "de-DE",
  shippingCountry: "Deutschland",
  /** Default German VAT rate in percent. Editable per product later via admin. */
  defaultVatRate: 19,

  /** Installation service region (managed in detail via service areas). */
  installation: {
    regionLabel: "Bremen, Bremer Umland und der Korridor bis Hamburg",
    /**
     * Contract model for installation referrals.
     *
     * GESCHÄFTLICHE ANNAHME — vor dem Livegang rechtlich und organisatorisch
     * prüfen: Solarkon24 vermittelt einen ausgewählten Montagepartner,
     * unterstützt die Kommunikation und begleitet den Prozess. Der
     * Montagevertrag kommt grundsätzlich zwischen dem Kunden und dem
     * Montagepartner zustande, sofern später keine andere vertragliche
     * Regelung festgelegt wird.
     */
    contractModel: "vermittlung_mit_begleitung" as
      | "direktbeauftragung"
      | "nur_vermittlung"
      | "vermittlung_mit_begleitung"
      | "angebotseinholung"
      | "individuell",
  },

  /** Consent text versions — bump the version when the wording changes. */
  consent: {
    partnerReferral: {
      version: "2026-07-27.1",
      text: "Ich willige ein, dass Solarkon24 meine für die Montageanfrage erforderlichen Kontaktdaten und Projektinformationen an einen ausgewählten Montagepartner weitergeben darf, damit dieser die Anfrage prüfen und mich kontaktieren kann.",
    },
    contact: {
      version: "2026-07-27.1",
      text: "Ich willige ein, dass Solarkon24 mich zur Bearbeitung meiner Anfrage per E-Mail oder Telefon kontaktieren darf.",
    },
  },

  /** Social / external — placeholders */
  social: {},
} as const;

export type ShopConfig = typeof shopConfig;
