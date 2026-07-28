import type { Metadata } from "next";
import { CalendarClock, Info, MapPin, PackageOpen, Truck } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { shippingClasses, shippingSettings } from "@/config/shipping";
import { formatPrice } from "@/lib/format";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Versand und Lieferung",
  description:
    "Alles zu Versand und Lieferung bei Solarkon24: produktspezifische Versandzeiten, Versandklassen und Kosten, Speditionsversand mit Terminabsprache und Teillieferungen.",
  alternates: { canonical: "/versand" },
};

const sortedClasses = Object.values(shippingClasses).sort(
  (a, b) => a.priority - b.priority,
);

export default function VersandPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">
        Versand und Lieferung
      </h1>
      <p className="mt-4 text-lg text-muted">
        Wir versenden deutschlandweit – vom einzelnen Kabel bis zum kompletten
        Solarset. Hier erfahren Sie, wie Versandzeiten und Versandkosten bei{" "}
        {shopConfig.name} funktionieren.
      </p>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <CalendarClock size={24} aria-hidden className="text-primary" />
          Produktspezifische Versandzeiten
        </h2>
        <p className="mt-3 text-ink">
          Jedes Produkt hat seine eigene Versandzeit, die Sie direkt auf der
          jeweiligen Produktseite finden. So sehen Sie schon vor der Bestellung,
          wann ein Artikel voraussichtlich unser Lager verlässt. Bestellen Sie
          mehrere Artikel mit unterschiedlichen Versandzeiten, richtet sich der
          gemeinsame Versand nach dem Artikel mit der längsten Versandzeit –
          sofern wir nicht in Teillieferungen versenden.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <Truck size={24} aria-hidden className="text-primary" />
          Versandklassen und Kosten
        </h2>
        <p className="mt-3 text-ink">
          Abhängig von Größe und Gewicht wird jedes Produkt einer Versandklasse
          zugeordnet. Die Versandkosten Ihrer Bestellung setzen sich aus den
          Versandklassen der bestellten Artikel zusammen und werden Ihnen im
          Warenkorb und an der Kasse transparent angezeigt.
        </p>
        <div className="mt-6 overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-tint-soft text-heading">
                <th scope="col" className="px-4 py-3 font-medium">
                  Versandart
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Beschreibung
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Kosten
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedClasses.map((cls) => (
                <tr key={cls.id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3 align-top font-medium text-heading">
                    {cls.label}
                  </td>
                  <td className="px-4 py-3 align-top text-muted">
                    {cls.description}
                    {cls.requiresAppointment
                      ? " Die Zustellung erfolgt nach Terminabsprache."
                      : null}
                  </td>
                  <td className="px-4 py-3 align-top text-ink">
                    {cls.flatPerOrder ? (
                      <>{formatPrice(cls.baseCents)} pauschal pro Bestellung</>
                    ) : (
                      <>
                        {formatPrice(cls.baseCents)}
                        <span className="block text-muted">
                          je weiteres Paket:{" "}
                          {formatPrice(cls.perAdditionalPackageCents)}
                        </span>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Card className="mt-4 bg-tint-soft">
          <CardBody className="flex items-start gap-3 p-4 sm:p-5">
            <Info size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />
            <p className="text-sm text-ink">
              Hinweis: Die hier gezeigten Versandkosten sind Beispielwerte aus
              der Entwicklungsphase des Shops. Verbindlich sind immer die im
              Bestellprozess angezeigten Versandkosten.
            </p>
          </CardBody>
        </Card>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <CalendarClock size={24} aria-hidden className="text-primary" />
          Speditionsversand mit Terminabsprache
        </h2>
        <p className="mt-3 text-ink">
          Große und schwere Artikel – zum Beispiel Solarmodule oder komplette
          Sets – liefern wir per Spedition. Nach Bestelleingang meldet sich die
          Spedition bei Ihnen und vereinbart einen passenden Liefertermin.
          Bitte achten Sie darauf, dass Sie unter der angegebenen Telefonnummer
          erreichbar sind, damit die Terminabstimmung reibungslos klappt.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <PackageOpen size={24} aria-hidden className="text-primary" />
          Teillieferungen
        </h2>
        <p className="mt-3 text-ink">
          Damit Sie nicht unnötig warten, kann Ihre Bestellung in mehreren
          Teillieferungen bei Ihnen ankommen – etwa wenn Zubehör früher
          versandfertig ist als ein Solarmodul. Zusätzliche Versandkosten
          entstehen Ihnen dadurch nicht.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2.5 text-2xl font-semibold">
          <MapPin size={24} aria-hidden className="text-primary" />
          Liefergebiet
        </h2>
        <p className="mt-3 text-ink">
          Wir liefern innerhalb von {shippingSettings.shippingCountry} – vom
          Paketversand bis zur Speditionslieferung. Eine Lieferung in andere
          Länder bieten wir derzeit nicht an.
        </p>
      </section>
    </div>
  );
}
