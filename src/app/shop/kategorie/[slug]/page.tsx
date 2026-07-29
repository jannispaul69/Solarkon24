// Katalogseiten werden regelmäßig neu erzeugt, damit Änderungen aus dem
// Adminbereich zeitnah sichtbar werden.
export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/product-card";
import { getCategory, getProductsByCategory, loadCategories } from "@/lib/catalog";
import type { CategorySlug } from "@/types/catalog";

export async function generateStaticParams() {
  return (await loadCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};
  return {
    title: { absolute: category.seoTitle },
    description: category.seoDescription,
    alternates: { canonical: `/shop/kategorie/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const products = await getProductsByCategory(category.slug as CategorySlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <Link href="/" className="hover:text-primary">
          Startseite
        </Link>{" "}
        /{" "}
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>{" "}
        / <span className="text-ink">{category.name}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-semibold">{category.name}</h1>
      <p className="mt-2 max-w-2xl text-muted">{category.description}</p>

      {products.length === 0 ? (
        <p className="mt-10 text-muted">
          In dieser Kategorie sind aktuell keine Produkte verfügbar.
        </p>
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
