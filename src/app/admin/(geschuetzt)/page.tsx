import Link from "next/link";
import { Card, CardBody } from "@/components/ui/card";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getAllProducts } from "@/lib/catalog";
import { getStore } from "@/lib/store";
import { installationStatusLabels } from "@/types/records";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireArea("dashboard");

  const store = getStore();
  const [orders, leads, requests, auditLogs] = await Promise.all([
    store.list("orders"),
    store.list("leads"),
    store.list("installation_requests"),
    store.list("audit_logs"),
  ]);

  const paidOrders = orders.filter((o) => o.payment_status === "bezahlt");
  const revenueCents = paidOrders.reduce((s, o) => s + o.total_cents, 0);
  const openLeads = leads.filter((l) => l.status === "neu");
  const openRequests = requests.filter(
    (r) => !["abgeschlossen", "storniert_kunde", "nicht_umsetzbar"].includes(r.status),
  );
  const withoutPartner = openRequests.filter((r) => r.partner_id === null);
  const pendingConsent = openRequests.filter(
    (r) => r.consent_partner_referral === null,
  );
  const lowStock = (await getAllProducts()).filter((p) => p.stock <= 10);
  const recentAudit = [...auditLogs].reverse().slice(0, 8);
  const recentRequests = [...requests].reverse().slice(0, 5);

  const stats = [
    { label: "Bestellungen", value: String(orders.length), href: "/admin/bestellungen" },
    { label: "Umsatz (bezahlt)", value: formatPrice(revenueCents), href: "/admin/bestellungen" },
    { label: "Offene Beratungsanfragen", value: String(openLeads.length), href: "/admin/leads" },
    { label: "Offene Montageanfragen", value: String(openRequests.length), href: "/admin/montageanfragen" },
    { label: "Montageanfragen ohne Partner", value: String(withoutPartner.length), href: "/admin/montageanfragen" },
    { label: "Ausstehende Einwilligungen", value: String(pendingConsent.length), href: "/admin/montageanfragen" },
    { label: "Produkte mit niedrigem Bestand", value: String(lowStock.length), href: "/admin/produkte" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="h-full transition-colors hover:border-primary">
              <CardBody className="p-4">
                <p className="text-sm text-muted">{s.label}</p>
                <p className="mt-1 text-2xl font-semibold text-heading">{s.value}</p>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold">Neueste Montageanfragen</h2>
          {recentRequests.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Noch keine Anfragen vorhanden.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
              {recentRequests.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/montageanfragen/${r.id}`}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-tint-soft"
                  >
                    <span>
                      {r.first_name} {r.last_name} · {r.plz} {r.city}
                    </span>
                    <span className="text-muted">
                      {installationStatusLabels[r.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Letzte Aktivitäten</h2>
          {recentAudit.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Noch keine Aktivitäten protokolliert.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
              {recentAudit.map((a) => (
                <li key={a.id} className="px-4 py-3 text-sm">
                  <p className="text-ink">
                    <span className="font-medium">{a.actor}</span>: {a.action} (
                    {a.entity})
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDateTime(a.created_at)}
                    {a.details ? ` · ${a.details}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
