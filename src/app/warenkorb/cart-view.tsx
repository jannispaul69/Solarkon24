"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductPhoto } from "@/components/product/product-photo";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { formatPrice } from "@/lib/format";
import type { PricedCart } from "@/lib/cart/pricing";
import { priceCartAction, startCheckoutAction } from "./actions";

export function CartView() {
  const { items, hydrated, setQuantity, removeItem } = useCart();
  const [cart, setCart] = useState<PricedCart | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isPricing, startPricing] = useTransition();
  const [isCheckingOut, startCheckout] = useTransition();

  const refresh = useCallback(() => {
    startPricing(async () => {
      const priced = await priceCartAction(items, couponCode);
      setCart(priced);
    });
  }, [items, couponCode]);

  useEffect(() => {
    if (hydrated) refresh();
  }, [hydrated, refresh]);

  if (!hydrated || (items.length > 0 && !cart)) {
    return <p className="py-16 text-center text-muted">Warenkorb wird geladen …</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-card border border-line bg-white p-10 text-center">
        <h2 className="text-lg font-medium text-heading">Ihr Warenkorb ist leer.</h2>
        <p className="mt-2 text-muted">
          Entdecken Sie unsere Komplettsets oder finden Sie mit dem
          Konfigurator ein passendes System.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" variant="outline">
            Produkte entdecken
          </ButtonLink>
          <ButtonLink href="/konfigurator">Set konfigurieren</ButtonLink>
        </div>
      </div>
    );
  }

  if (!cart) return null;

  const handleCheckout = () => {
    setCheckoutError(null);
    startCheckout(async () => {
      const result = await startCheckoutAction(items, couponCode);
      if (result.url) {
        window.location.href = result.url;
      } else {
        setCheckoutError(result.error ?? "Unbekannter Fehler.");
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4">
        {cart.unavailableIds.length > 0 && (
          <p role="alert" className="rounded-lg bg-error-soft px-4 py-3 text-sm text-error">
            Einige Artikel sind nicht mehr verfügbar und wurden nicht
            berechnet. Bitte entfernen Sie sie aus dem Warenkorb.
          </p>
        )}

        {cart.lines.map((line) => {
          const s = line.product.shipping;
          return (
            <div
              key={`${line.product.id}:${line.variant?.id ?? ""}`}
              className="flex gap-4 rounded-card border border-line bg-white p-4"
            >
              <Link href={`/shop/produkt/${line.product.slug}`} className="shrink-0">
                <ProductPhoto
                  image={line.product.images[0]}
                  category={line.product.categorySlug}
                  fallbackAlt={line.product.name}
                  className="h-24 w-28 rounded-lg"
                  sizes="112px"
                  iconSize={28}
                />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/shop/produkt/${line.product.slug}`}
                      className="font-medium text-heading hover:text-primary"
                    >
                      {line.product.name}
                    </Link>
                    {line.variant && (
                      <p className="text-sm text-muted">{line.variant.label}</p>
                    )}
                    <p className="mt-1 text-xs text-muted">{s.dispatchLabel}</p>
                    {s.shippingClass === "spedition" && (
                      <Badge variant="info" className="mt-1.5">
                        Speditionsversand – Terminabsprache
                      </Badge>
                    )}
                  </div>
                  <p className="font-semibold text-heading">
                    {formatPrice(line.lineTotalCents)}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div
                    className="inline-flex items-center rounded-lg border border-line-strong"
                    role="group"
                    aria-label={`Menge für ${line.product.name}`}
                  >
                    <button
                      type="button"
                      aria-label="Menge verringern"
                      onClick={() =>
                        setQuantity(line.product.id, line.variant?.id ?? null, line.quantity - 1)
                      }
                      className="p-2 text-ink hover:text-primary"
                    >
                      <Minus size={16} aria-hidden />
                    </button>
                    <span className="min-w-8 text-center text-sm">{line.quantity}</span>
                    <button
                      type="button"
                      aria-label="Menge erhöhen"
                      onClick={() =>
                        setQuantity(line.product.id, line.variant?.id ?? null, line.quantity + 1)
                      }
                      className="p-2 text-ink hover:text-primary"
                    >
                      <Plus size={16} aria-hidden />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(line.product.id, line.variant?.id ?? null)}
                    className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-error"
                  >
                    <Trash2 size={15} aria-hidden /> Entfernen
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {cart.shipping.notes.map((note) => (
          <p key={note} className="rounded-lg bg-tint-soft px-4 py-3 text-sm text-heading">
            {note}
          </p>
        ))}
      </div>

      {/* Summary */}
      <div className="h-fit rounded-card border border-line bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Zusammenfassung</h2>

        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            setCouponCode(couponInput.trim() || null);
          }}
        >
          <Label htmlFor="coupon">Gutscheincode</Label>
          <div className="flex gap-2">
            <Input
              id="coupon"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="z. B. SOLARKON10 (Demo)"
            />
            <Button type="submit" variant="outline">
              Einlösen
            </Button>
          </div>
          {cart.coupon && (
            <p
              role="status"
              className={`mt-2 text-sm ${cart.coupon.valid ? "text-success" : "text-error"}`}
            >
              {cart.coupon.message}
            </p>
          )}
        </form>

        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Zwischensumme</dt>
            <dd>{formatPrice(cart.subtotalCents)}</dd>
          </div>
          {cart.discountCents > 0 && (
            <div className="flex justify-between text-success">
              <dt>Rabatt ({cart.coupon?.code})</dt>
              <dd>− {formatPrice(cart.discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted">Versandkosten</dt>
            <dd>
              {cart.shipping.costCents === 0
                ? "kostenlos"
                : formatPrice(cart.shipping.costCents)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-heading">
            <dt>Gesamtsumme</dt>
            <dd>{formatPrice(cart.totalCents)}</dd>
          </div>
          {cart.vatIncluded.map((vat) => (
            <div key={vat.rate} className="flex justify-between text-xs text-muted">
              <dt>inkl. {vat.rate} % MwSt.</dt>
              <dd>{formatPrice(vat.amountCents)}</dd>
            </div>
          ))}
        </dl>

        {checkoutError && (
          <p role="alert" className="mt-4 rounded-lg bg-error-soft px-3.5 py-2.5 text-sm text-error">
            {checkoutError}
          </p>
        )}

        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={handleCheckout}
          disabled={isCheckingOut || isPricing}
        >
          {isCheckingOut ? "Weiterleitung …" : "Zur Kasse"}
        </Button>
        <p className="mt-3 text-center text-xs text-muted">
          Sichere Zahlungsabwicklung über Stripe
        </p>
      </div>
    </div>
  );
}
