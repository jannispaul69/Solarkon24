"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Label, Select } from "@/components/ui/form";
import { formatPrice } from "@/lib/format";

interface VariantOption {
  id: string;
  label: string;
  priceDeltaCents: number;
  stock: number;
}

export function AddToCart({
  productId,
  available,
  variants,
}: {
  productId: string;
  available: boolean;
  variants: VariantOption[] | null;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [variantId, setVariantId] = useState<string | null>(
    variants?.[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const selectedVariant = variants?.find((v) => v.id === variantId) ?? null;
  const variantAvailable = selectedVariant ? selectedVariant.stock > 0 : true;

  const handleAdd = () => {
    addItem(productId, variantId, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="space-y-4">
      {variants && variants.length > 0 && (
        <div>
          <Label htmlFor="variant">Variante</Label>
          <Select
            id="variant"
            value={variantId ?? ""}
            onChange={(e) => setVariantId(e.target.value)}
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id} disabled={v.stock <= 0}>
                {v.label}
                {v.priceDeltaCents > 0
                  ? ` (+ ${formatPrice(v.priceDeltaCents)})`
                  : ""}
                {v.stock <= 0 ? " – nicht verfügbar" : ""}
              </option>
            ))}
          </Select>
        </div>
      )}

      <div className="flex gap-3">
        <div className="w-24">
          <Label htmlFor="quantity">Menge</Label>
          <Select
            id="quantity"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-1 flex-col justify-end">
          <Button
            size="lg"
            className="w-full"
            disabled={!available || !variantAvailable}
            onClick={handleAdd}
          >
            {added ? (
              <>
                <Check size={18} aria-hidden /> Im Warenkorb
              </>
            ) : (
              <>
                <ShoppingCart size={18} aria-hidden /> In den Warenkorb
              </>
            )}
          </Button>
        </div>
      </div>

      {added && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg bg-success-soft px-3.5 py-2.5 text-sm text-success"
        >
          Der Artikel wurde in den Warenkorb gelegt.
          <button
            type="button"
            onClick={() => router.push("/warenkorb")}
            className="font-medium underline"
          >
            Zum Warenkorb
          </button>
        </div>
      )}

      {!available && (
        <p className="text-sm text-error">
          Dieser Artikel ist aktuell nicht verfügbar. Gerne informieren wir Sie
          über unsere <a className="underline" href="/beratung">Beratung</a>,
          sobald er wieder lieferbar ist.
        </p>
      )}
    </div>
  );
}
