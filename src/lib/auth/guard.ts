import "server-only";
import { redirect } from "next/navigation";
import {
  canAccess,
  getSessionInfo,
  type AdminArea,
  type RoleName,
} from "@/lib/auth/roles";

/**
 * Seitenschutz für den Adminbereich: prüft Anmeldung UND Rolle.
 * Jede Adminseite ruft diese Funktion auf, damit der Schutz nicht allein an
 * der Navigation oder der Middleware hängt.
 */
export async function requireArea(area: AdminArea): Promise<{
  roles: RoleName[];
  email: string;
}> {
  const { user, roles } = await getSessionInfo();
  if (!user) redirect("/admin/anmelden");
  if (!canAccess(area, roles)) redirect("/admin");
  return { roles, email: user.email ?? "" };
}
