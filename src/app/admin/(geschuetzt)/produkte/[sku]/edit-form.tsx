"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Input, Label, Select } from "@/components/ui/form";
import {
  updateProductAction,
  type AdminActionState,
} from "@/app/admin/(geschuetzt)/produkte/actions";

export interface ProductFormValues {
  sku: string;
  priceCents: number;
  compareAtPriceCents: number | null;
  stock: number;
  dispatchLabel: string;
  deliveryStatus: string;
  shippingClass: string;
  active: boolean;
  dataProvisional: boolean;
}

export function ProductEditForm({ values }: { values: ProductFormValues }) {
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    updateProductAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="sku" value={values.sku} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="priceCents">Preis in Cent</Label>
          <Input
            id="priceCents"
            name="priceCents"
            type="number"
            min={0}
            required
            defaultValue={values.priceCents}
          />
          <FieldHint>29900 entspricht 299,00 €.</FieldHint>
        </div>
        <div>
          <Label htmlFor="compareAtPriceCents">Vergleichspreis in Cent</Label>
          <Input
            id="compareAtPriceCents"
            name="compareAtPriceCents"
            type="number"
            min={0}
            defaultValue={values.compareAtPriceCents ?? ""}
          />
          <FieldHint>Leer lassen, wenn kein Streichpreis gezeigt werden soll.</FieldHint>
        </div>
        <div>
          <Label htmlFor="stock">Bestand</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min={0}
            required
            defaultValue={values.stock}
          />
        </div>
        <div>
          <Label htmlFor="deliveryStatus">Lieferstatus</Label>
          <Select id="deliveryStatus" name="deliveryStatus" defaultValue={values.deliveryStatus}>
            <option value="auf_lager">Auf Lager</option>
            <option value="wenige_verfuegbar">Nur noch wenige verfügbar</option>
            <option value="lieferbar">Lieferbar</option>
            <option value="nicht_verfuegbar">Aktuell nicht verfügbar</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="dispatchLabel">Versandzeit (Anzeigetext)</Label>
          <Input
            id="dispatchLabel"
            name="dispatchLabel"
            required
            defaultValue={values.dispatchLabel}
          />
          <FieldHint>
            Erscheint direkt am Produkt, z. B. „Versandfertig in 1–3 Werktagen“.
          </FieldHint>
        </div>
        <div>
          <Label htmlFor="shippingClass">Versandklasse</Label>
          <Select id="shippingClass" name="shippingClass" defaultValue={values.shippingClass}>
            <option value="paket">Paket</option>
            <option value="paket_gross">Großpaket</option>
            <option value="sperrgut">Sperrgut</option>
            <option value="spedition">Spedition</option>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-start gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="active"
            defaultChecked={values.active}
            className="mt-1"
          />
          <span>Im Shop sichtbar</span>
        </label>
        <label className="flex items-start gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="dataProvisional"
            defaultChecked={values.dataProvisional}
            className="mt-1"
          />
          <span>
            Angaben noch vorläufig (zeigt den Hinweis auf der Produktseite)
          </span>
        </label>
      </div>

      <FieldError message={state.error} />
      {state.info && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-success-soft px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 size={18} aria-hidden /> {state.info}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Wird gespeichert …" : "Änderungen speichern"}
      </Button>
    </form>
  );
}
