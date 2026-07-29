import "server-only";
import { getSupabasePublicClient } from "@/lib/supabase/server";

/**
 * Rate Limiting für öffentliche Formulare.
 *
 * Gezählt wird in der Datenbank (Funktion `check_rate_limit`), damit das Limit
 * auch dann greift, wenn die Anwendung auf mehreren Instanzen läuft — auf
 * Vercel ist das der Normalfall.
 *
 * Ist Supabase nicht konfiguriert (lokale Entwicklung ohne Datenbank), zählt
 * ein Speicher-Fallback pro Prozess. Fällt die Datenbank aus, wird der Zugriff
 * zugelassen: Ein Ausfall der Zählung darf den Shop nicht lahmlegen.
 */

export interface RateLimitOptions {
  /** Erlaubte Zugriffe pro Zeitfenster. */
  limit: number;
  /** Länge des Zeitfensters in Millisekunden. */
  windowMs: number;
}

const buckets = new Map<string, number[]>();

function checkInMemory(
  key: string,
  { limit, windowMs }: RateLimitOptions,
): boolean {
  const now = Date.now();
  const timestamps = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    buckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  buckets.set(key, timestamps);
  return true;
}

export async function checkRateLimit(
  key: string,
  options: RateLimitOptions,
): Promise<{ allowed: boolean }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return { allowed: checkInMemory(key, options) };
  }

  try {
    const supabase = getSupabasePublicClient();
    const { data, error } = await supabase.rpc("check_rate_limit", {
      p_bucket: key,
      p_limit: options.limit,
      p_window_seconds: Math.ceil(options.windowMs / 1000),
    });

    if (error) {
      console.error("Rate Limit konnte nicht geprüft werden:", error.message);
      return { allowed: true };
    }
    return { allowed: data === true };
  } catch (err) {
    console.error("Rate Limit konnte nicht geprüft werden:", err);
    return { allowed: true };
  }
}
