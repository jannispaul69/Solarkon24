import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { loadPartners, getPartnerByIdFromDb } from "@/lib/installation/partners-db";
import { photoCategories } from "@/lib/installation/schema";
import { getStore } from "@/lib/store";
import { installationStatusLabels } from "@/types/records";
import { WorkflowPanel } from "./workflow-panel";
import { requireArea } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

export default async function AdminMontageanfrageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireArea("montage");

  const { id } = await params;
  const store = getStore();
  const request = await store.getById("installation_requests", id);
  if (!request) notFound();

  const history = (await store.list("installation_request_status_history"))
    .filter((h) => h.request_id === id)
    .reverse();
  const partner = request.partner_id
    ? ((await getPartnerByIdFromDb(request.partner_id)) ?? null)
    : null;

  const fields: [string, string][] = [
    ["Name", `${request.first_name} ${request.last_name}`],
    ["E-Mail", request.email],
    ["Telefon", request.phone],
    ["Adresse", `${request.street}, ${request.plz} ${request.city}`],
    ["Objektart", request.object_type],
    ["Eigentumsverhältnis", request.ownership],
    ["Montageort", request.placement],
    ["Gewünschtes System", request.desired_system],
    ["Bestelltes Produkt", request.ordered_product ?? "–"],
    ["Bestellnummer", request.order_number ?? "–"],
    ["Vorhandene Komponenten", request.existing_components ?? "–"],
    ["Geländerart", request.railing_type ?? "–"],
    ["Montagehöhe", request.mounting_height ?? "–"],
    ["Stromanschluss", request.power_outlet],
    ["Wunschzeitraum", request.preferred_period ?? "–"],
    ["Bevorzugte Kontaktart", request.contact_preference],
    ["Nachricht", request.message ?? "–"],
    ["PLZ-Prüfung", request.plz_check_status],
    ["Montagegebiet", request.service_area_id ?? "–"],
  ];

  return (
    <div>
      <p className="text-sm">
        <Link href="/admin/montageanfragen" className="text-primary hover:underline">
          ← Alle Montageanfragen
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">
          Anfrage {request.first_name} {request.last_name}
        </h1>
        <Badge variant="info">{installationStatusLabels[request.status]}</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">
        {request.id} · eingegangen am {formatDateTime(request.created_at)}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-card border border-line bg-white">
            <h2 className="border-b border-line bg-tint-soft px-4 py-2.5 font-medium text-heading">
              Anfragedaten
            </h2>
            <dl className="divide-y divide-line">
              {fields.map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[200px_1fr]">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="overflow-hidden rounded-card border border-line bg-white">
            <h2 className="border-b border-line bg-tint-soft px-4 py-2.5 font-medium text-heading">
              Einwilligungen
            </h2>
            <div className="space-y-3 px-4 py-3 text-sm">
              <p>
                <Badge variant="success">Kontakt</Badge>{" "}
                <span className="text-muted">
                  Version {request.consent_contact.version}, erteilt am{" "}
                  {formatDateTime(request.consent_contact.granted_at)}
                </span>
              </p>
              {request.consent_partner_referral ? (
                <p>
                  <Badge variant="success">Datenweitergabe</Badge>{" "}
                  <span className="text-muted">
                    Version {request.consent_partner_referral.version}, erteilt am{" "}
                    {formatDateTime(request.consent_partner_referral.granted_at)}
                  </span>
                </p>
              ) : (
                <p>
                  <Badge variant="warning">Datenweitergabe ausstehend</Badge>{" "}
                  <span className="text-muted">
                    Vor einer Übermittlung an den Partner einholen.
                  </span>
                </p>
              )}
              {request.partner_data_shared_at && (
                <p className="text-muted">
                  Daten übermittelt am {formatDateTime(request.partner_data_shared_at)}{" "}
                  durch {request.shared_by} an {partner?.companyName ?? request.partner_id}.
                </p>
              )}
            </div>
          </section>

          {request.photo_names.length > 0 && (
            <section className="overflow-hidden rounded-card border border-line bg-white">
              <h2 className="border-b border-line bg-tint-soft px-4 py-2.5 font-medium text-heading">
                Hochgeladene Fotos
              </h2>
              <ul className="space-y-1.5 px-4 py-3 text-sm text-ink">
                {request.photo_names.map((p) => (
                  <li key={p.filename}>
                    {photoCategories.find((c) => c.id === p.category)?.label ?? p.category}
                    : <span className="text-muted">{p.filename}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line px-4 py-2 text-xs text-muted">
                Dateien liegen im Entwicklungsmodus unter .data/uploads/{request.id}/.
              </p>
            </section>
          )}

          <section className="overflow-hidden rounded-card border border-line bg-white">
            <h2 className="border-b border-line bg-tint-soft px-4 py-2.5 font-medium text-heading">
              Statusverlauf
            </h2>
            <ul className="divide-y divide-line">
              {history.map((h) => (
                <li key={h.id} className="px-4 py-2.5 text-sm">
                  <p className="text-ink">
                    {h.from_status
                      ? `${installationStatusLabels[h.from_status]} → `
                      : ""}
                    <span className="font-medium">
                      {installationStatusLabels[h.to_status]}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDateTime(h.created_at)} · {h.actor}
                    {h.note ? ` · ${h.note}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div>
          <WorkflowPanel
            requestId={request.id}
            currentStatus={request.status}
            partners={(await loadPartners())
              .filter((p) => p.active)
              .map((p) => ({ id: p.id, label: `${p.companyName} (${p.partnerNumber})` }))}
            hasReferralConsent={request.consent_partner_referral !== null}
            hasPartner={request.partner_id !== null}
          />
          {partner && (
            <div className="mt-6 rounded-card border border-line bg-white p-5 text-sm">
              <h2 className="font-semibold text-heading">Zugeordneter Partner</h2>
              <p className="mt-2 text-ink">{partner.companyName}</p>
              <p className="text-muted">{partner.contactPerson}</p>
              <p className="text-muted">{partner.email}</p>
              <p className="text-muted">{partner.phone}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
