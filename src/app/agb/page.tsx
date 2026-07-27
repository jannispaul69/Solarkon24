import type { Metadata } from "next";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "AGB",
  description: `Allgemeine Geschäftsbedingungen von ${shopConfig.name}.`,
  alternates: { canonical: "/agb" },
  robots: { index: false },
};

export default function AgbPage() {
  const { company } = shopConfig;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">
        Allgemeine Geschäftsbedingungen
      </h1>

      <div
        role="note"
        className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm font-medium text-warning"
      >
        Platzhalter-Rechtstext – muss vor dem Livegang durch einen anwaltlich
        geprüften Text ersetzt werden.
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">§ 1 Geltungsbereich</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Diese Allgemeinen Geschäftsbedingungen gelten für alle
          Bestellungen über den Online-Shop von {company.legalName}. Der
          genaue Geltungsbereich, das Verhältnis zu abweichenden Bedingungen
          und der Kundenkreis werden vor dem Livegang anwaltlich
          ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">§ 2 Vertragsschluss</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Beschreibung des Bestellablaufs und des Zeitpunkts des
          Vertragsschlusses (Angebot, Bestellbestätigung, Annahme),
          einschließlich Hinweisen zur Korrektur von Eingabefehlern und zur
          Vertragssprache. Wird vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          § 3 Preise und Versandkosten
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Alle Preise verstehen sich als Gesamtpreise inklusive
          der gesetzlichen Umsatzsteuer. Regelungen zu Versandkosten,
          Versandgebiet ({shopConfig.shippingCountry}) und produktspezifischen
          Lieferzeiten werden vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">§ 4 Zahlung über Stripe</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Die Zahlungsabwicklung erfolgt über den
          Zahlungsdienstleister Stripe. Die verfügbaren Zahlungsarten,
          Fälligkeit und Abwicklungsdetails werden vor dem Livegang
          anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">§ 5 Lieferung</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Regelungen zu Lieferbedingungen, Lieferzeiten,
          Teillieferungen und zum Gefahrübergang. Wird vor dem Livegang
          anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">§ 6 Eigentumsvorbehalt</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Die gelieferte Ware bleibt bis zur vollständigen
          Bezahlung Eigentum von {company.legalName}. Die genaue Ausgestaltung
          wird vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">§ 7 Gewährleistung</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Es gilt das gesetzliche Mängelhaftungsrecht. Ergänzende
          Regelungen und Hinweise werden vor dem Livegang anwaltlich
          ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          § 8 Montagevermittlung als reine Vermittlungsleistung
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: {shopConfig.name} vermittelt auf Wunsch den Kontakt zu
          einem ausgewählten Montagepartner. Die Vermittlung ist eine reine
          Vermittlungsleistung; ein Vertrag über die Montage kommt
          ausschließlich zwischen der Kundin bzw. dem Kunden und dem
          Montagepartner zustande. Die vertragliche Ausgestaltung wird vor
          dem Livegang anwaltlich geprüft und ausformuliert.
        </p>
      </section>
    </div>
  );
}
