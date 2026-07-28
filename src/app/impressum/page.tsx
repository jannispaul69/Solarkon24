import type { Metadata } from "next";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Impressum",
  description: `Impressum und Anbieterkennzeichnung von ${shopConfig.name}.`,
  alternates: { canonical: "/impressum" },
  robots: { index: false },
};

export default function ImpressumPage() {
  const { company } = shopConfig;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Impressum</h1>

      <div
        role="note"
        className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm font-medium text-warning"
      >
        Platzhalter-Rechtstext – muss vor dem Livegang durch einen anwaltlich
        geprüften Text ersetzt werden.
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Angaben gemäß § 5 DDG</h2>
        <p className="mt-3">
          {company.legalName}
          <br />
          {company.address}
        </p>
        <p className="mt-3">Vertreten durch: {company.management}</p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Kontakt</h2>
        <p className="mt-3">
          Telefon: {company.phone}
          <br />
          E-Mail: {company.email}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Registereintrag</h2>
        <p className="mt-3">
          Eintragung im Handelsregister
          <br />
          Registergericht: {company.registerCourt}
          <br />
          Registernummer: {company.commercialRegister}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Umsatzsteuer-ID</h2>
        <p className="mt-3">
          Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz:{" "}
          {company.vatId}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          Redaktionell verantwortlich
        </h2>
        <p className="mt-3">
          Verantwortlich gemäß § 18 Abs. 2 MStV:
          <br />
          {company.legalName}
          <br />
          {company.contentResponsible}
          <br />
          {company.address}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          Verbraucherstreitbeilegung
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Angaben zur Bereitschaft oder Verpflichtung zur
          Teilnahme an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle werden vor dem Livegang ergänzt und
          anwaltlich geprüft.
        </p>
      </section>
    </div>
  );
}
