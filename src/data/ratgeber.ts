/**
 * Ratgeber articles (DEMO content, marked as editorial placeholders).
 * In production these live in blog_posts; this typed module is the dev
 * stand-in served through the same accessor pattern as the catalog.
 */

export interface RatgeberArticle {
  slug: string;
  title: string;
  excerpt: string;
  /** Sections of the article: heading + paragraphs. */
  sections: { heading: string | null; paragraphs: string[] }[];
  readingMinutes: number;
  publishedAt: string;
  isDemo: true;
}

export const ratgeberArticles: RatgeberArticle[] = [
  {
    slug: "welches-balkonkraftwerk-passt-zu-meinem-balkon",
    title: "Welches Balkonkraftwerk passt zu meinem Balkon?",
    excerpt:
      "Geländerart, Ausrichtung, Fläche: Diese drei Fragen entscheiden, welches Set an Ihren Balkon passt.",
    readingMinutes: 5,
    publishedAt: "2026-07-01",
    isDemo: true,
    sections: [
      {
        heading: null,
        paragraphs: [
          "Ein Balkonkraftwerk besteht in der Regel aus ein bis zwei Solarmodulen, einem Mikrowechselrichter und einer Halterung. Welche Kombination zu Ihrem Balkon passt, hängt vor allem von drei Dingen ab: der Art Ihres Geländers, der Ausrichtung des Balkons und der verfügbaren Fläche.",
        ],
      },
      {
        heading: "Die Geländerart bestimmt die Halterung",
        paragraphs: [
          "Runde, eckige und Gitterstab-Geländer benötigen unterschiedliche Klemmen und Haken. Bei massiven Betonbrüstungen kommen Aufsatz- oder Wandhalterungen zum Einsatz. Prüfen Sie außerdem, wie viel Gewicht Ihr Geländer tragen darf – bei filigranen Geländern kann ein Leichtmodul die bessere Wahl sein.",
          "Wenn Sie unsicher sind, welche Geländerart Sie haben, hilft ein Foto: In unserer Beratung und im Montageanfrage-Formular können Sie Bilder hochladen.",
        ],
      },
      {
        heading: "Ausrichtung und Verschattung",
        paragraphs: [
          "Eine Südausrichtung liefert in Summe am meisten Ertrag, Ost- oder Westbalkone verteilen die Erzeugung stärker auf Morgen- und Abendstunden. Auch mit Ost-West-Ausrichtung kann sich ein Balkonkraftwerk lohnen – wichtig ist vor allem, dass keine dauerhafte Verschattung durch Bäume oder Nachbargebäude besteht.",
        ],
      },
      {
        heading: "Unser Tipp",
        paragraphs: [
          "Nutzen Sie den Solarkon24-Konfigurator: Er fragt genau diese Punkte ab und schlägt Ihnen passende Sets mit nachvollziehbarer Begründung vor.",
        ],
      },
    ],
  },
  {
    slug: "welche-halterung-benoetige-ich",
    title: "Welche Halterung benötige ich?",
    excerpt:
      "Geländer, Wand, Flachdach oder Aufständerung – so finden Sie die passende Befestigung für Ihre Module.",
    readingMinutes: 4,
    publishedAt: "2026-07-05",
    isDemo: true,
    sections: [
      {
        heading: null,
        paragraphs: [
          "Die Halterung verbindet Ihr Solarmodul sicher mit Balkon, Wand oder Dach. Die richtige Wahl hängt vom Montageort ab.",
        ],
      },
      {
        heading: "Balkongeländer",
        paragraphs: [
          "Geländerhalterungen werden mit Klemmen oder Haken befestigt und lassen sich oft im Winkel verstellen. Achten Sie darauf, dass die Halterung zu Ihrer Geländerform passt – rund, eckig oder Gitterstab.",
        ],
      },
      {
        heading: "Flachdach, Garage und Terrasse",
        paragraphs: [
          "Auf ebenen Flächen kommen Aufständerungen zum Einsatz, die mit Platten oder Kies beschwert werden. Der Vorteil: Es sind keine Bohrungen in der Dachhaut nötig. Die notwendige Beschwerung hängt von Windlast und Standort ab und sollte fachlich geprüft werden.",
        ],
      },
      {
        heading: "Wand und Fassade",
        paragraphs: [
          "Wandhalterungen benötigen einen tragfähigen Untergrund und passende Dübel. Bei Mietwohnungen gilt: Bohrungen in die Fassade vorher mit der Vermieterin oder dem Vermieter abstimmen.",
        ],
      },
    ],
  },
  {
    slug: "wann-ist-ein-speicher-sinnvoll",
    title: "Wann ist ein Speicher sinnvoll?",
    excerpt:
      "Ein Speicher verschiebt Solarstrom in die Abendstunden. Ob sich das lohnt, hängt von Ihrem Verbrauchsverhalten ab.",
    readingMinutes: 5,
    publishedAt: "2026-07-10",
    isDemo: true,
    sections: [
      {
        heading: null,
        paragraphs: [
          "Ein Balkonkraftwerk erzeugt Strom, wenn die Sonne scheint – also vor allem mittags. Wer tagsüber selten zu Hause ist, speist einen Teil dieses Stroms ungenutzt ins Netz ein. Ein Speicher bewahrt den Strom stattdessen für den Abend auf.",
        ],
      },
      {
        heading: "Wann sich ein Speicher eher lohnt",
        paragraphs: [
          "Ein Speicher ist vor allem dann interessant, wenn Sie überwiegend morgens und abends Strom verbrauchen, Ihre Anlage regelmäßig mehr erzeugt, als Sie gerade nutzen, und Sie Ihre Anlage länger betreiben möchten.",
          "Ob sich die Anschaffung rechnet, hängt vom Einzelfall ab – unter anderem von Anlagengröße, Strompreis und Nutzungsverhalten. Pauschale Ersparnisversprechen sind nicht seriös; rechnen Sie mit Ihren eigenen Zahlen oder lassen Sie sich beraten.",
        ],
      },
      {
        heading: "Nachrüsten ist möglich",
        paragraphs: [
          "Viele Systeme lassen sich später um einen Speicher erweitern. Wenn Sie unsicher sind, starten Sie ohne Speicher und rüsten nach, sobald Sie Ihre tatsächliche Erzeugung und Ihren Verbrauch kennen.",
        ],
      },
    ],
  },
  {
    slug: "was-sollte-vor-der-montage-geprueft-werden",
    title: "Was sollte vor der Montage geprüft werden?",
    excerpt:
      "Tragfähigkeit, Steckdose, Zustimmungen: Diese Punkte klären Sie am besten, bevor das Werkzeug ausgepackt wird.",
    readingMinutes: 6,
    publishedAt: "2026-07-15",
    isDemo: true,
    sections: [
      {
        heading: null,
        paragraphs: [
          "Eine gute Vorbereitung macht die Montage schneller und sicherer. Diese Punkte sollten Sie vorab klären:",
        ],
      },
      {
        heading: "Tragfähigkeit und Befestigung",
        paragraphs: [
          "Hält das Geländer das Gewicht von Modul und Halterung – auch bei Wind? Gerade bei älteren oder filigranen Geländern lohnt ein prüfender Blick, im Zweifel durch einen Fachbetrieb.",
        ],
      },
      {
        heading: "Stromanschluss",
        paragraphs: [
          "Gibt es eine Außensteckdose in der Nähe des Montageortes? Verlängerungskabel quer durch die Wohnung sind keine Dauerlösung. Der Zustand der Elektroinstallation sollte zum Betrieb einer Einspeisung passen – bei Unsicherheit hilft eine Elektrofachkraft.",
        ],
      },
      {
        heading: "Zustimmungen und Anmeldung",
        paragraphs: [
          "In Mietwohnungen und Eigentümergemeinschaften können Zustimmungen erforderlich sein. Informieren Sie sich außerdem über die aktuell geltenden Anmelde-Anforderungen für Ihr Balkonkraftwerk – die Regeln haben sich in den letzten Jahren mehrfach geändert, verlassen Sie sich nicht auf veraltete Angaben.",
        ],
      },
      {
        heading: "Fotos helfen",
        paragraphs: [
          "Wenn Sie eine Montage über Solarkon24 anfragen, laden Sie am besten Fotos vom Montageort, vom Geländer und von der Steckdose hoch. So kann der Montagepartner Ihre Situation realistisch einschätzen.",
        ],
      },
    ],
  },
  {
    slug: "wie-funktioniert-der-versand-grosser-solarmodule",
    title: "Wie funktioniert der Versand großer Solarmodule?",
    excerpt:
      "Paket, Sperrgut oder Spedition? So kommen Module und Komplettsets sicher zu Ihnen.",
    readingMinutes: 4,
    publishedAt: "2026-07-20",
    isDemo: true,
    sections: [
      {
        heading: null,
        paragraphs: [
          "Solarmodule sind groß und empfindlich – deshalb unterscheidet sich der Versand je nach Produkt. Bei Solarkon24 sehen Sie die Versandart und die voraussichtliche Versandzeit direkt an jedem Produkt.",
        ],
      },
      {
        heading: "Paket und Sperrgut",
        paragraphs: [
          "Kleinere Komponenten wie Wechselrichter, Kabel oder Halterungen kommen als normales Paket. Einzelne Glasmodule werden meist als Sperrgut verschickt – gut verpackt, aber mit etwas längerer Zustellzeit.",
        ],
      },
      {
        heading: "Speditionsversand",
        paragraphs: [
          "Komplettsets mit mehreren Modulen liefern wir per Spedition auf einer Palette, in der Regel frei Bordsteinkante. Die Spedition vereinbart nach Bestelleingang telefonisch einen Liefertermin mit Ihnen. Planen Sie eine zweite Person zum Tragen ein – Module sind sperriger, als sie aussehen.",
        ],
      },
      {
        heading: "Mehrere Lieferungen",
        paragraphs: [
          "Bestellen Sie Produkte mit unterschiedlichen Versandzeiten, kann Ihre Bestellung in mehreren Lieferungen ankommen. Sie sehen den Hinweis dazu direkt im Warenkorb.",
        ],
      },
    ],
  },
];

export function getRatgeberArticle(slug: string): RatgeberArticle | undefined {
  return ratgeberArticles.find((a) => a.slug === slug);
}
