/**
 * Record types for transactional data (orders, requests, leads, …).
 * Column names are snake_case and mirror the Supabase schema in
 * supabase/migrations so the file-based dev store and Supabase stay
 * interchangeable (see src/lib/store).
 */

export type InstallationRequestStatus =
  | "neu"
  | "automatisch_vorgeprueft"
  | "manuelle_pruefung"
  | "infos_angefragt"
  | "infos_vollstaendig"
  | "gebiet_nicht_verfuegbar"
  | "partner_suche"
  | "partner_ausgewaehlt"
  | "datenweitergabe_freigegeben"
  | "an_partner_uebermittelt"
  | "partner_prueft"
  | "angebot_in_vorbereitung"
  | "angebot_erstellt"
  | "kunde_prueft_angebot"
  | "terminabstimmung"
  | "termin_vereinbart"
  | "montage_durchgefuehrt"
  | "abgeschlossen"
  | "storniert_kunde"
  | "abgelehnt_partner"
  | "nicht_umsetzbar"
  | "keine_rueckmeldung";

export const installationStatusLabels: Record<InstallationRequestStatus, string> =
  {
    neu: "Neu",
    automatisch_vorgeprueft: "Automatisch vorgeprüft",
    manuelle_pruefung: "Manuelle Prüfung erforderlich",
    infos_angefragt: "Weitere Informationen angefragt",
    infos_vollstaendig: "Informationen vollständig",
    gebiet_nicht_verfuegbar: "Montagegebiet nicht verfügbar",
    partner_suche: "Montagepartner wird gesucht",
    partner_ausgewaehlt: "Montagepartner ausgewählt",
    datenweitergabe_freigegeben: "Datenweitergabe freigegeben",
    an_partner_uebermittelt: "An Montagepartner übermittelt",
    partner_prueft: "Montagepartner prüft Anfrage",
    angebot_in_vorbereitung: "Angebot in Vorbereitung",
    angebot_erstellt: "Angebot erstellt",
    kunde_prueft_angebot: "Kunde prüft Angebot",
    terminabstimmung: "Terminabstimmung",
    termin_vereinbart: "Termin vereinbart",
    montage_durchgefuehrt: "Montage durchgeführt",
    abgeschlossen: "Abgeschlossen",
    storniert_kunde: "Vom Kunden storniert",
    abgelehnt_partner: "Vom Montagepartner abgelehnt",
    nicht_umsetzbar: "Nicht umsetzbar",
    keine_rueckmeldung: "Keine Rückmeldung",
  };

export interface ConsentSnapshot {
  version: string;
  text: string;
  granted_at: string;
  purpose: string;
  data_categories: string[];
}

export interface InstallationRequestRecord {
  id: string;
  created_at: string;
  updated_at: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  street: string;
  plz: string;
  city: string;
  object_type: string;
  ownership: string;
  placement: string;
  desired_system: string;
  ordered_product: string | null;
  order_number: string | null;
  existing_components: string | null;
  railing_type: string | null;
  mounting_height: string | null;
  power_outlet: string;
  preferred_period: string | null;
  contact_preference: string;
  message: string | null;
  photo_names: { category: string; filename: string }[];
  consent_contact: ConsentSnapshot;
  consent_partner_referral: ConsentSnapshot | null;
  /** Set when data was actually shared with the partner. */
  partner_data_shared_at: string | null;
  shared_by: string | null;
  status: InstallationRequestStatus;
  plz_check_status: string;
  service_area_id: string | null;
  partner_id: string | null;
  is_demo: boolean;
}

export interface StatusHistoryRecord {
  id: string;
  request_id: string;
  from_status: InstallationRequestStatus | null;
  to_status: InstallationRequestStatus;
  note: string | null;
  actor: string;
  created_at: string;
}

export type LeadType =
  | "beratung"
  | "rueckruf"
  | "konfigurator_ergebnis"
  | "produktfrage"
  | "verfuegbarkeit"
  | "termin"
  | "newsletter"
  | "ratgeber_download";

export interface LeadRecord {
  id: string;
  created_at: string;
  type: LeadType;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  source: string;
  product_id: string | null;
  configurator_summary: string | null;
  consent_contact: ConsentSnapshot | null;
  status: "neu" | "in_bearbeitung" | "abgeschlossen";
  internal_notes: string | null;
  assignee: string | null;
  is_demo: boolean;
}

export interface OrderItemRecord {
  product_id: string;
  variant_id: string | null;
  name: string;
  quantity: number;
  unit_price_cents: number;
}

export interface OrderRecord {
  id: string;
  created_at: string;
  order_number: string;
  /** Gesetzt, wenn die Bestellung im angemeldeten Zustand entstanden ist. */
  user_id: string | null;
  email: string | null;
  payment_provider: "stripe" | "demo";
  stripe_session_id: string | null;
  payment_status: "offen" | "bezahlt" | "fehlgeschlagen" | "erstattet";
  status: "neu" | "in_bearbeitung" | "versendet" | "abgeschlossen" | "storniert";
  currency: "eur";
  items: OrderItemRecord[];
  subtotal_cents: number;
  shipping_cents: number;
  discount_cents: number;
  total_cents: number;
  coupon_code: string | null;
  is_demo: boolean;
}

/** Processed webhook events — used for idempotent webhook handling. */
export interface PaymentEventRecord {
  id: string;
  type: string;
  processed_at: string;
}

export interface AuditLogRecord {
  id: string;
  created_at: string;
  actor: string;
  action: string;
  entity: string;
  entity_id: string;
  details: string | null;
}

export interface EmailOutboxRecord {
  id: string;
  created_at: string;
  to: string;
  subject: string;
  body: string;
  template: string;
  /** In development no real mails are sent — they are only logged here. */
  sent: boolean;
}
