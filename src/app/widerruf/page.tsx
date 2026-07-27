import type { Metadata } from "next";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Widerrufsbelehrung",
  description: `Widerrufsbelehrung von ${shopConfig.name} – Informationen zum Widerrufsrecht für Verbraucher.`,
  alternates: { canonical: "/widerruf" },
  robots: { index: false },
};

export default function WiderrufPage() {
  const { company } = shopConfig;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Widerrufsbelehrung</h1>

      <div
        role="note"
        className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm font-medium text-warning"
      >
        Platzhalter-Rechtstext – muss vor dem Livegang durch einen anwaltlich
        geprüften Text ersetzt werden.
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Widerrufsrecht</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Verbraucher haben das Recht, den Vertrag ohne Angabe
          von Gründen zu widerrufen. Der genaue Wortlaut wird vor dem
          Livegang auf Basis der gesetzlichen Muster-Widerrufsbelehrung
          anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Widerrufsfrist</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Angaben zur Dauer und zum Beginn der Widerrufsfrist,
          abhängig von der Liefersituation (z. B. einheitliche Lieferung,
          Teillieferungen). Wird vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          Ausübung des Widerrufsrechts
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Beschreibung, wie der Widerruf zu erklären ist
          (eindeutige Erklärung, z. B. per Post oder E-Mail an{" "}
          {company.legalName}, {company.address}, {company.email}), sowie
          Hinweis auf das Muster-Widerrufsformular. Wird vor dem Livegang
          anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Folgen des Widerrufs</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Regelungen zur Rückzahlung geleisteter Zahlungen, zur
          Rücksendung der Waren, zu Rücksendekosten und zum Wertersatz. Wird
          vor dem Livegang anwaltlich ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">
          Ausschluss und vorzeitiges Erlöschen des Widerrufsrechts
        </h2>
        <p className="mt-3 text-muted">
          Platzhalter: Hinweise, für welche Verträge das Widerrufsrecht nicht
          besteht oder vorzeitig erlischt. Wird vor dem Livegang anwaltlich
          geprüft und ausformuliert.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Muster-Widerrufsformular</h2>
        <p className="mt-3 text-muted">
          Platzhalter: Hier wird vor dem Livegang das gesetzliche
          Muster-Widerrufsformular eingefügt, mit dem Verbraucher den
          Widerruf erklären können.
        </p>
      </section>
    </div>
  );
}
