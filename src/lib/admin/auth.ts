/**
 * Minimal admin auth for the MVP: one password via ADMIN_PASSWORD env,
 * session cookie carries a SHA-256 token derived from it. Edge-safe (Web
 * Crypto only) so the same code runs in middleware and server actions.
 *
 * Phase 2 replaces this with Supabase Auth + the roles/user_roles tables
 * (Administrator, Shop-Manager, Kundenservice, Montage-Koordinator,
 * Redakteur) — see docs/security-checklist.md.
 */

export const ADMIN_COOKIE = "sk_admin";

export async function deriveAdminToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  const data = new TextEncoder().encode(`solarkon-admin-v1:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function isValidAdminToken(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  const expected = await deriveAdminToken();
  return expected !== null && token === expected;
}
