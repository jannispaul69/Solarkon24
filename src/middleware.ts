import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Erneuert die Supabase-Session bei jedem Request und schützt die geschlossenen
 * Bereiche. Die eigentliche Rollenprüfung passiert serverseitig in den Seiten
 * (src/lib/auth/roles.ts) — die Middleware prüft nur, ob überhaupt jemand
 * angemeldet ist.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Ohne Supabase-Konfiguration bleiben die geschützten Bereiche gesperrt,
  // damit sie nie versehentlich offen stehen.
  if (!url || !key) {
    if (pathname.startsWith("/admin") && pathname !== "/admin/anmelden") {
      return NextResponse.redirect(new URL("/admin/anmelden", request.url));
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdminArea = pathname.startsWith("/admin");
  const isAccountArea =
    pathname.startsWith("/konto") &&
    !pathname.startsWith("/konto/anmelden") &&
    !pathname.startsWith("/konto/registrieren");

  if (!user && (isAdminArea || isAccountArea)) {
    const target = isAdminArea ? "/admin/anmelden" : "/konto/anmelden";
    if (pathname !== target) {
      const loginUrl = new URL(target, request.url);
      loginUrl.searchParams.set("weiter", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/konto/:path*",
    "/passwort-reset/:path*",
    "/auth/:path*",
  ],
};
