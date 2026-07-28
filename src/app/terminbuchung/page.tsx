import type { Metadata } from "next";
import { ConsultationForm } from "@/app/beratung/consultation-form";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Termin buchen",
  description:
    "Buchen Sie einen persönlichen Beratungstermin bei Solarkon24 – per Telefon oder Video, unverbindlich und ganz nach Ihrem Zeitplan.",
  alternates: { canonical: "/terminbuchung" },
};

export default function TerminbuchungPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Termin buchen</h1>
      <p className="mt-4 text-lg text-muted">
        Sie möchten Ihre Fragen lieber im Gespräch klären? Buchen Sie einen
        persönlichen Beratungstermin per Telefon oder Video. Teilen Sie uns
        einfach mit, worum es geht und wann Sie am besten erreichbar sind –
        wir melden uns zur Terminabstimmung bei Ihnen.
      </p>
      <p className="mt-3 text-sm text-muted">
        Der Termin ist unverbindlich und verpflichtet Sie zu nichts. Für die
        Terminabstimmung benötigen wir Ihre Telefonnummer.
      </p>
      <div className="mt-8">
        <h2 className="mb-5 text-2xl font-semibold">
          Terminanfrage an {shopConfig.name}
        </h2>
        <ConsultationForm presetSource="terminbuchung" />
      </div>
    </div>
  );
}
