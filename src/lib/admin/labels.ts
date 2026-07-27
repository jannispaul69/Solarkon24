import type { InstallationServiceType } from "@/data/partners";
import type { ShippingClassId } from "@/types/catalog";
import type { LeadType } from "@/types/records";

/** German display labels for internal enum values shown in the admin UI. */

export const leadTypeLabels: Record<LeadType, string> = {
  beratung: "Beratung",
  rueckruf: "Rückruf",
  konfigurator_ergebnis: "Konfigurator-Ergebnis",
  produktfrage: "Produktfrage",
  verfuegbarkeit: "Verfügbarkeit",
  termin: "Termin",
  newsletter: "Newsletter",
  ratgeber_download: "Ratgeber-Download",
};

export const leadStatusLabels = {
  neu: "Neu",
  in_bearbeitung: "In Bearbeitung",
  abgeschlossen: "Abgeschlossen",
} as const;

export const paymentStatusLabels = {
  offen: "Offen",
  bezahlt: "Bezahlt",
  fehlgeschlagen: "Fehlgeschlagen",
  erstattet: "Erstattet",
} as const;

export const shippingClassLabels: Record<ShippingClassId, string> = {
  paket: "Paket",
  paket_gross: "Großpaket",
  sperrgut: "Sperrgut",
  spedition: "Spedition",
};

export const serviceTypeLabels: Record<InstallationServiceType, string> = {
  balkongelaender: "Balkongeländer",
  fassade: "Fassade",
  flachdach: "Flachdach",
  schraegdach: "Schrägdach",
  garage: "Garage",
  terrasse: "Terrasse",
  speicherintegration: "Speicherintegration",
  elektrische_pruefung: "Elektrische Prüfung",
  sondermontage: "Sondermontage",
};

export const contractStatusLabels = {
  aktiv: "Aktiv",
  in_pruefung: "In Prüfung",
  beendet: "Beendet",
} as const;

export const privacyStatusLabels = {
  av_vertrag_liegt_vor: "AV-Vertrag liegt vor",
  in_klaerung: "In Klärung",
} as const;
