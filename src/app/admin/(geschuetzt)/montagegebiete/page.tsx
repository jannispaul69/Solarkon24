import { Badge } from "@/components/ui/badge";
import { requireArea } from "@/lib/auth/guard";
import { loadServiceAreas } from "@/lib/installation/service-areas-db";
import { loadPartners } from "@/lib/installation/partners-db";
import { AreaCreateForm, AreaEditForm } from "./area-forms";

export const dynamic = "force-dynamic";

const availabilityLabel = {
  verfuegbar: { label: "Montage verfügbar", variant: "success" },
  pruefung_erforderlich: { label: "Individuelle Prüfung", variant: "warning" },
  nicht_verfuegbar: { label: "Nicht verfügbar", variant: "error" },
} as const;

export default async function AdminMontagegebietePage() {
  await requireArea("gebiete");

  const [areas, partners] = await Promise.all([loadServiceAreas(), loadPartners()]);
  const partnerOptions = partners.map((p) => ({
    id: p.id,
    label: `${p.companyName} (${p.partnerNumber})`,
  }));
  const partnerNames = new Map(partners.map((p) => [p.id, p.companyName]));

  return (
    <div>
      <h1 className="text-2xl font-semibold">Montagegebiete</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Diese Postleitzahlbereiche entscheiden, ob wir einer Kundin oder einem
        Kunden eine Montagevermittlung in Aussicht stellen. Der längste
        passende PLZ-Treffer gewinnt. Änderungen wirken sofort auf die
        PLZ-Prüfung unter /montage und im Konfigurator und werden protokolliert.
      </p>

      <div className="mt-6">
        <AreaCreateForm partners={partnerOptions} />
      </div>

      <div className="mt-8 space-y-4">
        {areas.map((a) => {
          const avail = availabilityLabel[a.availability];
          return (
            <details
              key={a.id}
              className="rounded-card border border-line bg-white"
            >
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-5 py-4">
                <span className="font-medium text-heading">{a.plzPrefix}…</span>
                <span className="text-ink">{a.place}</span>
                <span className="text-sm text-muted">{a.region}</span>
                <Badge variant={avail.variant}>{avail.label}</Badge>
                {!a.active && <Badge variant="warning">inaktiv</Badge>}
                {a.isDemo && <Badge variant="demo">Beispieldaten</Badge>}
                <span className="ml-auto text-sm text-muted">
                  {a.partnerId ? (partnerNames.get(a.partnerId) ?? "–") : "kein Partner"}
                </span>
              </summary>
              <div className="border-t border-line px-5 py-4">
                <AreaEditForm
                  values={{
                    id: a.id,
                    plzPrefix: a.plzPrefix,
                    place: a.place,
                    region: a.region,
                    availability: a.availability,
                    partnerId: a.partnerId,
                    maxTravelDistanceKm: a.maxTravelDistanceKm,
                    possibleSurcharge: a.possibleSurcharge,
                    internalNotes: a.internalNotes,
                    active: a.active,
                  }}
                  partners={partnerOptions}
                />
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
