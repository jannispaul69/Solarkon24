"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canAccess, getSessionInfo } from "@/lib/auth/roles";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Pflege der Montagepartner.
 *
 * Interne Bewertungen und Notizen bleiben ausschließlich im Adminbereich.
 * Der Datenschutzstatus ist bewusst ein Pflichtfeld: Ohne dokumentierten
 * Auftragsverarbeitungsvertrag sollten keine Kundendaten an einen Partner
 * gehen (siehe docs/consent-management.md).
 */

export interface AdminActionState {
  error?: string;
  info?: string;
}

const partnerSchema = z.object({
  id: z.uuid(),
  companyName: z.string().trim().min(2, "Bitte geben Sie den Firmennamen an.").max(160),
  contactPerson: z.string().trim().max(120),
  email: z.email("Bitte geben Sie eine gültige E-Mail-Adresse an."),
  phone: z.string().trim().max(40),
  address: z.string().trim().max(200),
  website: z.string().trim().max(200),
  maxDistanceKm: z.union([z.coerce.number().int().min(0).max(500), z.literal("")]),
  capacityNote: z.string().trim().max(300),
  avgResponseTimeDays: z.union([z.coerce.number().int().min(0).max(90), z.literal("")]),
  internalQualityRating: z.union([z.coerce.number().int().min(1).max(5), z.literal("")]),
  contractStatus: z.enum(["aktiv", "in_pruefung", "beendet"]),
  privacyStatus: z.enum(["av_vertrag_liegt_vor", "in_klaerung"]),
  internalNotes: z.string().trim().max(1000),
  active: z.union([z.literal("on"), z.literal("")]).optional(),
});

export async function updatePartnerAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, roles } = await getSessionInfo();
  if (!user || !canAccess("partner", roles)) {
    return { error: "Keine Berechtigung." };
  }

  const parsed = partnerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const d = parsed.data;

  const supabase = await getSupabaseServerClient();

  const { data: before } = await supabase
    .from("installation_partners")
    .select("company_name, active, contract_status, privacy_status")
    .eq("id", d.id)
    .maybeSingle();
  if (!before) return { error: "Montagepartner nicht gefunden." };

  const { error } = await supabase
    .from("installation_partners")
    .update({
      company_name: d.companyName,
      contact_person: d.contactPerson || null,
      email: d.email,
      phone: d.phone || null,
      address: d.address || null,
      website: d.website || null,
      max_distance_km: d.maxDistanceKm === "" ? null : d.maxDistanceKm,
      capacity_note: d.capacityNote || null,
      avg_response_time_days:
        d.avgResponseTimeDays === "" ? null : d.avgResponseTimeDays,
      internal_quality_rating:
        d.internalQualityRating === "" ? null : d.internalQualityRating,
      contract_status: d.contractStatus,
      privacy_status: d.privacyStatus,
      internal_notes: d.internalNotes || null,
      active: d.active === "on",
    })
    .eq("id", d.id);

  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  const { error: auditError } = await supabase.from("audit_logs").insert({
    actor: user.email ?? user.id,
    action: "montagepartner_geaendert",
    entity: "installation_partners",
    entity_id: d.id,
    details: {
      name_vorher: before.company_name,
      name_nachher: d.companyName,
      aktiv_vorher: before.active,
      aktiv_nachher: d.active === "on",
      vertragsstatus_vorher: before.contract_status,
      vertragsstatus_nachher: d.contractStatus,
      datenschutz_vorher: before.privacy_status,
      datenschutz_nachher: d.privacyStatus,
    },
  });
  if (auditError) {
    console.error("Audit-Log fehlgeschlagen:", auditError.message);
  }

  revalidatePath("/admin/partner");
  revalidatePath("/admin/montagegebiete");

  return {
    info: auditError
      ? "Gespeichert (Protokollierung fehlgeschlagen — bitte prüfen)."
      : "Montagepartner gespeichert.",
  };
}

export async function createPartnerAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, roles } = await getSessionInfo();
  if (!user || !canAccess("partner", roles)) {
    return { error: "Keine Berechtigung." };
  }

  const parsed = partnerSchema
    .omit({ id: true })
    .extend({
      partnerNumber: z
        .string()
        .trim()
        .min(3, "Bitte vergeben Sie eine Partnernummer.")
        .max(40),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const d = parsed.data;

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from("installation_partners").insert({
    company_name: d.companyName,
    contact_person: d.contactPerson || null,
    email: d.email,
    phone: d.phone || null,
    address: d.address || null,
    website: d.website || null,
    partner_number: d.partnerNumber,
    max_distance_km: d.maxDistanceKm === "" ? null : d.maxDistanceKm,
    capacity_note: d.capacityNote || null,
    avg_response_time_days:
      d.avgResponseTimeDays === "" ? null : d.avgResponseTimeDays,
    internal_quality_rating:
      d.internalQualityRating === "" ? null : d.internalQualityRating,
    contract_status: d.contractStatus,
    privacy_status: d.privacyStatus,
    internal_notes: d.internalNotes || null,
    active: d.active === "on",
    is_demo: false,
  });

  if (error) {
    return {
      error: error.message.includes("duplicate")
        ? "Diese Partnernummer ist bereits vergeben."
        : `Anlegen fehlgeschlagen: ${error.message}`,
    };
  }

  await supabase.from("audit_logs").insert({
    actor: user.email ?? user.id,
    action: "montagepartner_angelegt",
    entity: "installation_partners",
    entity_id: d.partnerNumber,
    details: { firma: d.companyName },
  });

  revalidatePath("/admin/partner");
  return { info: "Montagepartner angelegt." };
}
