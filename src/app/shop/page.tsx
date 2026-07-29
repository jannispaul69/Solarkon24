import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { getAllProducts, loadCategories, searchProducts } from "@/lib/catalog";

// Katalogseiten werden regelmäßig neu erzeugt, damit Änderungen aus dem
// Adminbereich zeitnah sichtbar werden.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop – alle Produkte",
  description:
    "Solarmodule, Wechselrichter, Speicher, Halterungen und Komplettsets für Balkonkraftwerke – deutschlandweiter Versand mit produktspezifischen Lieferzeiten.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const products = query ? await searchProducts(query) : await getAllProducts();
  const categories = await loadCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <Link href="/" className="hover:text-primary">
          Startseite
        </Link>{" "}
        / <span className="text-ink">Shop</span>
      </nav>

      <h1 className="mt-4 text-3xl font-semibold">
        {query ? `Suchergebnisse für „${query}“` : "Alle Produkte"}
      </h1>
      {query && (
        <p className="mt-2 text-muted">
          {products.length === 1
            ? "1 Produkt gefunden."
            : `${products.length} Produkte gefunden.`}{" "}
          <Link href="/shop" className="text-primary underline">
            Suche zurücksetzen
          </Link>
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/shop/kategorie/${c.slug}`}
            className="rounded-full border border-line-strong bg-white px-4 py-1.5 text-sm text-heading hover:border-primary hover:text-primary"
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="mt-12 rounded-card border border-line bg-white p-8 text-center">
          <p className="text-lg font-medium text-heading">
            Zu Ihrer Suche wurden keine Produkte gefunden.
          </p>
          <p className="mt-2 text-muted">
            Versuchen Sie einen anderen Begriff oder stöbern Sie in unseren{" "}
            <Link href="/shop" className="text-primary underline">
              Kategorien
            </Link>
            . Bei Fragen hilft unsere{" "}
            <Link href="/beratung" className="text-primary underline">
              Beratung
            </Link>{" "}
            gerne weiter.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
