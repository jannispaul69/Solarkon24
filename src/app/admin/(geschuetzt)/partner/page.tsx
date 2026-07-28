import { Badge } from "@/components/ui/badge";
import { installationPartners } from "@/data/partners";
import { requireArea } from "@/lib/auth/guard";
import {
  contractStatusLabels,
  privacyStatusLabels,
  serviceTypeLabels,
} from "@/lib/admin/labels";

export default async function AdminPartnerPage() {
  await requireArea("partner");

  return (
    <div>
      <h1 className="text-2xl font-semibold">Montagepartner</h1>
      <p className="mt-2 text-sm text-muted">
        DEMO-Daten: Beide Partner sind Beispielfirmen. Interne Bewertungen sind
        niemals öffentlich sichtbar.
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {installationPartners.map((p) => (
          <div key={p.id} className="rounded-card border border-line bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-heading">{p.companyName}</h2>
              <Badge variant={p.active ? "success" : "error"}>
                {p.active ? "aktiv" : "inaktiv"}
              </Badge>
              <Badge variant="demo">Demo</Badge>
            </div>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Partnernummer</dt>
                <dd>{p.partnerNumber}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Ansprechpartner</dt>
                <dd>{p.contactPerson}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Kontakt</dt>
                <dd>
                  {p.email} · {p.phone}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Anschrift</dt>
                <dd>{p.address}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Montagearten</dt>
                <dd>{p.services.map((s) => serviceTypeLabels[s]).join(", ")}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Max. Entfernung</dt>
                <dd>{p.maxDistanceKm} km</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Kapazität</dt>
                <dd>{p.capacityNote}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Reaktionszeit</dt>
                <dd>ca. {p.avgResponseTimeDays} Werktage</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Interne Bewertung</dt>
                <dd>{p.internalQualityRating}/5 (intern)</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Vertragsstatus</dt>
                <dd>{contractStatusLabels[p.contractStatus]}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Datenschutzstatus</dt>
                <dd>{privacyStatusLabels[p.privacyStatus]}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-44 text-muted">Notizen</dt>
                <dd>{p.internalNotes}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
