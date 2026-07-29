import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { loadPartners } from "@/lib/installation/partners-db";
import { getStore } from "@/lib/store";
import { installationStatusLabels } from "@/types/records";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminMontageanfragenPage() {
  await requireArea("montage");

  const requests = [...(await getStore().list("installation_requests"))].reverse();
  const partnerNames = new Map(
    (await loadPartners()).map((p) => [p.id, p.companyName]),
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold">Montageanfragen</h1>
      {requests.length === 0 ? (
        <p className="mt-4 text-muted">
          Noch keine Montageanfragen vorhanden. Anfragen aus dem Formular unter
          /montage erscheinen hier.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-tint-soft text-heading">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Eingang</th>
                <th scope="col" className="px-4 py-3 font-medium">Kunde</th>
                <th scope="col" className="px-4 py-3 font-medium">Ort</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Einwilligung Weitergabe</th>
                <th scope="col" className="px-4 py-3 font-medium">Partner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-tint-soft/50">
                  <td className="px-4 py-3 text-muted">
                    {formatDateTime(r.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/montageanfragen/${r.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {r.first_name} {r.last_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {r.plz} {r.city}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="info">{installationStatusLabels[r.status]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {r.consent_partner_referral ? (
                      <Badge variant="success">liegt vor</Badge>
                    ) : (
                      <Badge variant="warning">ausstehend</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {r.partner_id
                      ? (partnerNames.get(r.partner_id) ?? r.partner_id)
                      : "–"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
