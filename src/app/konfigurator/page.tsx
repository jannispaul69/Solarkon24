import type { Metadata } from "next";
import { ConfiguratorWizard } from "./wizard";

export const metadata: Metadata = {
  title: "Konfigurator – Balkonkraftwerk konfigurieren",
  description:
    "Beantworten Sie wenige Fragen zu Balkon, Dach oder Garten und erhalten Sie eine nachvollziehbare Set-Empfehlung – mit dem Solarkon24-Konfigurator.",
  alternates: { canonical: "/konfigurator" },
};

export default async function KonfiguratorPage({
  searchParams,
}: {
  searchParams: Promise<{ einstieg?: string }>;
}) {
  const { einstieg } = await searchParams;
  const presetPlacement = einstieg === "balkon" ? "balkon" : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold">
          Ihr passendes Set – in wenigen Minuten
        </h1>
        <p className="mt-3 text-muted">
          Beantworten Sie einige Fragen zu Ihrer Wohn- und Montagesituation.
          Sie erhalten eine Empfehlung mit nachvollziehbarer Begründung –
          unverbindlich und ohne Angabe persönlicher Daten.
        </p>
      </div>
      <div className="mt-10">
        <ConfiguratorWizard presetPlacement={presetPlacement} />
      </div>
    </div>
  );
}
