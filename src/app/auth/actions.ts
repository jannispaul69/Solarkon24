"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Authentifizierung über Supabase Auth. Alle Eingaben werden serverseitig
 * validiert; Fehlermeldungen bleiben bewusst allgemein, damit sie nicht
 * verraten, ob eine E-Mail-Adresse registriert ist.
 */

export interface AuthState {
  error?: string;
  info?: string;
}

const emailSchema = z.email("Bitte geben Sie eine gültige E-Mail-Adresse an.");
const passwordSchema = z
  .string()
  .min(10, "Das Passwort muss mindestens 10 Zeichen lang sein.")
  .max(200);

async function limitOrFail(bucket: string): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const { allowed: ok } = await checkRateLimit(`${bucket}:${ip}`, {
    limit: 8,
    windowMs: 300_000,
  });
  return ok ? null : "Zu viele Versuche. Bitte warten Sie einige Minuten.";
}

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const limited = await limitOrFail("register");
  if (limited) return { error: limited };

  const parsed = z
    .object({
      firstName: z.string().trim().min(2, "Bitte geben Sie Ihren Vornamen an.").max(80),
      lastName: z.string().trim().min(2, "Bitte geben Sie Ihren Nachnamen an.").max(80),
      email: emailSchema,
      password: passwordSchema,
      consent: z.literal("on", {
        error: "Bitte bestätigen Sie die Datenschutzhinweise.",
      }),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${await siteOrigin()}/auth/confirm`,
      data: {
        first_name: parsed.data.firstName,
        last_name: parsed.data.lastName,
      },
    },
  });

  if (error) {
    return {
      error:
        "Die Registrierung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.",
    };
  }

  return {
    info: "Fast geschafft: Wir haben Ihnen eine E-Mail zur Bestätigung Ihrer Adresse geschickt.",
  };
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const limited = await limitOrFail("login");
  if (limited) return { error: limited };

  const parsed = z
    .object({
      email: emailSchema,
      password: z.string().min(1, "Bitte geben Sie Ihr Passwort ein."),
      next: z.string().optional(),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: "E-Mail-Adresse oder Passwort ist nicht korrekt." };
  }

  const next = parsed.data.next;
  redirect(next && next.startsWith("/") ? next : "/konto");
}

export async function logoutAction(): Promise<void> {
  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordResetAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const limited = await limitOrFail("reset");
  if (limited) return { error: limited };

  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { error: "Bitte geben Sie eine gültige E-Mail-Adresse an." };
  }

  const supabase = await getSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/konto/passwort`,
  });

  // Immer dieselbe Antwort, um keine registrierten Adressen preiszugeben.
  return {
    info: "Falls ein Konto zu dieser Adresse existiert, haben wir Ihnen einen Link zum Zurücksetzen geschickt.",
  };
}

export async function updatePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = passwordSchema.safeParse(formData.get("password"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ungültiges Passwort." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) {
    return { error: "Das Passwort konnte nicht geändert werden." };
  }
  return { info: "Ihr Passwort wurde geändert." };
}

export async function updateProfileAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = z
    .object({
      firstName: z.string().trim().max(80),
      lastName: z.string().trim().max(80),
      phone: z.string().trim().max(40),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: "Bitte prüfen Sie Ihre Eingaben." };
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Bitte melden Sie sich an." };

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: parsed.data.firstName || null,
      last_name: parsed.data.lastName || null,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (error) return { error: "Die Daten konnten nicht gespeichert werden." };

  revalidatePath("/konto/profil");
  return { info: "Ihre Daten wurden gespeichert." };
}

export async function saveAddressAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = z
    .object({
      kind: z.enum(["liefer", "rechnung"]),
      firstName: z.string().trim().min(2, "Bitte geben Sie einen Vornamen an.").max(80),
      lastName: z.string().trim().min(2, "Bitte geben Sie einen Nachnamen an.").max(80),
      street: z.string().trim().min(3, "Bitte geben Sie Straße und Hausnummer an.").max(120),
      postalCode: z.string().regex(/^\d{5}$/, "Bitte geben Sie eine gültige Postleitzahl ein."),
      city: z.string().trim().min(2, "Bitte geben Sie einen Ort an.").max(80),
    })
    .safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben." };
  }

  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Bitte melden Sie sich an." };

  const { error } = await supabase.from("addresses").insert({
    user_id: user.id,
    kind: parsed.data.kind,
    first_name: parsed.data.firstName,
    last_name: parsed.data.lastName,
    street: parsed.data.street,
    postal_code: parsed.data.postalCode,
    city: parsed.data.city,
  });

  if (error) return { error: "Die Adresse konnte nicht gespeichert werden." };

  revalidatePath("/konto/adressen");
  return { info: "Adresse gespeichert." };
}

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await getSupabaseServerClient();
  await supabase.from("addresses").delete().eq("id", id);
  revalidatePath("/konto/adressen");
}
