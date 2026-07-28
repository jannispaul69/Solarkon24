import { Badge } from "@/components/ui/badge";
import { leadStatusLabels, leadTypeLabels } from "@/lib/admin/labels";
import { formatDateTime } from "@/lib/format";
import { getStore } from "@/lib/store";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await requireArea("leads");

  const leads = [...(await getStore().list("leads"))].reverse();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Beratungsanfragen & Leads</h1>
      {leads.length === 0 ? (
        <p className="mt-4 text-muted">
          Noch keine Anfragen vorhanden. Beratungs-, Rückruf- und
          Konfigurator-Anfragen erscheinen hier.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-tint-soft text-heading">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Eingang</th>
                <th scope="col" className="px-4 py-3 font-medium">Art</th>
                <th scope="col" className="px-4 py-3 font-medium">Name</th>
                <th scope="col" className="px-4 py-3 font-medium">Kontakt</th>
                <th scope="col" className="px-4 py-3 font-medium">Quelle</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-muted">{formatDateTime(l.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="info">{leadTypeLabels[l.type]}</Badge>
                  </td>
                  <td className="px-4 py-3">{l.name}</td>
                  <td className="px-4 py-3 text-muted">
                    {l.email}
                    {l.phone ? ` · ${l.phone}` : ""}
                  </td>
                  <td className="px-4 py-3 text-muted">{l.source}</td>
                  <td className="px-4 py-3">
                    <Badge variant={l.status === "neu" ? "warning" : "success"}>
                      {leadStatusLabels[l.status]}
                    </Badge>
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
