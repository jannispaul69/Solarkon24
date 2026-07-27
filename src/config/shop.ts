/**
 * Central, typed shop configuration for Solarkon.
 *
 * All brand, company and business data that may change lives here.
 * Do NOT scatter these values across components — always import from this file.
 *
 * Placeholders in [BRACKETS] must be replaced before go-live
 * (see docs/go-live-checklist.md).
 */

export const shopConfig = {
  /** Brand */
  name: "Solarkon",
  claim: "Ihr passendes Solarsystem – einfach gefunden.",
  brandMeaning:
    "Der Name Solarkon ist eine Kombination aus „Solar“ und „Balkon“.",

  /** Company data — placeholders until real data is available */
  company: {
    legalName: "[UNTERNEHMENSNAME]",
    domain: "[DOMAIN]",
    address: "[ADRESSE]",
    email: "[E-MAIL]",
    phone: "[TELEFON]",
    vatId: "[UMSATZSTEUER_ID]",
    commercialRegister: "[HANDELSREGISTER]",
    management: "[GESCHÄFTSFÜHRUNG]",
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
     * prüfen: Solarkon vermittelt einen ausgewählten Montagepartner,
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
      text: "Ich willige ein, dass Solarkon meine für die Montageanfrage erforderlichen Kontaktdaten und Projektinformationen an einen ausgewählten Montagepartner weitergeben darf, damit dieser die Anfrage prüfen und mich kontaktieren kann.",
    },
    contact: {
      version: "2026-07-27.1",
      text: "Ich willige ein, dass Solarkon mich zur Bearbeitung meiner Anfrage per E-Mail oder Telefon kontaktieren darf.",
    },
  },

  /** Social / external — placeholders */
  social: {},
} as const;

export type ShopConfig = typeof shopConfig;
