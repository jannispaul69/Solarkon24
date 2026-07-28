import type { Metadata } from "next";
import { CreditCard, Lock, ReceiptText, ShieldCheck } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Zahlungsarten",
  description:
    "Sicher bezahlen bei Solarkon24: Die Zahlungsabwicklung erfolgt über den Zahlungsdienstleister Stripe. Alle verfügbaren Zahlungsarten sehen Sie im Checkout.",
  alternates: { canonical: "/zahlungsarten" },
};

const points = [
  {
    icon: Lock,
    title: "Verschlüsselte Übertragung",
    text: "Ihre Zahlungsdaten werden verschlüsselt direkt an Stripe übertragen und nicht auf unseren Servern gespeichert.",
  },
  {
    icon: CreditCard,
    title: "Auswahl im Checkout",
    text: "Welche Zahlungsarten Ihnen zur Verfügung stehen, sehen Sie übersichtlich im letzten Schritt der Bestellung.",
  },
  {
    icon: ReceiptText,
    title: "Transparente Abrechnung",
    text: "Der zu zahlende Gesamtbetrag inklusive Versandkosten wird Ihnen vor Abschluss der Bestellung angezeigt.",
  },
];

export default function ZahlungsartenPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Zahlungsarten</h1>
      <p className="mt-4 text-lg text-muted">
        Bei {shopConfig.name} bezahlen Sie sicher und bequem. Die gesamte
        Zahlungsabwicklung erfolgt über den etablierten Zahlungsdienstleister
        Stripe.
      </p>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <ShieldCheck size={24} aria-hidden className="text-primary" />
          Sichere Zahlungsabwicklung über Stripe
        </h2>
        <p className="mt-3 text-ink">
          Stripe ist ein international tätiger Zahlungsdienstleister, der die
          Zahlungen vieler Onlineshops abwickelt. Ihre Zahlung wird direkt über
          die gesicherte Infrastruktur von Stripe verarbeitet –{" "}
          {shopConfig.name} erhält dabei zu keinem Zeitpunkt Zugriff auf Ihre
          vollständigen Zahlungsdaten.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">
          Welche Zahlungsarten stehen zur Verfügung?
        </h2>
        <p className="mt-3 text-ink">
          Die verfügbaren Zahlungsarten werden zentral über Stripe gesteuert
          und können sich von Zeit zu Zeit ändern. Welche Zahlungsarten Ihnen
          konkret zur Auswahl stehen, sehen Sie direkt im Checkout, bevor Sie
          Ihre Bestellung abschließen.
        </p>
      </section>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {points.map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <CardBody className="p-4 sm:p-5">
              <Icon size={22} aria-hidden className="text-primary" />
              <h2 className="mt-2 font-semibold text-heading">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Fragen zur Zahlung?</h2>
        <p className="mt-3 text-ink">
          Wenn Sie Fragen zur Bezahlung Ihrer Bestellung haben, helfen wir
          Ihnen gerne weiter – nutzen Sie dafür einfach unsere{" "}
          <a href="/kontakt" className="text-primary underline">
            Kontaktseite
          </a>
          .
        </p>
      </section>
    </div>
  );
}
