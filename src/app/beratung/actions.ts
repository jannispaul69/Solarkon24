"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { shopConfig } from "@/config/shop";
import { sendMail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getStore, newId, nowIso } from "@/lib/store";
import type { LeadType } from "@/types/records";

const leadSchema = z.object({
  type: z.enum(["beratung", "rueckruf", "produktfrage", "verfuegbarkeit", "termin"]),
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen an.").max(120),
  email: z.email("Bitte geben Sie eine gültige E-Mail-Adresse an."),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  productId: z.string().trim().max(80).optional().or(z.literal("")),
  source: z.string().trim().max(80).optional().or(z.literal("")),
  consent: z.literal("on", {
    error: "Bitte stimmen Sie der Kontaktaufnahme zu.",
  }),
  website: z.string().max(0).optional(), // honeypot
});

export interface LeadFormState {
  ok: boolean;
  error?: string;
}

export async function createLead(
  _prev: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (
    !(await checkRateLimit(`lead:${ip}`, { limit: 5, windowMs: 300_000 }))
      .allowed
  ) {
    return { ok: false, error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." };
  }

  const parsed = leadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const data = parsed.data;

  const phoneRequired = data.type === "rueckruf" || data.type === "termin";
  if (phoneRequired && !data.phone) {
    return {
      ok: false,
      error: "Für einen Rückruf oder Termin benötigen wir Ihre Telefonnummer.",
    };
  }

  await getStore().insert("leads", {
    id: newId(),
    created_at: nowIso(),
    type: data.type as LeadType,
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message || null,
    source: data.source || "beratung",
    product_id: data.productId || null,
    configurator_summary: null,
    consent_contact: {
      version: shopConfig.consent.contact.version,
      text: shopConfig.consent.contact.text,
      granted_at: nowIso(),
      purpose: "Bearbeitung der Beratungsanfrage",
      data_categories: ["Name", "E-Mail-Adresse", "Telefonnummer", "Nachricht"],
    },
    status: "neu",
    internal_notes: null,
    assignee: null,
    is_demo: false,
  });

  await sendMail(data.email, "beratung_bestaetigung", { name: data.name });

  return { ok: true };
}
