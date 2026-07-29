import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { requireArea } from "@/lib/auth/guard";
import { loadCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ProductEditForm } from "./edit-form";

export const dynamic = "force-dynamic";

export default async function AdminProduktDetailPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  await requireArea("produkte");
  const { sku } = await params;
  const product = (await loadCatalog()).find(
    (p) => p.sku === decodeURIComponent(sku),
  );
  if (!product) notFound();

  return (
    <div>
      <p className="text-sm">
        <Link href="/admin/produkte" className="text-primary hover:underline">
          ← Alle Produkte
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        {!product.active && <Badge variant="warning">Nicht sichtbar</Badge>}
        {product.dataProvisional && <Badge variant="warning">Angaben vorläufig</Badge>}
      </div>
      <p className="mt-1 text-sm text-muted">
        {product.brand} · Artikelnummer {product.sku} · aktuell{" "}
        {formatPrice(product.priceCents)}
        {" · "}
        <Link
          href={`/shop/produkt/${product.slug}`}
          className="text-primary hover:underline"
        >
          Im Shop ansehen
        </Link>
      </p>

      <div className="mt-8 max-w-2xl rounded-card border border-line bg-white p-5 sm:p-6">
        <ProductEditForm
          values={{
            sku: product.sku,
            priceCents: product.priceCents,
            compareAtPriceCents: product.compareAtPriceCents,
            stock: product.stock,
            dispatchLabel: product.shipping.dispatchLabel,
            deliveryStatus: product.shipping.deliveryStatus,
            shippingClass: product.shipping.shippingClass,
            active: product.active,
            dataProvisional: product.dataProvisional,
          }}
        />
      </div>

      <p className="mt-6 max-w-2xl text-sm text-muted">
        Beschreibungstexte, technische Daten, Bilder und Varianten werden
        derzeit über den Katalog-Import gepflegt
        (<code>npx tsx scripts/import-catalog.ts</code>). Die hier bearbeitbaren
        Felder sind die, die sich im Tagesgeschäft ändern.
      </p>
    </div>
  );
}
