import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Zielseite der Bestätigungs- und Passwort-Reset-Links aus den Supabase-Mails.
 * Der Token wird gegen eine Session eingetauscht, danach geht es weiter.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/konto";

  if (!tokenHash || !type) {
    return NextResponse.redirect(`${origin}/konto/anmelden?fehler=link`);
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });

  if (error) {
    return NextResponse.redirect(`${origin}/konto/anmelden?fehler=link`);
  }
  return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : "/konto"}`);
}
