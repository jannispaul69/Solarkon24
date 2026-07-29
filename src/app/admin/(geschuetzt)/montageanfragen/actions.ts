"use server";

import { revalidatePath } from "next/cache";
import { sendMail } from "@/lib/email";
import { getPartnerByIdFromDb } from "@/lib/installation/partners-db";
import { getStore, newId, nowIso } from "@/lib/store";
import {
  installationStatusLabels,
  type InstallationRequestStatus,
} from "@/types/records";

/**
 * Admin workflow actions for installation requests. Every change is written
 * to the status history and the audit log. Data is only transmitted to a
 * partner if the customer's referral consent is on file (spec §21).
 */

const ACTOR = "admin"; // Phase 2: real user identity via Supabase Auth.

async function audit(action: string, entityId: string, details: string) {
  await getStore().insert("audit_logs", {
    id: newId(),
    created_at: nowIso(),
    actor: ACTOR,
    action,
    entity: "installation_requests",
    entity_id: entityId,
    details,
  });
}

export async function updateRequestStatus(
  requestId: string,
  newStatus: InstallationRequestStatus,
  note: string,
): Promise<{ ok: boolean; error?: string }> {
  const store = getStore();
  const request = await store.getById("installation_requests", requestId);
  if (!request) return { ok: false, error: "Anfrage nicht gefunden." };
  if (!(newStatus in installationStatusLabels)) {
    return { ok: false, error: "Ungültiger Status." };
  }

  await store.update("installation_requests", requestId, {
    status: newStatus,
    updated_at: nowIso(),
  });
  await store.insert("installation_request_status_history", {
    id: newId(),
    request_id: requestId,
    from_status: request.status,
    to_status: newStatus,
    note: note || null,
    actor: ACTOR,
    created_at: nowIso(),
  });
  await audit(
    "status_geaendert",
    requestId,
    `${installationStatusLabels[request.status]} → ${installationStatusLabels[newStatus]}`,
  );

  // Customer notifications for selected status changes.
  const name = `${request.first_name} ${request.last_name}`;
  if (newStatus === "infos_angefragt") {
    await sendMail(request.email, "montage_infos_angefragt", {
      name,
      requestId,
      detail: note || "Bitte melden Sie sich bei uns.",
    });
  } else if (newStatus === "angebot_erstellt") {
    await sendMail(request.email, "montage_angebot_liegt_vor", { name, requestId });
  } else if (newStatus === "termin_vereinbart") {
    await sendMail(request.email, "montage_termin_vereinbart", {
      name,
      requestId,
      detail: note || "Details erhalten Sie vom Montagepartner.",
    });
  } else if (newStatus === "nicht_umsetzbar" || newStatus === "gebiet_nicht_verfuegbar") {
    await sendMail(request.email, "montage_nicht_vermittelbar", { name, requestId });
  } else if (newStatus === "abgeschlossen") {
    await sendMail(request.email, "montage_abgeschlossen", { name, requestId });
  }

  revalidatePath(`/admin/montageanfragen/${requestId}`);
  revalidatePath("/admin/montageanfragen");
  return { ok: true };
}

export async function assignPartner(
  requestId: string,
  partnerId: string,
): Promise<{ ok: boolean; error?: string }> {
  const store = getStore();
  const request = await store.getById("installation_requests", requestId);
  if (!request) return { ok: false, error: "Anfrage nicht gefunden." };
  const partner = await getPartnerByIdFromDb(partnerId);
  if (!partner || !partner.active) {
    return { ok: false, error: "Montagepartner nicht gefunden oder inaktiv." };
  }

  await store.update("installation_requests", requestId, {
    partner_id: partnerId,
    status: "partner_ausgewaehlt",
    updated_at: nowIso(),
  });
  await store.insert("installation_request_status_history", {
    id: newId(),
    request_id: requestId,
    from_status: request.status,
    to_status: "partner_ausgewaehlt",
    note: `Partner ${partner.companyName} zugeordnet.`,
    actor: ACTOR,
    created_at: nowIso(),
  });
  await audit("partner_zugeordnet", requestId, partner.companyName);

  await sendMail(request.email, "montage_partner_gefunden", {
    name: `${request.first_name} ${request.last_name}`,
    requestId,
  });

  revalidatePath(`/admin/montageanfragen/${requestId}`);
  revalidatePath("/admin/montageanfragen");
  return { ok: true };
}

export async function transmitToPartner(
  requestId: string,
): Promise<{ ok: boolean; error?: string }> {
  const store = getStore();
  const request = await store.getById("installation_requests", requestId);
  if (!request) return { ok: false, error: "Anfrage nicht gefunden." };

  if (!request.partner_id) {
    return { ok: false, error: "Bitte ordnen Sie zuerst einen Montagepartner zu." };
  }
  // Hard privacy gate: no transmission without documented consent.
  if (!request.consent_partner_referral) {
    return {
      ok: false,
      error:
        "Die Einwilligung zur Datenweitergabe liegt nicht vor. Bitte holen Sie die Einwilligung zuerst ein (Status „Weitere Informationen angefragt“).",
    };
  }

  const partner = await getPartnerByIdFromDb(request.partner_id);
  const now = nowIso();
  await store.update("installation_requests", requestId, {
    status: "an_partner_uebermittelt",
    partner_data_shared_at: now,
    shared_by: ACTOR,
    updated_at: now,
  });
  await store.insert("installation_request_status_history", {
    id: newId(),
    request_id: requestId,
    from_status: request.status,
    to_status: "an_partner_uebermittelt",
    note: `Daten an ${partner?.companyName ?? request.partner_id} übermittelt (Einwilligung v${request.consent_partner_referral.version}).`,
    actor: ACTOR,
    created_at: now,
  });
  await audit(
    "daten_an_partner_uebermittelt",
    requestId,
    `Partner: ${partner?.companyName ?? request.partner_id}`,
  );

  await sendMail(request.email, "montage_an_partner_uebermittelt", {
    name: `${request.first_name} ${request.last_name}`,
    requestId,
    partnerName: partner?.companyName,
  });

  revalidatePath(`/admin/montageanfragen/${requestId}`);
  revalidatePath("/admin/montageanfragen");
  return { ok: true };
}
