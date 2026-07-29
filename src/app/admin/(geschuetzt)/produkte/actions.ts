"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionInfo, canAccess } from "@/lib/auth/roles";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Produktpflege im Adminbereich.
 *
 * Geschrieben wird mit der Session der angemeldeten Person — Row Level
 * Security prüft die Rolle also auch dann, wenn ein Aufruf die
 * Seitenprüfung umgehen sollte. Jede Änderung landet im Audit-Log.
 */

export interface AdminActionState {
  error?: string;
  info?: string;
}

const productSchema = z.object({
  sku: z.string().trim().min(1),
  priceCents: z.coerce.number().int().min(0).max(100_000_00),
  compareAtPriceCents: z.union([z.coerce.number().int().min(0), z.literal("")]),
  stock: z.coerce.number().int().min(0).max(100_000),
  dispatchLabel: z.string().trim().min(3).max(120),
  deliveryStatus: z.enum([
    "auf_lager",
    "wenige_verfuegbar",
    "lieferbar",
    "nicht_verfuegbar",
  ]),
  shippingClass: z.enum(["paket", "paket_gross", "sperrgut", "spedition"]),
  active: z.union([z.literal("on"), z.literal("")]).optional(),
  dataProvisional: z.union([z.literal("on"), z.literal("")]).optional(),
});

export async function updateProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { user, roles } = await getSessionInfo();
  if (!user || !canAccess("produkte", roles)) {
    return { error: "Keine Berechtigung." };
  }

  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Bitte prüfen Sie Ihre Eingaben.",
    };
  }
  const d = parsed.data;

  const supabase = await getSupabaseServerClient();

  const { data: before } = await supabase
    .from("products")
    .select("id, slug, price_cents, dispatch_label, active")
    .eq("sku", d.sku)
    .maybeSingle();

  if (!before) return { error: "Produkt nicht gefunden." };
  const slug = before.slug as string;

  const { error } = await supabase
    .from("products")
    .update({
      price_cents: d.priceCents,
      compare_at_price_cents:
        d.compareAtPriceCents === "" ? null : d.compareAtPriceCents,
      dispatch_label: d.dispatchLabel,
      delivery_status: d.deliveryStatus,
      shipping_class: d.shippingClass,
      active: d.active === "on",
      data_provisional: d.dataProvisional === "on",
    })
    .eq("id", before.id);

  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  const { error: stockError } = await supabase
    .from("inventories")
    .upsert({ product_id: before.id, stock: d.stock }, { onConflict: "product_id" });
  if (stockError) return { error: `Bestand: ${stockError.message}` };

  const { error: auditError } = await supabase.from("audit_logs").insert({
    actor: user.email ?? user.id,
    action: "produkt_geaendert",
    entity: "products",
    entity_id: d.sku,
    details: {
      preis_vorher: before.price_cents,
      preis_nachher: d.priceCents,
      versandzeit_vorher: before.dispatch_label,
      versandzeit_nachher: d.dispatchLabel,
      aktiv_vorher: before.active,
      aktiv_nachher: d.active === "on",
    },
  });

  // Eine fehlgeschlagene Protokollierung darf die Änderung nicht verschlucken,
  // muss aber sichtbar sein.
  if (auditError) {
    console.error("Audit-Log fehlgeschlagen:", auditError.message);
  }

  // Betroffene Seiten neu erzeugen, damit die Änderung sofort sichtbar ist.
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/komplettsets");
  revalidatePath(`/shop/produkt/${slug}`);
  revalidatePath("/admin/produkte");

  return {
    info: auditError
      ? "Änderungen gespeichert (Protokollierung fehlgeschlagen — bitte prüfen)."
      : "Änderungen gespeichert.",
  };
}
