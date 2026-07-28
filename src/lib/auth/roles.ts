import "server-only";
import type { User } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/** Rollen des Adminbereichs (entspricht public.roles). */
export type RoleName =
  | "administrator"
  | "shop_manager"
  | "kundenservice"
  | "montage_koordinator"
  | "redakteur";

export const roleLabels: Record<RoleName, string> = {
  administrator: "Administrator",
  shop_manager: "Shop-Manager",
  kundenservice: "Kundenservice",
  montage_koordinator: "Montage-Koordinator",
  redakteur: "Redakteur",
};

export interface SessionInfo {
  user: User | null;
  roles: RoleName[];
}

/** Aktuelle Session inklusive zugewiesener Rollen. */
export async function getSessionInfo(): Promise<SessionInfo> {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, roles: [] };

  const { data } = await supabase
    .from("user_roles")
    .select("roles(name)")
    .eq("user_id", user.id);

  const roles = (data ?? [])
    .map((r) => (r.roles as unknown as { name: RoleName } | null)?.name)
    .filter((n): n is RoleName => Boolean(n));

  return { user, roles };
}

/** Mitarbeitende haben mindestens eine Rolle. */
export function isStaff(roles: RoleName[]): boolean {
  return roles.length > 0;
}

/**
 * Welche Rollen einen Bereich öffnen dürfen. Der Administrator sieht alles.
 */
export const areaAccess = {
  dashboard: ["administrator", "shop_manager", "kundenservice", "montage_koordinator", "redakteur"],
  bestellungen: ["administrator", "shop_manager", "kundenservice"],
  produkte: ["administrator", "shop_manager"],
  leads: ["administrator", "kundenservice", "shop_manager"],
  montage: ["administrator", "montage_koordinator", "kundenservice"],
  partner: ["administrator", "montage_koordinator"],
  gebiete: ["administrator", "montage_koordinator"],
  postausgang: ["administrator", "kundenservice", "montage_koordinator"],
} as const satisfies Record<string, readonly RoleName[]>;

export type AdminArea = keyof typeof areaAccess;

export function canAccess(area: AdminArea, roles: RoleName[]): boolean {
  if (roles.includes("administrator")) return true;
  return roles.some((r) => (areaAccess[area] as readonly RoleName[]).includes(r));
}
