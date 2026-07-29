import "server-only";
import { cache } from "react";
import { getSupabasePublicClient } from "@/lib/supabase/server";
import type { ServiceArea, ServiceAreaAvailability } from "@/data/service-areas";

/**
 * Montagegebiete aus der Datenbank.
 *
 * Die reine Prüflogik bleibt in service-area.ts (ohne Datenbankzugriff und
 * damit unit-testbar); dieses Modul liefert nur die Daten. Gepflegt werden
 * die Gebiete im Adminbereich.
 */
export const loadServiceAreas = cache(async (): Promise<ServiceArea[]> => {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("installation_service_areas")
    .select(
      "id, plz_prefix, place, region, active, availability, partner_id, max_travel_distance_km, possible_surcharge, internal_notes, is_demo",
    )
    .order("plz_prefix");

  if (error) {
    throw new Error(`Montagegebiete konnten nicht geladen werden: ${error.message}`);
  }

  return (data ?? []).map((a) => ({
    id: a.id as string,
    plzPrefix: a.plz_prefix as string,
    place: a.place as string,
    region: a.region as string,
    active: a.active as boolean,
    availability: a.availability as ServiceAreaAvailability,
    partnerId: (a.partner_id as string | null) ?? null,
    maxTravelDistanceKm: (a.max_travel_distance_km as number | null) ?? null,
    possibleSurcharge: (a.possible_surcharge as string | null) ?? null,
    internalNotes: (a.internal_notes as string | null) ?? null,
    isDemo: a.is_demo as true,
  }));
});
