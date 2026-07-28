import type { Category } from "@/types/catalog";

export const categories: Category[] = [
  {
    slug: "komplettsets",
    name: "Komplettsets",
    description:
      "Verständlich zusammengestellte Sets für Balkon, Dach, Garage und Terrasse – alle Komponenten aufeinander abgestimmt.",
    seoTitle: "Solarkon24 Komplettsets – Balkonkraftwerk-Sets online kaufen",
    seoDescription:
      "Vorkonfigurierte Balkonkraftwerk- und Photovoltaik-Komplettsets von Solarkon24. Alle Komponenten aufeinander abgestimmt, deutschlandweiter Versand.",
  },
  {
    slug: "solarmodule",
    name: "Solarmodule",
    description:
      "Solarmodule für Balkon, Fassade, Dach und Garten – vom Leichtmodul bis zum bifazialen Glas-Glas-Modul.",
    seoTitle: "Solarmodule für Balkon und Haus kaufen | Solarkon24",
    seoDescription:
      "Solarmodule für Balkonkraftwerke und kleine Photovoltaik-Anlagen. Deutschlandweiter Versand, produktspezifische Lieferzeiten.",
  },
  {
    slug: "wechselrichter",
    name: "Wechselrichter",
    description:
      "Mikrowechselrichter und Hybridwechselrichter – das Herzstück Ihres Solarsystems.",
    seoTitle: "Wechselrichter für Balkonkraftwerke | Solarkon24",
    seoDescription:
      "Mikrowechselrichter und Hybridwechselrichter für Balkonkraftwerke und Komplettsets. Jetzt bei Solarkon24 entdecken.",
  },
  {
    slug: "speicher",
    name: "Speicher",
    description:
      "Batteriespeicher, mit denen Sie Ihren Solarstrom auch abends nutzen können.",
    seoTitle: "Speicher für Balkonkraftwerke | Solarkon24",
    seoDescription:
      "Batteriespeicher für Balkonkraftwerke und kleine Solaranlagen – erweiterbar und verständlich erklärt. Jetzt bei Solarkon24.",
  },
  {
    slug: "halterungen",
    name: "Halterungen",
    description:
      "Halterungssysteme für Balkongeländer, Flachdach, Fassade und Aufständerung.",
    seoTitle: "Halterungen für Solarmodule | Solarkon24",
    seoDescription:
      "Halterungen für Balkongeländer, Flachdach und Fassade. Passend zu den Solarkon24 Solarmodulen und Komplettsets.",
  },
  {
    slug: "kabel-zubehoer",
    name: "Kabel & Zubehör",
    description:
      "Anschlusskabel, Verlängerungen und nützliches Zubehör für Ihre Anlage.",
    seoTitle: "Kabel und Zubehör für Balkonkraftwerke | Solarkon24",
    seoDescription:
      "Anschlusskabel, Verlängerungen und Zubehör für Balkonkraftwerke – passend zu Ihrem Solarkon24-System.",
  },
  {
    slug: "messgeraete",
    name: "Messgeräte",
    description:
      "Energiemessgeräte, mit denen Sie Erzeugung und Verbrauch im Blick behalten.",
    seoTitle: "Energiemessgeräte | Solarkon24",
    seoDescription:
      "Messgeräte für Steckdose und Zählerschrank – behalten Sie Ihre Solarstrom-Erzeugung im Blick.",
  },
  {
    slug: "energiemanagement",
    name: "Energiemanagement",
    description:
      "Smarte Steuerung und Auswertung für Ihr Solarsystem – vom Monitoring bis zur Verbrauchsoptimierung.",
    seoTitle: "Energiemanagement für Solaranlagen | Solarkon24",
    seoDescription:
      "Energiemanagement und Monitoring für Balkonkraftwerke und kleine Photovoltaik-Anlagen bei Solarkon24.",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
