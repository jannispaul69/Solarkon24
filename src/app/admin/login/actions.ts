"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, deriveAdminToken } from "@/lib/admin/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export interface LoginState {
  error?: string;
}

export async function adminLogin(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(`admin-login:${ip}`, { limit: 5, windowMs: 300_000 }).allowed) {
    return { error: "Zu viele Anmeldeversuche. Bitte warten Sie einige Minuten." };
  }

  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) {
    return {
      error:
        "ADMIN_PASSWORD ist nicht gesetzt. Bitte tragen Sie das Passwort in .env.local ein (siehe .env.example).",
    };
  }

  const password = String(formData.get("password") ?? "");
  if (password !== configured) {
    return { error: "Das Passwort ist nicht korrekt." };
  }

  const token = await deriveAdminToken();
  if (!token) return { error: "Anmeldung derzeit nicht möglich." };

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
    path: "/",
  });

  redirect("/admin");
}

export async function adminLogout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
