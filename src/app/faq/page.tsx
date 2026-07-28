import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Häufig gestellte Fragen (FAQ)",
  description:
    "Antworten auf häufige Fragen rund um Balkonkraftwerke, Versand, Montagevermittlung, Speicher, Zahlung und Widerruf bei Solarkon24.",
  alternates: { canonical: "/faq" },
};

interface FaqEntry {
  question: string;
  answer: string;
}

const faqs: FaqEntry[] = [
  {
    question: "Was ist ein Balkonkraftwerk?",
    answer:
      "Ein Balkonkraftwerk ist eine kleine Photovoltaik-Anlage aus ein bis zwei Solarmodulen und einem Mikrowechselrichter. Sie wird an Balkon, Wand, Terrasse oder Garage montiert, an eine Steckdose angeschlossen und speist den erzeugten Strom direkt in Ihren Haushalt ein. So können Sie einen Teil Ihres Strombedarfs selbst decken – wie viel, hängt unter anderem von Standort, Ausrichtung und Ihrem Verbrauch ab.",
  },
  {
    question: "Passt ein Set zu meinem Balkongeländer?",
    answer:
      "Das hängt vor allem von der Geländerart ab: Runde, eckige und Gitterstab-Geländer benötigen unterschiedliche Halterungen, für Betonbrüstungen und Wände gibt es eigene Lösungen. Unser Konfigurator fragt Ihre Montagesituation ab und schlägt passende Sets vor. Wenn Sie unsicher sind, können Sie uns über die Beratung ein Foto Ihres Geländers senden.",
  },
  {
    question: "Wie lange dauert der Versand und wie wird geliefert?",
    answer:
      "Die voraussichtliche Versandzeit sehen Sie direkt an jedem Produkt. Kleinere Komponenten wie Wechselrichter oder Halterungen kommen als Paket, einzelne Module meist als Sperrgut. Komplettsets mit mehreren Modulen werden per Spedition auf einer Palette geliefert, in der Regel frei Bordsteinkante – die Spedition stimmt den Liefertermin telefonisch mit Ihnen ab. Bestellen Sie Produkte mit unterschiedlichen Versandzeiten, kann die Lieferung in mehreren Sendungen erfolgen.",
  },
  {
    question: "Wer führt die Montage aus?",
    answer:
      "Die Montage führt der jeweils vermittelte Montagepartner aus. Solarkon24 vermittelt Ihnen auf Wunsch einen ausgewählten Fachbetrieb aus unserem Netzwerk, unterstützt die Kommunikation und begleitet den Prozess von der ersten Anfrage bis zur Terminabstimmung. Der Montagevertrag kommt dabei grundsätzlich zwischen Ihnen und dem Montagepartner zustande.",
  },
  {
    question: "Ist ein Speicher für mich sinnvoll?",
    answer:
      "Ein Speicher verschiebt tagsüber erzeugten Solarstrom in die Abendstunden. Ob sich die Anschaffung für Sie lohnt, hängt von Ihrem Verbrauchsverhalten, der Anlagengröße und dem Strompreis ab – pauschale Aussagen dazu sind nicht seriös. Viele Systeme lassen sich später um einen Speicher erweitern; im Zweifel starten Sie ohne Speicher und rüsten nach, sobald Sie Ihre tatsächliche Erzeugung und Ihren Verbrauch kennen.",
  },
  {
    question: "Wie funktioniert die Zahlung?",
    answer:
      "Die Zahlung wird sicher über den Zahlungsdienstleister Stripe abgewickelt. Ihre Zahlungsdaten werden dabei nicht bei Solarkon24 gespeichert. Welche Zahlungsarten aktuell zur Verfügung stehen, sehen Sie im Bestellprozess an der Kasse.",
  },
  {
    question: "Kann ich meine Bestellung widerrufen?",
    answer:
      "Als Verbraucherin oder Verbraucher steht Ihnen ein gesetzliches Widerrufsrecht zu. Die Einzelheiten zu Fristen, Ablauf und möglichen Ausnahmen finden Sie in unserer Widerrufsbelehrung. Bitte bewahren Sie die Verpackung nach Möglichkeit auf – gerade sperrige Speditionsware lässt sich so einfacher und sicherer zurücksenden.",
  },
  {
    question: "Kann ich als Gast bestellen, ohne ein Kundenkonto anzulegen?",
    answer:
      "Ja, eine Gastbestellung ist möglich. Sie benötigen dafür lediglich Ihre Liefer- und Kontaktdaten. Ein Kundenkonto ist optional und erleichtert es Ihnen, Bestellungen später einzusehen.",
  },
  {
    question: "Muss ich mein Balkonkraftwerk anmelden?",
    answer:
      "Für Balkonkraftwerke gelten in Deutschland Melde-Anforderungen, etwa die Registrierung im Marktstammdatenregister. Die Regeln haben sich in den letzten Jahren mehrfach geändert. Bitte prüfen Sie daher individuell, welche Anforderungen aktuell für Ihre Anlage und Ihren Wohnort gelten – in der Beratung geben wir Ihnen gerne eine erste Orientierung, eine verbindliche Rechtsauskunft können wir jedoch nicht erteilen.",
  },
  {
    question: "Gibt es Förderungen für Balkonkraftwerke?",
    answer:
      "Einige Bundesländer und Kommunen bieten zeitweise Förderprogramme an. Ob und in welcher Höhe eine Förderung für Sie verfügbar ist, hängt von Ihrem Wohnort und den jeweils aktuellen Bedingungen ab und sollte individuell geprüft werden – zum Beispiel bei Ihrer Stadt oder Gemeinde.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <h1 className="text-3xl font-semibold sm:text-4xl">
        Häufig gestellte Fragen
      </h1>
      <p className="mt-4 text-lg text-muted">
        Hier finden Sie Antworten auf die Fragen, die uns am häufigsten
        erreichen. Ihre Frage ist nicht dabei? Dann hilft Ihnen unsere
        persönliche Beratung gerne weiter.
      </p>

      <ul className="mt-10 space-y-3">
        {faqs.map((faq) => (
          <li key={faq.question}>
            <details className="group rounded-card border border-line bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium text-heading [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span
                  aria-hidden
                  className="shrink-0 text-primary transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-muted">{faq.answer}</p>
            </details>
          </li>
        ))}
      </ul>

      <div className="mt-12 rounded-card border border-line bg-tint-soft p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Noch Fragen offen?</h2>
        <p className="mt-2 text-muted">
          Wir von {shopConfig.name} beraten Sie gerne persönlich und
          unverbindlich – per E-Mail oder telefonisch.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/beratung">Beratung anfragen</ButtonLink>
          <ButtonLink href="/konfigurator" variant="outline">
            Set konfigurieren
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
