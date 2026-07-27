import type { Metadata } from "next";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description: `Datenschutzerklärung von ${shopConfig.name} – Informationen zur Verarbeitung personenbezogener Daten.`,
  alternates: { canonical: "/datenschutz" },
  robots: { index: false },
};

export default function DatenschutzPage() {
  const { company } = shopConfig;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Datenschutzerklärung</h1>

      <div
        role="note"
        className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm font-medium text-warning"
      >
        Platzhalter-Rechtstext – muss vor dem Livegang durch einen anwaltlich
        geprüften Text ersetzt werden.
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">1. Verantwortlicher</h2>
        <p className="mt-3">
          Verantwortlich für die Datenverarbeitung auf dieser Website ist:
        </p>
        <p className="mt-3">
          {company.legalName}
          <br />
          {company.address}
          <br />
          E-Mail: {company.email}
          <br />
          Telefon: {company.phone}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          2. Datenverarbeitung bei Bestellungen
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Beschreibung der Verarbeitung von Bestell-, Kontakt-
          und Lieferdaten zur Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO),
          einschließlich der eingesetzten Systeme und Empfänger. Wird vor dem
          Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          3. Zahlungsabwicklung über Stripe
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Informationen zur Zahlungsabwicklung über den
          Zahlungsdienstleister Stripe, zu den dabei an Stripe übermittelten
          Daten, zur Rolle von Stripe als Verantwortlicher bzw.
          Auftragsverarbeiter sowie zu möglichen Drittlandübermittlungen. Wird
          vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          4. Formulare und Einwilligungen
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Beschreibung der Datenverarbeitung bei Kontakt-,
          Beratungs- und Montageanfrage-Formularen sowie der dort eingeholten
          Einwilligungen (Art. 6 Abs. 1 lit. a DSGVO), einschließlich Hinweis
          auf die jederzeitige Widerrufbarkeit von Einwilligungen. Wird vor
          dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          5. Weitergabe an Montagepartner
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Eine Weitergabe von Kontaktdaten und
          Projektinformationen an einen ausgewählten Montagepartner erfolgt
          ausschließlich mit ausdrücklicher Einwilligung der betroffenen
          Person. Umfang, Empfänger und Rechtsgrundlage der Weitergabe werden
          vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">6. Betroffenenrechte</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Darstellung der Rechte betroffener Personen,
          insbesondere:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
          <li>Auskunft (Art. 15 DSGVO)</li>
          <li>Berichtigung (Art. 16 DSGVO)</li>
          <li>Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerspruch (Art. 21 DSGVO)</li>
          <li>Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO)</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">7. Speicherdauer</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Angaben zur Dauer der Speicherung personenbezogener
          Daten bzw. zu den Kriterien für die Festlegung der Speicherdauer,
          einschließlich gesetzlicher Aufbewahrungsfristen. Wird vor dem
          Livegang anwaltlich ausformuliert.
        </p>
      </section>
    </div>
  );
}
