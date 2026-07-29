import { Badge } from "@/components/ui/badge";
import { requireArea } from "@/lib/auth/guard";
import { loadPartners } from "@/lib/installation/partners-db";
import { PartnerCreateForm, PartnerEditForm } from "./partner-forms";

export const dynamic = "force-dynamic";

export default async function AdminPartnerPage() {
  await requireArea("partner");
  const partners = await loadPartners();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Montagepartner</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Interne Bewertungen und Notizen sind ausschließlich hier sichtbar und
        erscheinen nie auf der Website. Änderungen werden protokolliert.
      </p>

      <div className="mt-6">
        <PartnerCreateForm />
      </div>

      <div className="mt-8 space-y-4">
        {partners.map((p) => (
          <details key={p.id} className="rounded-card border border-line bg-white">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-5 py-4">
              <span className="font-medium text-heading">{p.companyName}</span>
              <span className="text-sm text-muted">{p.partnerNumber}</span>
              <Badge variant={p.active ? "success" : "error"}>
                {p.active ? "aktiv" : "inaktiv"}
              </Badge>
              <Badge
                variant={
                  p.privacyStatus === "av_vertrag_liegt_vor" ? "success" : "warning"
                }
              >
                {p.privacyStatus === "av_vertrag_liegt_vor"
                  ? "AV-Vertrag liegt vor"
                  : "Datenschutz in Klärung"}
              </Badge>
              {p.isDemo && <Badge variant="demo">Beispieldaten</Badge>}
              <span className="ml-auto text-sm text-muted">
                {p.services.length} Montagearten
              </span>
            </summary>
            <div className="border-t border-line px-5 py-4">
              <PartnerEditForm
                values={{
                  id: p.id,
                  companyName: p.companyName,
                  contactPerson: p.contactPerson,
                  email: p.email,
                  phone: p.phone,
                  address: p.address,
                  website: p.website,
                  maxDistanceKm: p.maxDistanceKm,
                  capacityNote: p.capacityNote,
                  avgResponseTimeDays: p.avgResponseTimeDays,
                  internalQualityRating: p.internalQualityRating,
                  contractStatus: p.contractStatus,
                  privacyStatus: p.privacyStatus,
                  internalNotes: p.internalNotes,
                  active: p.active,
                }}
              />
              {p.services.length > 0 && (
                <p className="mt-4 text-sm text-muted">
                  Montagearten: {p.services.join(", ")} — werden derzeit über die
                  Datenbank gepflegt (Tabelle
                  {" "}
                  <code>installation_partner_services</code>).
                </p>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
