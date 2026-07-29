import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { shippingClassLabels } from "@/lib/admin/labels";
import { formatPrice } from "@/lib/format";
import { getAllProducts, loadCategories } from "@/lib/catalog";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminProduktePage() {
  await requireArea("produkte");

  const products = await getAllProducts();
  const categoryNames = new Map(
    (await loadCategories()).map((c) => [c.slug, c.name]),
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold">Produkte</h1>
      <p className="mt-2 text-sm text-muted">
        Klicken Sie auf einen Produktnamen, um Preis, Bestand, Lieferstatus
        und Versandzeit zu bearbeiten. Jede Änderung wird im Audit-Log
        protokolliert und ist nach dem Speichern sofort im Shop sichtbar.
      </p>
      <div className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-tint-soft text-heading">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Artikelnummer</th>
              <th scope="col" className="px-4 py-3 font-medium">Name</th>
              <th scope="col" className="px-4 py-3 font-medium">Kategorie</th>
              <th scope="col" className="px-4 py-3 font-medium">Preis</th>
              <th scope="col" className="px-4 py-3 font-medium">Bestand</th>
              <th scope="col" className="px-4 py-3 font-medium">Versandzeit</th>
              <th scope="col" className="px-4 py-3 font-medium">Versandklasse</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-muted">{p.sku}</td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/produkte/${encodeURIComponent(p.sku)}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {p.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted">
                  {categoryNames.get(p.categorySlug)}
                </td>
                <td className="px-4 py-3">{formatPrice(p.priceCents)}</td>
                <td className="px-4 py-3">
                  {p.stock <= 10 ? (
                    <Badge variant="warning">{p.stock}</Badge>
                  ) : (
                    p.stock
                  )}
                </td>
                <td className="px-4 py-3 text-muted">{p.shipping.dispatchLabel}</td>
                <td className="px-4 py-3 text-muted">
                  {shippingClassLabels[p.shipping.shippingClass]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
