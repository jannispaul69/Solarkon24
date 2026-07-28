import { Badge } from "@/components/ui/badge";
import { getPartnerById } from "@/data/partners";
import { serviceAreas } from "@/data/service-areas";
import { requireArea } from "@/lib/auth/guard";

const availabilityLabel = {
  verfuegbar: { label: "Montage verfügbar", variant: "success" },
  pruefung_erforderlich: { label: "Individuelle Prüfung", variant: "warning" },
  nicht_verfuegbar: { label: "Nicht verfügbar", variant: "error" },
} as const;

export default async function AdminMontagegebietePage() {
  await requireArea("gebiete");

  return (
    <div>
      <h1 className="text-2xl font-semibold">Montagegebiete</h1>
      <p className="mt-2 text-sm text-muted">
        DEMO-PLZ-Bereiche für Bremen, den Korridor bis Hamburg und Hamburg –
        vor dem Livegang fachlich prüfen. Mit der Supabase-Anbindung (Phase 2)
        werden Gebiete hier direkt bearbeitbar; Änderungen werden protokolliert.
      </p>
      <div className="mt-6 overflow-x-auto rounded-card border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-tint-soft text-heading">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">PLZ-Bereich</th>
              <th scope="col" className="px-4 py-3 font-medium">Ort / Gebiet</th>
              <th scope="col" className="px-4 py-3 font-medium">Region</th>
              <th scope="col" className="px-4 py-3 font-medium">Verfügbarkeit</th>
              <th scope="col" className="px-4 py-3 font-medium">Partner</th>
              <th scope="col" className="px-4 py-3 font-medium">Max. Anfahrt</th>
              <th scope="col" className="px-4 py-3 font-medium">Zusatzkosten</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {serviceAreas.map((a) => {
              const avail = availabilityLabel[a.availability];
              return (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-medium text-heading">{a.plzPrefix}…</td>
                  <td className="px-4 py-3">{a.place}</td>
                  <td className="px-4 py-3 text-muted">{a.region}</td>
                  <td className="px-4 py-3">
                    <Badge variant={avail.variant}>{avail.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {a.partnerId ? (getPartnerById(a.partnerId)?.companyName ?? "–") : "–"}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {a.maxTravelDistanceKm ? `${a.maxTravelDistanceKm} km` : "–"}
                  </td>
                  <td className="px-4 py-3 text-muted">{a.possibleSurcharge ?? "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
