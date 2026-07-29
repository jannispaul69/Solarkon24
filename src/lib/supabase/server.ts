import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase-Client für Server Components, Server Actions und Route Handler.
 * Die Session liegt in HttpOnly-Cookies; gelesen wird ausschließlich mit dem
 * öffentlichen Schlüssel, sodass immer Row Level Security greift.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // In Server Components ist Schreiben nicht erlaubt — die
            // Middleware erneuert die Session stattdessen.
          }
        },
      },
    },
  );
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/**
 * Sessionfreier Client für öffentliche Leseabfragen (Katalog, Kategorien).
 *
 * Ohne Cookie-Zugriff bleiben die Katalogseiten statisch erzeugbar und
 * können per ISR aktualisiert werden. Es greift weiterhin Row Level
 * Security für die anonyme Rolle.
 */
export function getSupabasePublicClient(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
