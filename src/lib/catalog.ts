import { cache } from "react";
import { getSupabasePublicClient } from "@/lib/supabase/server";
import type {
  Category,
  CategorySlug,
  Product,
  ProductVariant,
} from "@/types/catalog";

/**
 * Katalog-Zugriffsschicht.
 *
 * Führende Quelle ist Supabase; gepflegt wird im Adminbereich. Der komplette
 * Katalog wird pro Request einmal geladen (React `cache`) und im Speicher
 * zusammengesetzt — bei dieser Katalogngröße deutlich einfacher und schneller
 * als viele Einzelabfragen.
 *
 * Fachliche Produkt-ID ist die Artikelnummer (SKU). Sie ist stabil, lesbar und
 * taucht in Warenkorb und Bestellungen auf; die UUID bleibt datenbankintern.
 */

interface ImageRow {
  storage_path: string;
  alt_text: string;
  sort_order: number;
}
interface SpecRow {
  spec_group: string;
  label: string;
  value: string;
  sort_order: number;
}
interface VariantRow {
  label: string;
  sku: string;
  price_delta_cents: number;
  stock: number;
  sort_order: number;
  active: boolean;
}
interface DocumentRow {
  label: string;
  storage_path: string;
}
interface BundleRow {
  set_type: string;
  suitable_placements: string[];
  includes_storage: boolean;
  module_power_wp_total: number | null;
  inverter_output_w: number | null;
  required_area_sqm: number | null;
  expandable: boolean;
}

const PRODUCT_SELECT = `
  id, slug, name, brand, sku, short_description, description, price_cents,
  compare_at_price_cents, vat_rate, shipping_class, delivery_status,
  dispatch_days_min, dispatch_days_max, dispatch_label, delivery_window_label,
  package_count, bulky, free_shipping, pickup_available, shippable,
  delivery_notes, dimensions, weight_kg, scope_of_delivery, seo_title,
  seo_description, active, bestseller, is_new, is_demo, data_provisional,
  product_images(storage_path, alt_text, sort_order),
  product_specifications(spec_group, label, value, sort_order),
  product_variants(label, sku, price_delta_cents, stock, sort_order, active),
  product_documents(label, storage_path),
  product_categories(categories(slug)),
  inventories(stock),
  bundles!bundles_product_id_fkey(set_type, suitable_placements, includes_storage, module_power_wp_total,
          inverter_output_w, required_area_sqm, expandable)
`;

/** Lädt den kompletten Katalog einmal pro Request. */
export const loadCatalog = cache(async (): Promise<Product[]> => {
  const supabase = getSupabasePublicClient();

  const [{ data: rows, error }, { data: relations }, { data: bundleItems }] =
    await Promise.all([
      supabase.from("products").select(PRODUCT_SELECT).order("created_at"),
      supabase.from("compatibility_rules").select("product_id, related_product_id, kind"),
      supabase.from("bundle_items").select("bundle_product_id, component_product_id, quantity"),
    ]);

  if (error) throw new Error(`Katalog konnte nicht geladen werden: ${error.message}`);
  if (!rows) return [];

  const skuByUuid = new Map<string, string>(
    rows.map((r) => [r.id as string, r.sku as string]),
  );

  const compat = new Map<string, string[]>();
  const recommended = new Map<string, string[]>();
  for (const rel of relations ?? []) {
    const from = skuByUuid.get(rel.product_id);
    const to = skuByUuid.get(rel.related_product_id);
    if (!from || !to) continue;
    const target = rel.kind === "empfohlen" ? recommended : compat;
    target.set(from, [...(target.get(from) ?? []), to]);
  }

  const itemsByBundle = new Map<string, { productId: string; quantity: number }[]>();
  for (const item of bundleItems ?? []) {
    const bundleSku = skuByUuid.get(item.bundle_product_id);
    const componentSku = skuByUuid.get(item.component_product_id);
    if (!bundleSku || !componentSku) continue;
    itemsByBundle.set(bundleSku, [
      ...(itemsByBundle.get(bundleSku) ?? []),
      { productId: componentSku, quantity: item.quantity },
    ]);
  }

  return rows.map((r) => {
    const sku = r.sku as string;
    const images = ((r.product_images as ImageRow[] | null) ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img, i) => ({
        id: `${sku}-${i}`,
        alt: img.alt_text,
        unsplashId: img.storage_path.startsWith("unsplash:")
          ? img.storage_path.slice("unsplash:".length)
          : undefined,
      }));

    const specs = ((r.product_specifications as SpecRow[] | null) ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s) => ({ group: s.spec_group, label: s.label, value: s.value }));

    const variantRows = ((r.product_variants as VariantRow[] | null) ?? [])
      .filter((v) => v.active)
      .sort((a, b) => a.sort_order - b.sort_order);
    const variants: ProductVariant[] | null =
      variantRows.length > 0
        ? variantRows.map((v) => ({
            // Varianten-ID ist der letzte SKU-Abschnitt, z. B. "…-R" → "rund".
            id: variantIdFromLabel(v.label),
            label: v.label,
            sku: v.sku,
            priceDeltaCents: v.price_delta_cents,
            stock: v.stock,
          }))
        : null;

    const categorySlug =
      ((r.product_categories as unknown as { categories: { slug: string }[] | { slug: string } | null }[] | null) ?? [])
        .map((pc) => (Array.isArray(pc.categories) ? pc.categories[0]?.slug : pc.categories?.slug))
        .find(Boolean) ?? "kabel-zubehoer";

    const bundleRow = first<BundleRow>(r.bundles);

    return {
      id: sku,
      slug: r.slug as string,
      name: r.name as string,
      brand: (r.brand as string | null) ?? "",
      sku,
      categorySlug: categorySlug as CategorySlug,
      shortDescription: (r.short_description as string | null) ?? "",
      description: ((r.description as string | null) ?? "").split("\n\n").filter(Boolean),
      advantages: [],
      priceCents: r.price_cents as number,
      compareAtPriceCents: (r.compare_at_price_cents as number | null) ?? null,
      vatRate: Number(r.vat_rate),
      stock: first<{ stock: number }>(r.inventories)?.stock ?? 0,
      shipping: {
        shippingClass: r.shipping_class as Product["shipping"]["shippingClass"],
        deliveryStatus: r.delivery_status as Product["shipping"]["deliveryStatus"],
        dispatchDaysMin: (r.dispatch_days_min as number | null) ?? null,
        dispatchDaysMax: (r.dispatch_days_max as number | null) ?? null,
        dispatchLabel: r.dispatch_label as string,
        deliveryWindowLabel: (r.delivery_window_label as string | null) ?? null,
        packageCount: r.package_count as number,
        bulky: r.bulky as boolean,
        freeShipping: r.free_shipping as boolean,
        pickupAvailable: r.pickup_available as boolean,
        shippable: r.shippable as boolean,
        deliveryNotes: (r.delivery_notes as string | null) ?? null,
      },
      dimensions: (r.dimensions as string | null) ?? null,
      weightKg: r.weight_kg === null ? null : Number(r.weight_kg),
      images,
      specs,
      scopeOfDelivery: (r.scope_of_delivery as string[] | null) ?? [],
      documents: ((r.product_documents as DocumentRow[] | null) ?? []).map((d) => ({
        label: d.label,
        href: d.storage_path,
      })),
      variants,
      compatibleWith: compat.get(sku) ?? [],
      recommendedAccessories: recommended.get(sku) ?? [],
      seoTitle: (r.seo_title as string | null) ?? (r.name as string),
      seoDescription: (r.seo_description as string | null) ?? "",
      active: r.active as boolean,
      bestseller: r.bestseller as boolean,
      isNew: r.is_new as boolean,
      isDemo: r.is_demo as boolean,
      dataProvisional: r.data_provisional as boolean,
      ...(bundleRow
        ? {
            bundle: {
              setType: bundleRow.set_type as NonNullable<Product["bundle"]>["setType"],
              items: itemsByBundle.get(sku) ?? [],
              suitablePlacements:
                bundleRow.suitable_placements as NonNullable<Product["bundle"]>["suitablePlacements"],
              includesStorage: bundleRow.includes_storage,
              modulePowerWpTotal: bundleRow.module_power_wp_total ?? 0,
              inverterOutputW: bundleRow.inverter_output_w ?? 0,
              requiredAreaSqm: Number(bundleRow.required_area_sqm ?? 0),
              expandable: bundleRow.expandable,
            },
          }
        : {}),
    } satisfies Product;
  });
});

