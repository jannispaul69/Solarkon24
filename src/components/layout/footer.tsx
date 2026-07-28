import Link from "next/link";
import { Logo } from "@/components/logo";
import { shopConfig } from "@/config/shop";

const columns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "Alle Produkte" },
      { href: "/komplettsets", label: "Komplettsets" },
      { href: "/konfigurator", label: "Konfigurator" },
      { href: "/shop/kategorie/solarmodule", label: "Solarmodule" },
      { href: "/shop/kategorie/speicher", label: "Speicher" },
    ],
  },
  {
    title: "Service",
    links: [
      { href: "/beratung", label: "Beratung" },
      { href: "/montage", label: "Montagevermittlung" },
      { href: "/ratgeber", label: "Ratgeber" },
      { href: "/faq", label: "Häufige Fragen" },
      { href: "/kontakt", label: "Kontakt" },
    ],
  },
  {
    title: "Informationen",
    links: [
      { href: "/ueber-solarkon24", label: "Über Solarkon24" },
      { href: "/versand", label: "Versand & Lieferung" },
      { href: "/zahlungsarten", label: "Zahlungsarten" },
      { href: "/konto", label: "Kundenkonto" },
    ],
  },
  {
    title: "Rechtliches",
    links: [
      { href: "/impressum", label: "Impressum" },
      { href: "/datenschutz", label: "Datenschutz" },
      { href: "/agb", label: "AGB" },
      { href: "/widerruf", label: "Widerrufsbelehrung" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-heading text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo inverted />
            <p className="mt-3 max-w-xs text-sm text-white/70">
              Balkonkraftwerke und Photovoltaik-Komplettsets – verständlich
              zusammengestellt, deutschlandweit versendet.
            </p>
            <p className="mt-4 text-sm text-white/70">
              Montagevermittlung in {shopConfig.installation.regionLabel}.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="mb-3 text-sm font-semibold text-white">
                {col.title}
              </h2>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/70 hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {shopConfig.company.legalName} ·{" "}
            {shopConfig.company.address}
          </p>
          <p className="mt-2">
            Entwicklungsstand: Diese Website enthält gekennzeichnete Demo-Daten
            und Platzhalter-Rechtstexte, die vor dem Livegang ersetzt werden
            müssen.
          </p>
        </div>
      </div>
    </footer>
  );
}
