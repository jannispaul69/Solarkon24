import { Badge } from "@/components/ui/badge";
import { shippingClassLabels } from "@/lib/admin/labels";
import { formatPrice } from "@/lib/format";
import { getAllProducts, getCategory } from "@/lib/catalog";
import { requireArea } from "@/lib/auth/guard";

export default async function AdminProduktePage() {
  await requireArea("produkte");

  const products = getAllProducts();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Produkte</h1>
      <p className="mt-2 text-sm text-muted">
        Der Katalog wird derzeit aus typisierten Demo-Daten geladen
        (src/data/products.ts). Mit der Supabase-Anbindung (Phase 2) werden
        Produkte, Preise und Versandzeiten hier direkt bearbeitbar; jede
        Änderung wird im Audit-Log protokolliert.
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
                <td className="px-4 py-3 font-medium text-heading">{p.name}</td>
                <td className="px-4 py-3 text-muted">
                  {getCategory(p.categorySlug)?.name}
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
