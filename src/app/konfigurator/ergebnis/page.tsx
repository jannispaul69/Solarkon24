import type { Metadata } from "next";
import Link from "next/link";
import { AddToCart } from "@/components/product/add-to-cart";
import { Price } from "@/components/product/price";
import { ProductCard } from "@/components/product/product-card";
import { ShippingInfo } from "@/components/product/shipping-info";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { getBundles, getProductById } from "@/lib/catalog";
import {
  evaluateConfigurator,
  getRatingLabel,
  type ScoredBundle,
  type SuitabilityRating,
} from "@/lib/configurator/engine";
import { parseAnswersFromSearchParams } from "@/lib/configurator/schema";
import { loadServiceAreas } from "@/lib/installation/service-areas-db";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/catalog";
import { EmailResultForm } from "./email-result-form";

export const metadata: Metadata = {
  title: "Ihr Konfigurationsergebnis",
  description: "Ihre persönliche Set-Empfehlung aus dem Solarkon24-Konfigurator.",
  robots: { index: false },
};

const ratingVariant: Record<SuitabilityRating, "success" | "info" | "warning"> = {
  sehr_gut_geeignet: "success",
  geeignet: "info",
  nach_pruefung_geeignet: "warning",
};

export default async function ErgebnisPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const answers = parseAnswersFromSearchParams(sp);

  if (!answers) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-3xl font-semibold">Ergebnis nicht verfügbar</h1>
        <p className="mt-4 text-muted">
          Die Angaben aus dem Konfigurator konnten nicht gelesen werden. Bitte
          starten Sie den Konfigurator neu.
        </p>
        <ButtonLink href="/konfigurator" className="mt-8">
          Konfigurator starten
        </ButtonLink>
      </div>
    );
  }

  const result = evaluateConfigurator(
    answers,
    await getBundles(),
    await loadServiceAreas(),
  );
  const storageProducts = (
    await Promise.all(
      result.storageRecommendation.productIds.map((id) => getProductById(id)),
    )
  ).filter((p): p is NonNullable<typeof p> => p !== undefined);
  const bundleComponents = result.recommendation
    ? (
        await Promise.all(
          (result.recommendation.product.bundle?.items ?? []).map(async (item) => ({
            item,
            component: await getProductById(item.productId),
          })),
        )
      ).filter(
        (x): x is { item: (typeof x)["item"]; component: NonNullable<(typeof x)["component"]> } =>
          x.component !== undefined,
      )
    : [];
  const { recommendation, alternatives, plzCheck, storageRecommendation } = result;

  const summaryLines = [
    recommendation
      ? `Empfehlung: ${recommendation.product.name} (${getRatingLabel(recommendation.rating)}) – ${formatPrice(recommendation.product.priceCents)}`
      : "Keine eindeutige Set-Empfehlung – wir beraten Sie gerne persönlich.",
    ...(alternatives.length > 0
      ? [`Alternativen: ${alternatives.map((a) => a.product.name).join(", ")}`]
      : []),
    `Ergebnis-Link: /konfigurator/ergebnis?${new URLSearchParams(answers as Record<string, string>).toString()}`,
  ];
  const summary = summaryLines.join("\n");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm text-muted">
        <Link href="/konfigurator" className="text-primary hover:underline">
          ← Konfigurator neu starten
        </Link>
      </p>
      <h1 className="mt-3 text-3xl font-semibold">Ihr Konfigurationsergebnis</h1>

      {recommendation ? (
        <RecommendationCard scored={recommendation} bundleItems={bundleComponents} />
      ) : (
        <Card className="mt-8">
          <CardBody>
            <h2 className="text-xl font-semibold">
              Wir möchten Ihre Situation genauer verstehen.
            </h2>
            <p className="mt-3 text-muted">
              Auf Basis Ihrer Angaben können wir kein Set eindeutig empfehlen –
              zum Beispiel wegen der Flächen-, Budget- oder
              Verschattungssituation. Lassen Sie sich unverbindlich beraten,
              wir finden gemeinsam eine Lösung.
            </p>
            <ButtonLink href="/beratung?quelle=konfigurator" className="mt-5">
              Beratung anfragen
            </ButtonLink>
          </CardBody>
        </Card>
      )}

      {/* Open points */}
      {recommendation && recommendation.openPoints.length > 0 && (
        <Card className="mt-6">
          <CardBody>
            <h2 className="font-semibold text-heading">
              Bitte vor der Bestellung prüfen
            </h2>
            <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-ink">
              {recommendation.openPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {/* Storage recommendation */}
      {storageRecommendation.recommended && (
        <Card className="mt-6">
          <CardBody>
            <h2 className="font-semibold text-heading">Speicher-Empfehlung</h2>
            <p className="mt-2 text-sm text-muted">{storageRecommendation.note}</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {storageProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* PLZ / installation availability */}
      {plzCheck && (
        <Card className="mt-6">
          <CardBody>
            <h2 className="font-semibold text-heading">
              {plzCheck.status === "verfuegbar"
                ? "Montagepartner verfügbar"
                : plzCheck.status === "pruefung_erforderlich"
                  ? "Montage: individuelle Prüfung"
                  : "Montagevermittlung derzeit nicht direkt verfügbar"}
            </h2>
            <p className="mt-2 text-sm text-muted">{plzCheck.message}</p>
            <ButtonLink
              href={`/montage?plz=${answers.plz ?? ""}`}
              variant="outline"
              className="mt-4"
            >
              Montage anfragen
            </ButtonLink>
          </CardBody>
        </Card>
      )}

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Mögliche Alternativen</h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {alternatives.map((alt) => (
              <Card key={alt.product.id}>
                <CardBody>
                  <Badge variant={ratingVariant[alt.rating]}>
                    {getRatingLabel(alt.rating)}
                  </Badge>
                  <h3 className="mt-3 font-semibold text-heading">
                    <Link
                      href={`/shop/produkt/${alt.product.slug}`}
                      className="hover:text-primary"
                    >
                      {alt.product.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-sm text-muted">
                    {alt.product.shortDescription}
                  </p>
                  <div className="mt-3">
                    <Price cents={alt.product.priceCents} size="sm" />
                  </div>
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted">
                    {alt.reasons.slice(0, 2).map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Consultation + email result */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody>
            <h2 className="text-lg font-semibold">Noch Fragen offen?</h2>
            <p className="mt-2 text-sm text-muted">
              {result.consultationSuggested
                ? result.consultationReasons.join(" ")
                : "Wir prüfen Ihre Situation gerne persönlich – unverbindlich und verständlich."}
            </p>
            <ButtonLink
              href="/beratung?quelle=konfigurator"
              variant="outline"
              className="mt-4"
            >
              Beratung anfordern
            </ButtonLink>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h2 className="text-lg font-semibold">Ergebnis per E-Mail erhalten</h2>
            <p className="mb-4 mt-2 text-sm text-muted">
              Wir senden Ihnen Ihre Empfehlung mit Link zu – so können Sie in
              Ruhe entscheiden.
            </p>
            <EmailResultForm summary={summary} />
          </CardBody>
        </Card>
      </section>
    </div>
  );
}

function RecommendationCard({
  scored,
  bundleItems,
}: {
  scored: ScoredBundle;
  bundleItems: { item: { productId: string; quantity: number }; component: Product }[];
}) {
  const { product } = scored;

  return (
    <Card className="mt-8 border-primary/40">
      <CardBody>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={ratingVariant[scored.rating]}>
            {getRatingLabel(scored.rating)}
          </Badge>
          <Badge variant="info">Unsere Empfehlung</Badge>
          {product.isDemo && <Badge variant="demo">Demo-Artikel</Badge>}
        </div>

        <div className="mt-4 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="text-2xl font-semibold">
              <Link
                href={`/shop/produkt/${product.slug}`}
                className="hover:text-primary"
              >
                {product.name}
              </Link>
            </h2>
            <p className="mt-2 text-muted">{product.shortDescription}</p>

            <h3 className="mt-6 font-semibold text-heading">
              Warum dieses Set zu Ihnen passt
            </h3>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-ink">
              {scored.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>

            {bundleItems.length > 0 && (
              <>
                <h3 className="mt-6 font-semibold text-heading">Enthaltene Komponenten</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-ink">
                  {bundleItems.map(({ item, component }) => (
                    <li key={component.id} className="flex justify-between gap-4">
                      <span>
                        {item.quantity}× {component.name}
                      </span>
                      <span className="text-muted">
                        {formatPrice(component.priceCents * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div>
            <Price
              cents={product.priceCents}
              compareAtCents={product.compareAtPriceCents}
              size="lg"
              showVatHint
            />
            <div className="mt-4 rounded-card border border-line bg-page p-4">
              <ShippingInfo shipping={product.shipping} />
            </div>
            <div className="mt-4">
              <AddToCart
                productId={product.id}
                available={
                  product.shipping.deliveryStatus !== "nicht_verfuegbar" &&
                  product.stock > 0
                }
                variants={product.variants}
              />
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
