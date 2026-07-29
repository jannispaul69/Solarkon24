import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { getBundles } from "@/lib/catalog";

// Katalogseiten werden regelmäßig neu erzeugt, damit Änderungen aus dem
// Adminbereich zeitnah sichtbar werden.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Komplettsets – Balkonkraftwerk-Sets und Solaranlagen",
  description:
    "Vorkonfigurierte Balkonkraftwerk- und Photovoltaik-Komplettsets für Balkon, Dach, Garage und Terrasse. Balkonkraftwerk konfigurieren oder direkt online kaufen.",
  alternates: { canonical: "/komplettsets" },
};

export default async function KomplettsetsPage() {
  const bundles = await getBundles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Brotkrumen" className="text-sm text-muted">
        <Link href="/" className="hover:text-primary">
          Startseite
        </Link>{" "}
        / <span className="text-ink">Komplettsets</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Komplettsets</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Alle Komponenten aufeinander abgestimmt: Wählen Sie ein fertiges
            Set für Balkon, Dach, Garage oder Terrasse – oder lassen Sie sich
            vom Konfigurator ein passendes Set vorschlagen.
          </p>
        </div>
        <ButtonLink href="/konfigurator">Set konfigurieren</ButtonLink>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
