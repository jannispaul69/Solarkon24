/**
 * Einmaliger Import des typisierten Katalogs (src/data) nach Supabase.
 *
 * Aufruf:
 *   npx tsx scripts/import-catalog.ts
 *
 * Meldet sich mit einem Mitarbeitendenkonto an und schreibt über die normale
 * REST-Schnittstelle — Row Level Security bleibt also aktiv. Nach dem Import
 * ist die Datenbank die führende Quelle; gepflegt wird im Adminbereich.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { products } from "../src/data/products";
import { categories } from "../src/data/categories";

config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const email = process.env.IMPORT_EMAIL ?? "admin@heatconcept-solutions.de";
const password = process.env.IMPORT_PASSWORD;

if (!url || !anonKey || !password) {
  console.error(
    "Bitte NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY und IMPORT_PASSWORD setzen.",
  );
  process.exit(1);
}

const supabase = createClient(url, anonKey);

async function main() {
  const { error: authError } = await supabase.auth.signInWithPassword({
    email,
    password: password!,
  });
  if (authError) throw new Error(`Anmeldung fehlgeschlagen: ${authError.message}`);

  const must = <T>(label: string, res: { data: T | null; error: unknown }): NonNullable<T> => {
    if (res.error) {
      throw new Error(`${label}: ${JSON.stringify(res.error)}`);
    }
    return (res.data ?? []) as NonNullable<T>;
  };

  // Kategorien
  must(
    "categories",
    await supabase
      .from("categories")
      .upsert(
        categories.map((c, i) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
          seo_title: c.seoTitle,
          seo_description: c.seoDescription,
          sort_order: i,
        })),
        { onConflict: "slug" },
      )
      .select("id, slug"),
  );

  const categoryIds = new Map(
    must(
      "categories lesen",
      await supabase.from("categories").select("id, slug"),
    ).map((c) => [c.slug, c.id]),
  );

  // Produkte
  must(
    "products",
    await supabase.from("products").upsert(
      products.map((p) => ({
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        sku: p.sku,
        short_description: p.shortDescription,
        description: p.description.join("\n\n"),
        price_cents: p.priceCents,
        compare_at_price_cents: p.compareAtPriceCents,
        vat_rate: p.vatRate,
        shipping_class: p.shipping.shippingClass,
        delivery_status: p.shipping.deliveryStatus,
        dispatch_days_min: p.shipping.dispatchDaysMin,
        dispatch_days_max: p.shipping.dispatchDaysMax,
        dispatch_label: p.shipping.dispatchLabel,
        delivery_window_label: p.shipping.deliveryWindowLabel,
        package_count: p.shipping.packageCount,
        bulky: p.shipping.bulky,
        free_shipping: p.shipping.freeShipping,
        pickup_available: p.shipping.pickupAvailable,
        shippable: p.shipping.shippable,
        delivery_notes: p.shipping.deliveryNotes,
        dimensions: p.dimensions,
        weight_kg: p.weightKg,
        scope_of_delivery: p.scopeOfDelivery,
        seo_title: p.seoTitle,
        seo_description: p.seoDescription,
        active: p.active,
        bestseller: p.bestseller,
        is_new: p.isNew,
        is_demo: p.isDemo,
        data_provisional: p.dataProvisional,
      })),
      { onConflict: "sku" },
    ),
  );

  const productIds = new Map(
    must("products lesen", await supabase.from("products").select("id, sku")).map(
      (p) => [p.sku, p.id],
    ),
  );
  const idBySku = (sku: string) => productIds.get(sku)!;
  const skuById = new Map(products.map((p) => [p.id, p.sku]));

  // Zuordnungen und Details neu aufbauen
  const ids = products.map((p) => idBySku(p.sku));
  for (const table of [
    "product_categories",
    "product_images",
    "product_specifications",
    "product_documents",
    "compatibility_rules",
    "bundle_items",
  ]) {
    const column = table === "bundle_items" ? "bundle_product_id" : "product_id";
    must(`${table} leeren`, await supabase.from(table).delete().in(column, ids));
  }

  must(
    "product_categories",
    await supabase.from("product_categories").insert(
      products.map((p) => ({
        product_id: idBySku(p.sku),
        category_id: categoryIds.get(p.categorySlug)!,
      })),
    ),
  );

  must(
    "inventories",
    await supabase.from("inventories").upsert(
      products.map((p) => ({ product_id: idBySku(p.sku), stock: p.stock })),
      { onConflict: "product_id" },
    ),
  );

  must(
    "product_images",
    await supabase.from("product_images").insert(
      products.flatMap((p) =>
        p.images.map((img, i) => ({
          product_id: idBySku(p.sku),
          storage_path: img.unsplashId ? `unsplash:${img.unsplashId}` : "",
          alt_text: img.alt,
          sort_order: i,
        })),
      ),
    ),
  );

  must(
    "product_specifications",
    await supabase.from("product_specifications").insert(
      products.flatMap((p) =>
        p.specs.map((s, i) => ({
          product_id: idBySku(p.sku),
          spec_group: s.group,
          label: s.label,
          value: s.value,
          sort_order: i,
        })),
      ),
    ),
  );

  const documents = products.flatMap((p) =>
    p.documents.map((d) => ({
      product_id: idBySku(p.sku),
      label: d.label,
      storage_path: d.href,
    })),
  );
  if (documents.length > 0) {
    must("product_documents", await supabase.from("product_documents").insert(documents));
  }

  const variants = products.flatMap((p) =>
    (p.variants ?? []).map((v, i) => ({
      product_id: idBySku(p.sku),
      label: v.label,
      sku: v.sku,
      price_delta_cents: v.priceDeltaCents,
      stock: v.stock,
      sort_order: i,
    })),
  );
  must(
    "product_variants",
    await supabase.from("product_variants").upsert(variants, { onConflict: "sku" }),
  );

  const relations = products.flatMap((p) => [
    ...p.compatibleWith.map((id) => ({ from: p.sku, to: skuById.get(id), kind: "kompatibel" })),
    ...p.recommendedAccessories.map((id) => ({ from: p.sku, to: skuById.get(id), kind: "empfohlen" })),
  ]);
  must(
    "compatibility_rules",
    await supabase.from("compatibility_rules").insert(
      relations
        .filter((r) => r.to && productIds.has(r.to))
        .map((r) => ({
          product_id: idBySku(r.from),
          related_product_id: idBySku(r.to!),
          kind: r.kind,
        })),
    ),
  );

  const bundles = products.filter((p) => p.bundle);
  must(
    "bundles",
    await supabase.from("bundles").upsert(
      bundles.map((p) => ({
        product_id: idBySku(p.sku),
        set_type: p.bundle!.setType,
        suitable_placements: p.bundle!.suitablePlacements,
        includes_storage: p.bundle!.includesStorage,
        module_power_wp_total: p.bundle!.modulePowerWpTotal,
        inverter_output_w: p.bundle!.inverterOutputW,
        required_area_sqm: p.bundle!.requiredAreaSqm,
        expandable: p.bundle!.expandable,
      })),
      { onConflict: "product_id" },
    ),
  );

  must(
    "bundle_items",
    await supabase.from("bundle_items").insert(
      bundles.flatMap((p) =>
        p.bundle!.items
          .map((item) => ({ sku: skuById.get(item.productId), quantity: item.quantity }))
          .filter((x) => x.sku)
          .map((x) => ({
            bundle_product_id: idBySku(p.sku),
            component_product_id: idBySku(x.sku!),
            quantity: x.quantity,
          })),
      ),
    ),
  );

  console.log(
    `Import abgeschlossen: ${products.length} Produkte, ${variants.length} Varianten, ${bundles.length} Komplettsets.`,
  );
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
