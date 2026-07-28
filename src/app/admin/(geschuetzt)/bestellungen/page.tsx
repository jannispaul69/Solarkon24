import { Badge } from "@/components/ui/badge";
import { paymentStatusLabels } from "@/lib/admin/labels";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getStore } from "@/lib/store";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

const paymentVariant = {
  bezahlt: "success",
  offen: "warning",
  fehlgeschlagen: "error",
  erstattet: "info",
} as const;

export default async function AdminBestellungenPage() {
  await requireArea("bestellungen");

  const orders = [...(await getStore().list("orders"))].reverse();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Bestellungen</h1>
      {orders.length === 0 ? (
        <p className="mt-4 text-muted">
          Noch keine Bestellungen vorhanden. Bestellungen aus dem Checkout
          erscheinen hier.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-tint-soft text-heading">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Bestellnummer</th>
                <th scope="col" className="px-4 py-3 font-medium">Datum</th>
                <th scope="col" className="px-4 py-3 font-medium">Artikel</th>
                <th scope="col" className="px-4 py-3 font-medium">Summe</th>
                <th scope="col" className="px-4 py-3 font-medium">Zahlung</th>
                <th scope="col" className="px-4 py-3 font-medium">Anbieter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-medium text-heading">{o.order_number}</td>
                  <td className="px-4 py-3 text-muted">{formatDateTime(o.created_at)}</td>
                  <td className="px-4 py-3 text-muted">
                    {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                  </td>
                  <td className="px-4 py-3">{formatPrice(o.total_cents)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={paymentVariant[o.payment_status]}>
                      {paymentStatusLabels[o.payment_status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted">{o.payment_provider}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
