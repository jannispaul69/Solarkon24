"use server";

import { promises as fs } from "fs";
import path from "path";
import { headers } from "next/headers";
import { shopConfig } from "@/config/shop";
import { sendMail } from "@/lib/email";
import {
  allowedPhotoTypes,
  installationRequestSchema,
  maxPhotoSizeBytes,
  photoCategories,
} from "@/lib/installation/schema";
import { checkInstallationPlz } from "@/lib/installation/service-area";
import { loadServiceAreas } from "@/lib/installation/service-areas-db";
import { checkRateLimit } from "@/lib/rate-limit";
import { getStore, newId, nowIso } from "@/lib/store";
import type { InstallationRequestStatus } from "@/types/records";

/** Public PLZ check — returns only customer-safe fields (no internal notes). */
export async function checkPlzAction(plz: string): Promise<{
  status: "verfuegbar" | "pruefung_erforderlich" | "nicht_verfuegbar";
  message: string;
  region: string | null;
}> {
  const result = checkInstallationPlz(plz, await loadServiceAreas());
  return {
    status: result.status,
    message: result.message,
    region: result.area?.region ?? null,
  };
}

export interface InstallationRequestState {
  ok: boolean;
  requestId?: string;
  statusMessage?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function createInstallationRequest(
  formData: FormData,
): Promise<InstallationRequestState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (
    !(await checkRateLimit(`montage:${ip}`, { limit: 5, windowMs: 300_000 }))
      .allowed
  ) {
    return {
      ok: false,
      error: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut.",
    };
  }

  // Honeypot: bots fill this hidden field.
  if (String(formData.get("website") ?? "") !== "") {
    return { ok: true, requestId: "ok" };
  }

  const raw = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string"),
  ) as Record<string, string>;

  const parsed = installationRequestSchema.safeParse({
    ...raw,
    consentContact: raw.consentContact === "on" || raw.consentContact === "true",
    consentReferral: raw.consentReferral === "on" || raw.consentReferral === "true",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Bitte prüfen Sie die markierten Felder.",
      fieldErrors,
    };
  }
  const data = parsed.data;

  const requestId = newId();
  const now = nowIso();

  // Photo uploads: type/size validated, stored under .data/uploads (dev).
  const photoNames: { category: string; filename: string }[] = [];
  for (const category of photoCategories) {
    const file = formData.get(`photo_${category.id}`);
    if (!(file instanceof File) || file.size === 0) continue;
    if (!allowedPhotoTypes.includes(file.type)) {
      return {
        ok: false,
        error: `Das Foto „${category.label}“ hat ein nicht unterstütztes Format. Erlaubt sind JPG, PNG, WebP und HEIC.`,
      };
    }
    if (file.size > maxPhotoSizeBytes) {
      return {
        ok: false,
        error: `Das Foto „${category.label}“ ist größer als 8 MB. Bitte verkleinern Sie die Datei.`,
      };
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
    const dir = path.join(process.cwd(), ".data", "uploads", requestId);
    await fs.mkdir(dir, { recursive: true });
    const filename = `${category.id}-${safeName}`;
    await fs.writeFile(
      path.join(dir, filename),
      Buffer.from(await file.arrayBuffer()),
    );
    photoNames.push({ category: category.id, filename });
  }

  // PLZ pre-check decides the initial workflow status.
  const plzCheck = checkInstallationPlz(data.plz, await loadServiceAreas());
  const initialStatus: InstallationRequestStatus =
    plzCheck.status === "verfuegbar"
      ? "automatisch_vorgeprueft"
      : plzCheck.status === "pruefung_erforderlich"
        ? "manuelle_pruefung"
        : "gebiet_nicht_verfuegbar";

  const store = getStore();
  await store.insert("installation_requests", {
    id: requestId,
    created_at: now,
    updated_at: now,
    first_name: data.firstName,
    last_name: data.lastName,
    email: data.email,
    phone: data.phone,
    street: data.street,
    plz: data.plz,
    city: data.city,
    object_type: data.objectType,
    ownership: data.ownership,
    placement: data.placement,
    desired_system: data.desiredSystem,
    ordered_product: data.orderedProduct || null,
    order_number: data.orderNumber || null,
    existing_components: data.existingComponents || null,
    railing_type: data.railingType || null,
    mounting_height: data.mountingHeight,
    power_outlet: data.powerOutlet,
    preferred_period: data.preferredPeriod || null,
    contact_preference: data.contactPreference,
    message: data.message || null,
    photo_names: photoNames,
    consent_contact: {
      version: shopConfig.consent.contact.version,
      text: shopConfig.consent.contact.text,
      granted_at: now,
      purpose: "Bearbeitung der Montageanfrage und Kontaktaufnahme",
      data_categories: ["Kontaktdaten", "Adresse", "Projektangaben", "Fotos"],
    },
    consent_partner_referral: data.consentReferral
      ? {
          version: shopConfig.consent.partnerReferral.version,
          text: shopConfig.consent.partnerReferral.text,
          granted_at: now,
          purpose: "Weitergabe an einen ausgewählten Montagepartner",
          data_categories: ["Kontaktdaten", "Adresse", "Projektangaben", "Fotos"],
        }
      : null,
    partner_data_shared_at: null,
    shared_by: null,
    status: initialStatus,
    plz_check_status: plzCheck.status,
    service_area_id: plzCheck.area?.id ?? null,
    partner_id: null,
    is_demo: false,
  });

  await store.insert("installation_request_status_history", {
    id: newId(),
    request_id: requestId,
    from_status: null,
    to_status: "neu",
    note: "Anfrage über das Website-Formular eingegangen.",
    actor: "system",
    created_at: now,
  });
  await store.insert("installation_request_status_history", {
    id: newId(),
    request_id: requestId,
    from_status: "neu",
    to_status: initialStatus,
    note: `Automatische PLZ-Prüfung: ${plzCheck.status}${plzCheck.area ? ` (${plzCheck.area.region})` : ""}.`,
    actor: "system",
    created_at: now,
  });

  await sendMail(data.email, "montage_bestaetigung", {
    name: `${data.firstName} ${data.lastName}`,
    requestId,
  });

  return {
    ok: true,
    requestId,
    statusMessage: plzCheck.message,
  };
}
