import "server-only";
import { cache } from "react";
import { getSupabasePublicClient } from "@/lib/supabase/server";
import type { InstallationPartner } from "@/data/partners";

/**
 * Montagepartner aus der Datenbank.
 *
 * Achtung: Interne Bewertungen und Notizen werden hier zwar geladen, dürfen
 * aber ausschließlich im Adminbereich angezeigt werden — nie auf der Website.
 */
export const loadPartners = cache(async (): Promise<InstallationPartner[]> => {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("installation_partners")
    .select(
      "id, company_name, contact_person, email, phone, address, website, partner_number, active, max_distance_km, capacity_note, avg_response_time_days, internal_quality_rating, contract_status, privacy_status, internal_notes, is_demo, installation_partner_services(service)",
    )
    .order("partner_number");

  if (error) {
    throw new Error(`Montagepartner konnten nicht geladen werden: ${error.message}`);
  }

  return (data ?? []).map((p) => ({
    id: p.id as string,
    companyName: p.company_name as string,
    contactPerson: (p.contact_person as string | null) ?? "",
    email: p.email as string,
    phone: (p.phone as string | null) ?? "",
    address: (p.address as string | null) ?? "",
    website: (p.website as string | null) ?? null,
    partnerNumber: p.partner_number as string,
    active: p.active as boolean,
    services: ((p.installation_partner_services as { service: string }[] | null) ?? []).map(
      (s) => s.service,
    ) as InstallationPartner["services"],
    maxDistanceKm: (p.max_distance_km as number | null) ?? 0,
    capacityNote: (p.capacity_note as string | null) ?? "",
    avgResponseTimeDays: (p.avg_response_time_days as number | null) ?? 0,
    internalQualityRating: (p.internal_quality_rating as number | null) ?? 0,
    contractStatus: p.contract_status as InstallationPartner["contractStatus"],
    privacyStatus: p.privacy_status as InstallationPartner["privacyStatus"],
    internalNotes: (p.internal_notes as string | null) ?? "",
    isDemo: p.is_demo as true,
  }));
});

export async function getPartnerByIdFromDb(
  id: string,
): Promise<InstallationPartner | undefined> {
  return (await loadPartners()).find((p) => p.id === id);
}
