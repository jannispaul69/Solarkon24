import type { Metadata } from "next";
import { shopConfig } from "@/config/shop";
import { PlzQuickCheck } from "./plz-check";
import { InstallationRequestForm } from "./request-form";

export const metadata: Metadata = {
  title: "Montagepartner für Balkonkraftwerke in Bremen und bis Hamburg",
  description:
    "Balkonkraftwerk-Montage zwischen Bremen und Hamburg: Solarkon24 vermittelt Ihnen einen ausgewählten Montagepartner und begleitet auf Wunsch den gesamten Prozess.",
  alternates: { canonical: "/montage" },
};

const processSteps = [
  "Sie stellen Ihre Montageanfrage – gerne mit Fotos.",
  "Wir prüfen Postleitzahl und grundlegende Angaben.",
  "Wir prüfen, ob ein passender Montagepartner verfügbar ist.",
  "Bei Bedarf bitten wir Sie um weitere Fotos oder Informationen.",
  "Mit Ihrer Einwilligung stellen wir den Kontakt zum Montagepartner her.",
  "Auf Wunsch übernehmen wir die Kommunikation und Koordination.",
  "Der Montagepartner prüft die technische Umsetzbarkeit.",
  "Der Montagepartner erstellt gegebenenfalls ein Angebot.",
  "Sie stimmen den Termin mit dem Montagepartner ab.",
  "Wir begleiten den Status des Prozesses bis zum Abschluss.",
];

export default async function MontagePage({
  searchParams,
}: {
  searchParams: Promise<{ plz?: string }>;
}) {
  const { plz } = await searchParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Sie wünschen eine professionelle Montage?
        </h1>
        <p className="mt-4 text-lg text-muted">
          Gerne stellen wir Ihnen einen ausgewählten Montagepartner zur
          Verfügung. Auf Wunsch übernimmt {shopConfig.name} die Kommunikation
          und begleitet den gesamten Prozess für Sie – von der Prüfung Ihrer
          Anfrage über die Abstimmung mit dem Montagepartner bis zur
          Terminorganisation.
        </p>
        <p className="mt-4 rounded-lg bg-tint-soft px-4 py-3 text-sm text-heading">
          Die Durchführung der Montage, die technische Prüfung vor Ort und das
          konkrete Angebot erfolgen durch den jeweils vermittelten
          Montagepartner. Die Verfügbarkeit ist abhängig von Region,
          Auftragsumfang und Kapazität.
        </p>
        <p className="mt-3 text-sm text-muted">
          Aktuelles Montagegebiet: {shopConfig.installation.regionLabel}.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <PlzQuickCheck />
          <div className="rounded-card border border-line bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">So läuft die Vermittlung ab</h2>
            <ol className="mt-4 space-y-2.5">
              {processSteps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm text-ink">
                  <span
                    aria-hidden
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-semibold text-primary"
                  >
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div id="anfrage">
          <h2 className="mb-5 text-2xl font-semibold">Montage anfragen</h2>
          <InstallationRequestForm presetPlz={plz} />
        </div>
      </div>
    </div>
  );
}
