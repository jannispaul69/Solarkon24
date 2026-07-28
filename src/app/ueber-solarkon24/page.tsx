import type { Metadata } from "next";
import { MessageCircle, Settings2, ShoppingBag, Wrench } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Über Solarkon24",
  description:
    "Solarkon24 steht für verständliche Solartechnik: Balkonkraftwerke und Komplettsets im Shop, ein Konfigurator für Ihre Wohnsituation, persönliche Beratung und Montagevermittlung.",
  alternates: { canonical: "/ueber-solarkon24" },
};

const offerings = [
  {
    icon: ShoppingBag,
    title: "Shop mit Komplettsets",
    text: "Balkonkraftwerke, Speicher und Zubehör – als aufeinander abgestimmte Sets oder einzeln, mit produktspezifischen Lieferzeiten.",
    href: "/shop",
    linkLabel: "Zum Shop",
  },
  {
    icon: Settings2,
    title: "Konfigurator",
    text: "Beantworten Sie wenige Fragen zu Balkon, Dach oder Garten und erhalten Sie eine nachvollziehbare Empfehlung.",
    href: "/konfigurator",
    linkLabel: "Set konfigurieren",
  },
  {
    icon: MessageCircle,
    title: "Persönliche Beratung",
    text: "Wir beantworten Ihre Fragen verständlich und ohne Fachjargon – per E-Mail oder telefonisch.",
    href: "/beratung",
    linkLabel: "Beratung anfragen",
  },
  {
    icon: Wrench,
    title: "Montagevermittlung",
    text: `Auf Wunsch vermitteln wir einen ausgewählten Montagepartner. Aktuelles Montagegebiet: ${shopConfig.installation.regionLabel}.`,
    href: "/montage",
    linkLabel: "Montage anfragen",
  },
];

export default function UeberSolarkon24Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">
        Über {shopConfig.name}
      </h1>
      <p className="mt-4 text-lg text-muted">{shopConfig.claim}</p>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Was hinter dem Namen steckt</h2>
        <p className="mt-3 text-ink">
          {shopConfig.brandMeaning} Genau darum geht es uns: Solarstrom dort
          möglich machen, wo Menschen wohnen – auf dem Balkon, auf der
          Terrasse, im Garten oder auf dem Dach.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Unsere Mission</h2>
        <p className="mt-3 text-ink">
          Solartechnik muss nicht kompliziert sein. Unsere Mission ist es,
          Solartechnik für alle Wohnsituationen verständlich zu machen: klare
          Produktinformationen statt Fachjargon, aufeinander abgestimmte
          Komplettsets statt unübersichtlicher Einzelteile und ehrliche
          Beratung statt leerer Versprechen. So können Sie selbst gut
          informiert entscheiden, welches System zu Ihnen passt.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">
          Was {shopConfig.name} Ihnen bietet
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {offerings.map(({ icon: Icon, title, text, href, linkLabel }) => (
            <Card key={title}>
              <CardBody className="p-4 sm:p-5">
                <Icon size={22} aria-hidden className="text-primary" />
                <h3 className="mt-2 font-semibold text-heading">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
                <a
                  href={href}
                  className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
                >
                  {linkLabel}
                </a>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl bg-tint-soft px-6 py-8 text-center sm:px-10">
        <h2 className="text-2xl font-semibold">
          Finden Sie Ihr passendes Solarsystem
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Starten Sie mit dem Konfigurator oder lassen Sie sich unverbindlich
          beraten – wir begleiten Sie von der Auswahl bis zur Montage.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/konfigurator" size="lg">
            Set konfigurieren
          </ButtonLink>
          <ButtonLink href="/beratung" variant="outline" size="lg">
            Beratung anfragen
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