/** Eingebettete 1:1-Relationen kommen je nach Abfrage als Objekt oder Array. */
function first<T>(value: unknown): T | null {
  if (!value) return null;
  return (Array.isArray(value) ? (value[0] as T | undefined) ?? null : (value as T));
}

/** Leitet die stabile Varianten-ID aus dem Label ab (rund/eckig/gitter …). */
function variantIdFromLabel(label: string): string {
  const l = label.toLowerCase();
  if (l.includes("rundgeländer") || l.includes("rund")) return "rund";
  if (l.includes("gitterstab") || l.includes("gitter")) return "gitter";
  if (l.includes("eckig")) return "eckig";
  return l.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function getAllProducts(): Promise<Product[]> {
  return (await loadCatalog()).filter((p) => p.active);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await getAllProducts()).find((p) => p.slug === slug);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return (await getAllProducts()).find((p) => p.id === id);
}

export async function getProductsByCategory(slug: CategorySlug): Promise<Product[]> {
  return (await getAllProducts()).filter((p) => p.categorySlug === slug);
}

export async function getBestsellers(): Promise<Product[]> {
  return (await getAllProducts()).filter((p) => p.bestseller);
}

export async function getBundles(): Promise<Product[]> {
  return (await getAllProducts()).filter((p) => p.bundle !== undefined);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return (await getAllProducts()).filter((p) =>
    [p.name, p.brand, p.shortDescription, p.sku]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}

export function getVariant(
  product: Product,
  variantId: string | null | undefined,
): ProductVariant | null {
  if (!variantId || !product.variants) return null;
  return product.variants.find((v) => v.id === variantId) ?? null;
}

/** Einzelpreis in Cent inklusive Variantenaufschlag. */
export function getUnitPriceCents(
  product: Product,
  variantId?: string | null,
): number {
  const variant = getVariant(product, variantId);
  return product.priceCents + (variant?.priceDeltaCents ?? 0);
}

/* ------------------------------------------------------------- Kategorien */

export const loadCategories = cache(async (): Promise<Category[]> => {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, description, seo_title, seo_description")
    .eq("active", true)
    .order("sort_order");
  if (error) throw new Error(`Kategorien: ${error.message}`);
  return (data ?? []).map((c) => ({
    slug: c.slug as CategorySlug,
    name: c.name,
    description: c.description ?? "",
    seoTitle: c.seo_title ?? c.name,
    seoDescription: c.seo_description ?? "",
  }));
});

export async function getCategory(slug: string): Promise<Category | undefined> {
  return (await loadCategories()).find((c) => c.slug === slug);
}
