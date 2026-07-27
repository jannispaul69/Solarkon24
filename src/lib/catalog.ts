import { categories, getCategory } from "@/data/categories";
import { products } from "@/data/products";
import type { CategorySlug, Product, ProductVariant } from "@/types/catalog";

/**
 * Catalog accessor layer.
 *
 * Single source of truth for reading products server-side. For the MVP it is
 * backed by typed demo data; when Supabase is connected, only this module
 * needs to change (see docs/architecture.md). Prices used for cart and
 * checkout MUST always be resolved through these functions — never trust
 * prices coming from the client.
 */

export function getAllProducts(): Product[] {
  return products.filter((p) => p.active);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug && p.active);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id && p.active);
}

export function getProductsByCategory(slug: CategorySlug): Product[] {
  return getAllProducts().filter((p) => p.categorySlug === slug);
}

export function getBestsellers(): Product[] {
  return getAllProducts().filter((p) => p.bestseller);
}

export function getBundles(): Product[] {
  return getAllProducts().filter((p) => p.bundle !== undefined);
}

export function getVariant(
  product: Product,
  variantId: string | null | undefined,
): ProductVariant | null {
  if (!variantId || !product.variants) return null;
  return product.variants.find((v) => v.id === variantId) ?? null;
}

/** Unit price in cents for a product incl. variant surcharge. */
export function getUnitPriceCents(
  product: Product,
  variantId?: string | null,
): number {
  const variant = getVariant(product, variantId);
  return product.priceCents + (variant?.priceDeltaCents ?? 0);
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return getAllProducts().filter((p) =>
    [p.name, p.brand, p.shortDescription, p.sku]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}

export { categories, getCategory };
