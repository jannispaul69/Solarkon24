// Katalogseiten werden regelmäßig neu erzeugt, damit Änderungen aus dem
// Adminbereich zeitnah sichtbar werden.
export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, MessageCircle, Wrench } from "lucide-react";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductPhoto } from "@/components/product/product-photo";
import { Price } from "@/components/product/price";
import { ProductCard } from "@/components/product/product-card";
import { ShippingInfo } from "@/components/product/shipping-info";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { shopConfig } from "@/config/shop";
import {
  getAllProducts,
  getCategory,
  getProductById,
  getProductBySlug,
} from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getAllProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: { absolute: product.seoTitle },
    description: product.seoDescription,
    alternates: { canonical: `/shop/produkt/${product.slug}` },
    openGraph: {
      title: product.seoTitle,
      description: product.seoDescription,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const category = await getCategory(product.categorySlug);
  const accessories = (
    await Promise.all(product.recommendedAccessories.map((id) => getProductById(id)))
  ).filter((p): p is NonNullable<typeof p> => p !== undefined);
  const available =
    product.shipping.deliveryStatus !== "nicht_verfuegbar" && product.stock > 0;
  const specGroups = [...new Set(product.specs.map((s) => s.group))];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand },
    description: product.shortDescription,
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: (product.priceCents / 100).toFixed(2),
      availability: available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${shopConfig.baseUrl}/shop/produkt/${product.slug}`,
    },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: shopConfig.baseUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${shopConfig.baseUrl}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: category?.name ?? "Kategorie",
        item: `${shopConfig.baseUrl}/shop/kategorie/${product.categorySlug}`,
      },
      { "@type": "ListItem", position: 4, name: product.name },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <Link href="/" className="hover:text-primary">
          Startseite
        </Link>{" "}
        /{" "}
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>{" "}
        /{" "}
        <Link
          href={`/shop/kategorie/${product.categorySlug}`}
          className="hover:text-primary"
        >
          {category?.name}
        </Link>{" "}
        / <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <ProductPhoto
            image={product.images[0]}
            category={product.categorySlug}
            fallbackAlt={product.name}
            className="aspect-[4/3] w-full rounded-card border border-line"
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
            iconSize={72}
          />
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1).map((img) => (
                <ProductPhoto
                  key={img.id}
                  image={img}
                  category={product.categorySlug}
                  fallbackAlt={product.name}
                  className="aspect-square rounded-lg border border-line"
                  sizes="120px"
                  iconSize={24}
                />
              ))}
            </div>
          )}
          <p className="text-xs text-muted">
            Abbildungen sind derzeit Symbolbilder und zeigen nicht zwingend den
            gelieferten Artikel.
          </p>
        </div>

        {/* Buy area */}
        <div>
          <div className="flex flex-wrap gap-1.5">
            {product.bestseller && <Badge>Bestseller</Badge>}
            {product.isNew && <Badge variant="info">Neu</Badge>}
            {product.isDemo && <Badge variant="demo">Demo-Artikel</Badge>}
          </div>
          <p className="mt-3 text-sm text-muted">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-semibold">{product.name}</h1>
          <p className="mt-3 text-muted">{product.shortDescription}</p>

          <div className="mt-5">
            <Price
              cents={product.priceCents}
              compareAtCents={product.compareAtPriceCents}
              size="lg"
              showVatHint
            />
          </div>

          <div className="mt-5 rounded-card border border-line bg-white p-4">
            <ShippingInfo shipping={product.shipping} />
          </div>

          <div className="mt-5">
            <AddToCart
              productId={product.id}
              available={available}
              variants={product.variants}
            />
          </div>

          {product.advantages.length > 0 && (
            <ul className="mt-6 space-y-2">
              {product.advantages.map((a) => (
                <li key={a} className="flex items-start gap-2 text-sm text-ink">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {a}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 text-xs text-muted">
            Artikelnummer: {product.sku}
            {product.dimensions ? ` · Abmessungen: ${product.dimensions}` : ""}
            {product.weightKg != null ? ` · Gewicht: ca. ${product.weightKg} kg` : ""}
          </p>
        </div>
      </div>

      {/* Description + specs */}
      <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="text-xl font-semibold">Produktbeschreibung</h2>
          <div className="mt-4 space-y-4 text-ink">
            {product.description.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-semibold">Lieferumfang</h2>
          <ul className="mt-4 list-inside list-disc space-y-1.5 text-ink">
            {product.scopeOfDelivery.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {product.documents.length > 0 && (
            <>
              <h2 className="mt-10 text-xl font-semibold">Downloads</h2>
              <ul className="mt-4 space-y-2">
                {product.documents.map((doc) => (
                  <li key={doc.label}>
                    <a
                      href={doc.href}
                      className="inline-flex items-center gap-2 text-primary hover:underline"
                    >
                      <FileText size={16} aria-hidden />
                      {doc.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold">Technische Daten</h2>
          <div className="mt-4 overflow-hidden rounded-card border border-line bg-white">
            {specGroups.map((group) => (
              <div key={group}>
                <p className="border-b border-line bg-tint-soft px-4 py-2 text-sm font-medium text-heading">
                  {group}
                </p>
                <dl>
                  {product.specs
                    .filter((s) => s.group === group)
                    .map((spec) => (
                      <div
                        key={spec.label}
                        className="grid grid-cols-2 gap-2 border-b border-line px-4 py-2.5 text-sm last:border-b-0"
                      >
                        <dt className="text-muted">{spec.label}</dt>
                        <dd className="text-ink">{spec.value}</dd>
                      </div>
                    ))}
                </dl>
              </div>
            ))}
          </div>
          {product.dataProvisional && (
            <p className="mt-3 text-xs text-muted">
              Preis und technische Angaben sind vorläufig und werden vor dem
              Livegang mit den Herstellerdaten abgeglichen.
            </p>
          )}
        </div>
      </div>

      {/* Accessories */}
      {accessories.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-semibold">Passendes Zubehör</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {accessories.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Consultation + installation CTA */}
      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <Card>
          <CardBody className="flex flex-col items-start">
            <MessageCircle size={28} aria-hidden className="text-primary" />
            <h2 className="mt-3 text-lg font-semibold">
              Fragen zu diesem Produkt?
            </h2>
            <p className="mt-2 text-sm text-muted">
              Unsere Beratung hilft Ihnen bei Auswahl, Kompatibilität und
              Zubehör – unverbindlich und verständlich.
            </p>
            <ButtonLink
              href={`/beratung?produkt=${product.slug}`}
              variant="outline"
              className="mt-4"
            >
              Beratung anfragen
            </ButtonLink>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex flex-col items-start">
            <Wrench size={28} aria-hidden className="text-primary" />
            <h2 className="mt-3 text-lg font-semibold">Montage gewünscht?</h2>
            <p className="mt-2 text-sm text-muted">
              Im Raum {shopConfig.installation.regionLabel} vermitteln wir
              Ihnen auf Wunsch einen ausgewählten Montagepartner.
            </p>
            <ButtonLink href="/montage" variant="outline" className="mt-4">
              Montage anfragen
            </ButtonLink>
          </CardBody>
        </Card>
      </section>
    </div>
  );
}
