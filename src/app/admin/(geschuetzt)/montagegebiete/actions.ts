"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canAccess, getSessionInfo } from "@/lib/auth/roles";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Pflege der Montagegebiete.
 *
 * Geschrieben wird mit der Session der angemeldeten Person, sodass Row Level
 * Security zusätzlich zur Seitenprüfung greift. Änderungen landen im
 * Audit-Log — Montagegebiete steuern, wem wir eine Vermittlung in Aussicht
 * stellen, das muss nachvollziehbar bleiben.
 */

export interface AdminActionState {
  error?: string;
  info?: string;
}

const areaSchema = z.object({
  id: z.uuid(),
  plzPrefix: z
    .string()
    .trim()
    .regex(/^\d{1,5}$/, "Das PLZ-Präfix besteht aus 1 bis 5 Ziffern."),
  place: z.string().trim().min(2, "Bitte geben Sie Ort oder Gebiet an.").max(120),
  region: z.string().trim().min(2, "Bitte geben Sie die Region an.").max(120),
  availability: z.enum([
    "verfuegbar",
    "pruefung_erforderlich",
    "nicht_verfuegbar",
  ]),
  partnerId: z.string().trim(),
  maxTravelDistanceKm: z.union([z.coerce.number().int().min(0).max(500), z.literal("")]),
  possibleSurcharge: z.string().trim().max(200),
  internalNotes: z.string().trim().max(1000),
  active: z.union([z.literal("on"), z.literal("")]).optional(),
});

export async function updateServiceAreaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, roles } = await getSessionInfo();
  if (!user || !canAccess("gebiete", roles)) {
    return { error: "Keine Berechtigung." };
  }

  const parsed = areaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const d = parsed.data;

  const supabase = await getSupabaseServerClient();

  const { data: before } = await supabase
    .from("installation_service_areas")
    .select("plz_prefix, availability, active, partner_id")
    .eq("id", d.id)
    .maybeSingle();
  if (!before) return { error: "Montagegebiet nicht gefunden." };

  const { error } = await supabase
    .from("installation_service_areas")
    .update({
      plz_prefix: d.plzPrefix,
      place: d.place,
      region: d.region,
      availability: d.availability,
      partner_id: d.partnerId || null,
      max_travel_distance_km:
        d.maxTravelDistanceKm === "" ? null : d.maxTravelDistanceKm,
      possible_surcharge: d.possibleSurcharge || null,
      internal_notes: d.internalNotes || null,
      active: d.active === "on",
    })
    .eq("id", d.id);

  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  const { error: auditError } = await supabase.from("audit_logs").insert({
    actor: user.email ?? user.id,
    action: "montagegebiet_geaendert",
    entity: "installation_service_areas",
    entity_id: d.id,
    details: {
      plz_vorher: before.plz_prefix,
      plz_nachher: d.plzPrefix,
      verfuegbarkeit_vorher: before.availability,
      verfuegbarkeit_nachher: d.availability,
      aktiv_vorher: before.active,
      aktiv_nachher: d.active === "on",
    },
  });
  if (auditError) {
    console.error("Audit-Log fehlgeschlagen:", auditError.message);
  }

  revalidatePath("/admin/montagegebiete");
  revalidatePath("/montage");

  return {
    info: auditError
      ? "Gespeichert (Protokollierung fehlgeschlagen — bitte prüfen)."
      : "Montagegebiet gespeichert.",
  };
}

const newAreaSchema = areaSchema.omit({ id: true });

export async function createServiceAreaAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, roles } = await getSessionInfo();
  if (!user || !canAccess("gebiete", roles)) {
    return { error: "Keine Berechtigung." };
  }

  const parsed = newAreaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const d = parsed.data;

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.from("installation_service_areas").insert({
    plz_prefix: d.plzPrefix,
    place: d.place,
    region: d.region,
    availability: d.availability,
    partner_id: d.partnerId || null,
    max_travel_distance_km:
      d.maxTravelDistanceKm === "" ? null : d.maxTravelDistanceKm,
    possible_surcharge: d.possibleSurcharge || null,
    internal_notes: d.internalNotes || null,
    active: d.active === "on",
    is_demo: false,
  });

  if (error) {
    return {
      error: error.message.includes("duplicate")
        ? "Für dieses PLZ-Präfix und diese Region gibt es bereits einen Eintrag."
        : `Anlegen fehlgeschlagen: ${error.message}`,
    };
  }

  await supabase.from("audit_logs").insert({
    actor: user.email ?? user.id,
    action: "montagegebiet_angelegt",
    entity: "installation_service_areas",
    entity_id: d.plzPrefix,
    details: { ort: d.place, region: d.region, verfuegbarkeit: d.availability },
  });

  revalidatePath("/admin/montagegebiete");
  revalidatePath("/montage");
  return { info: "Montagegebiet angelegt." };
}
