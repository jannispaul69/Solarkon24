"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { shopConfig } from "@/config/shop";
import { sendMail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getStore, newId, nowIso } from "@/lib/store";

const emailResultSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen an.").max(120),
  email: z.email("Bitte geben Sie eine gültige E-Mail-Adresse an."),
  summary: z.string().max(4000),
  consent: z.literal("on", {
    error: "Bitte stimmen Sie der Kontaktaufnahme zu.",
  }),
  website: z.string().max(0).optional(), // honeypot
});

export interface EmailResultState {
  ok: boolean;
  error?: string;
}

/** "Ergebnis per E-Mail erhalten" — stores a lead and sends the summary. */
export async function emailConfiguratorResult(
  _prev: EmailResultState,
  formData: FormData,
): Promise<EmailResultState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (
    !(await checkRateLimit(`konfig-mail:${ip}`, { limit: 5, windowMs: 60_000 }))
      .allowed
  ) {
    return { ok: false, error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." };
  }

  const parsed = emailResultSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const data = parsed.data;

  await getStore().insert("leads", {
    id: newId(),
    created_at: nowIso(),
    type: "konfigurator_ergebnis",
    name: data.name,
    email: data.email,
    phone: null,
    message: null,
    source: "konfigurator",
    product_id: null,
    configurator_summary: data.summary,
    consent_contact: {
      version: shopConfig.consent.contact.version,
      text: shopConfig.consent.contact.text,
      granted_at: nowIso(),
      purpose: "Zusendung des Konfigurationsergebnisses und Rückfragen",
      data_categories: ["Name", "E-Mail-Adresse", "Konfigurationsangaben"],
    },
    status: "neu",
    internal_notes: null,
    assignee: null,
    is_demo: false,
  });

  await sendMail(data.email, "konfigurator_ergebnis", {
    name: data.name,
    detail: data.summary,
  });

  return { ok: true };
}
