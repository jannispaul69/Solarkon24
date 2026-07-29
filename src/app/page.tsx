import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  Building2,
  CreditCard,
  Home as HomeIcon,
  MessageCircle,
  Package,
  Truck,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import { stockImages, unsplashUrl } from "@/lib/images";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { getBestsellers, getBundles } from "@/lib/catalog";
import { ratgeberArticles } from "@/data/ratgeber";
import { shopConfig } from "@/config/shop";

// Katalogseiten werden regelmäßig neu erzeugt, damit Änderungen aus dem
// Adminbereich zeitnah sichtbar werden.
export const revalidate = 60;

export const metadata: Metadata = {
  title: `${shopConfig.name} – Balkonkraftwerke und Solar-Komplettsets`,
  description:
    "Balkonkraftwerk online kaufen oder konfigurieren: Solarkon24 bietet Komplettsets für Balkon, Dach und Garage – mit Beratung und Montagevermittlung zwischen Bremen und Hamburg.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <TargetGroups />
      <Advantages />
      <FeaturedProducts />
      <HowItWorks />
      <InstallationBanner />
      <RatgeberTeaser />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            Ihr passendes Solarsystem – einfach gefunden.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Entdecken Sie Balkonkraftwerke und Photovoltaik-Komplettsets, die
            zu Ihrer Wohnsituation passen. Auf Wunsch unterstützen wir Sie von
            der Auswahl bis zur Vermittlung eines ausgewählten Montagepartners.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/konfigurator" size="lg">
              Passendes Set konfigurieren
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline" size="lg">
              Produkte entdecken
            </ButtonLink>
          </div>
        </div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-tint-soft lg:justify-self-end">
          <Image
            src={unsplashUrl(stockImages.heroBalkon, 1200)}
            alt="Balkon mit montiertem Solarmodul"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

const trustItems = [
  { icon: Truck, label: "Deutschlandweiter Versand" },
  { icon: CreditCard, label: "Sichere Zahlung über Stripe" },
  { icon: MessageCircle, label: "Persönliche Beratung" },
  { icon: Wrench, label: "Optionale Montagevermittlung" },
  { icon: Package, label: "Verständliche Komplettsets" },
];

function TrustBar() {
  return (
    <section aria-label="Vertrauen" className="border-y border-line bg-tint-soft">
      <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-5 sm:px-6 lg:px-8">
        {trustItems.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-sm text-heading">
            <Icon size={18} aria-hidden className="text-primary" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TargetGroups() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-semibold sm:text-3xl">
        Wo möchten Sie Solarstrom erzeugen?
      </h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Link href="/konfigurator?einstieg=balkon" className="group">
          <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
            <CardBody>
              <Building2 size={32} aria-hidden className="text-primary" />
              <h3 className="mt-4 text-xl font-semibold">
                Ich habe einen Balkon
              </h3>
              <p className="mt-2 text-muted">
                Finden Sie ein Balkonkraftwerk, das zu Ihrem Balkon, Geländer
                und Stromverbrauch passt.
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 font-medium text-primary">
                Passendes Set finden{" "}
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </p>
            </CardBody>
          </Card>
        </Link>
        <Link href="/konfigurator?einstieg=haus" className="group">
          <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
            <CardBody>
              <HomeIcon size={32} aria-hidden className="text-primary" />
              <h3 className="mt-4 text-xl font-semibold">Ich habe ein Haus</h3>
              <p className="mt-2 text-muted">
                Entdecken Sie erweiterbare Solarlösungen für Dach, Garage,
                Terrasse oder Garten.
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 font-medium text-primary">
                Passendes Set finden{" "}
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </p>
            </CardBody>
          </Card>
        </Link>
      </div>
    </section>
  );
}

const advantages = [
  "Komponenten aus einer Hand",
  "Verständliche Produktauswahl",
  "Persönliche Beratung",
  "Deutschlandweiter Versand",
  "Produktspezifische Lieferzeiten",
  "Optionale Montagevermittlung",
  "Erweiterbare Systeme",
  "Transparente Preise",
];

function Advantages() {
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Warum {shopConfig.name}?
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map((a) => (
            <li key={a} className="flex items-start gap-2.5 text-ink">
              <Blocks size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
              {a}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function FeaturedProducts() {
  const bundles = (await getBundles()).slice(0, 3);
  const bestsellers = (await getBestsellers())
    .filter((p) => !p.bundle)
    .slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Komplettsets und Bestseller
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        >
          Alle Produkte <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {bestsellers.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

const steps = [
  {
    title: "Wohn- und Montagesituation angeben",
    text: "Beantworten Sie im Konfigurator wenige Fragen zu Balkon, Dach oder Garten.",
  },
  {
    title: "Passendes Set finden",
    text: "Sie erhalten eine nachvollziehbare Empfehlung mit Alternativen und Zubehör.",
  },
  {
    title: "Direkt bestellen oder beraten lassen",
    text: "Bestellen Sie online oder klären Sie offene Fragen in einer persönlichen Beratung.",
  },
  {
    title: "Montagepartner vermitteln lassen",
    text: "Auf Wunsch stellen wir den Kontakt zu einem ausgewählten Montagepartner her.",
  },
];

function HowItWorks() {
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          So funktioniert {shopConfig.name}
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-base font-semibold text-primary"
              >
                {i + 1}
              </span>
              <h3 className="mt-3 font-semibold text-heading">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function InstallationBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-heading px-6 py-10 text-white sm:px-10">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-white sm:text-3xl">
            Montage gewünscht? Wir unterstützen Sie gerne.
          </h2>
          <p className="mt-4 text-white/80">
            Wenn Sie die Montage durch einen Fachbetrieb wünschen, stellen wir
            Ihnen einen ausgewählten Montagepartner aus unserem Netzwerk zur
            Verfügung. Auf Wunsch übernimmt {shopConfig.name} die Kommunikation
            und begleitet den gesamten Vermittlungsprozess für Sie – von der
            ersten Anfrage bis zur Terminabstimmung.
          </p>
          <p className="mt-3 text-sm text-white/60">
            Aktuelles Montagegebiet: {shopConfig.installation.regionLabel}. Die
            Durchführung der Montage erfolgt durch den jeweils vermittelten
            Montagepartner.
          </p>
          <ButtonLink href="/montage" size="lg" className="mt-6">
            Montage anfragen
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function RatgeberTeaser() {
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Gut zu wissen: unser Ratgeber
          </h2>
          <Link
            href="/ratgeber"
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            Alle Beiträge <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ratgeberArticles.slice(0, 3).map((article) => (
            <Link
              key={article.slug}
              href={`/ratgeber/${article.slug}`}
              className="group"
            >
              <Card className="h-full transition-all group-hover:border-primary group-hover:shadow-md">
                <CardBody>
                  <h3 className="font-semibold text-heading group-hover:text-primary">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{article.excerpt}</p>
                  <p className="mt-4 text-xs text-muted">
                    Lesezeit ca. {article.readingMinutes} Minuten
                  </p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Noch unsicher, welches System zu Ihnen passt?
        </h2>
        <p className="mt-4 text-muted">
          Lassen Sie sich unverbindlich beraten oder nutzen Sie den{" "}
          {shopConfig.name}-Konfigurator.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/beratung" variant="outline" size="lg">
            Beratung anfragen
          </ButtonLink>
          <ButtonLink href="/konfigurator" size="lg">
            Set konfigurieren
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
