import { Clock, Truck } from "lucide-react";
import { getShippingClassConfig } from "@/lib/shipping";
import type { ProductShipping } from "@/types/catalog";
import { cn } from "@/lib/utils";

const statusStyles: Record<ProductShipping["deliveryStatus"], string> = {
  auf_lager: "text-success",
  wenige_verfuegbar: "text-warning",
  lieferbar: "text-success",
  nicht_verfuegbar: "text-error",
};

const statusLabels: Record<ProductShipping["deliveryStatus"], string> = {
  auf_lager: "Auf Lager",
  wenige_verfuegbar: "Nur noch wenige verfügbar",
  lieferbar: "Lieferbar",
  nicht_verfuegbar: "Aktuell nicht verfügbar",
};

/** Product-specific shipping info, shown near the buy area (spec §12). */
export function ShippingInfo({
  shipping,
  compact = false,
}: {
  shipping: ProductShipping;
  compact?: boolean;
}) {
  const cls = getShippingClassConfig(shipping.shippingClass);

  if (compact) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Clock size={14} aria-hidden className="shrink-0" />
        {shipping.dispatchLabel}
      </p>
    );
  }

  return (
    <div className="space-y-1.5 text-sm">
      <p
        className={cn(
          "flex items-center gap-2 font-medium",
          statusStyles[shipping.deliveryStatus],
        )}
      >
        <span
          aria-hidden
          className="inline-block h-2 w-2 rounded-full bg-current"
        />
        {statusLabels[shipping.deliveryStatus]}
      </p>
      <p className="flex items-center gap-2 text-ink">
        <Clock size={16} aria-hidden className="shrink-0 text-muted" />
        {shipping.dispatchLabel}
      </p>
      {shipping.deliveryWindowLabel && (
        <p className="flex items-center gap-2 text-muted">
          <Truck size={16} aria-hidden className="shrink-0" />
          {shipping.deliveryWindowLabel}
        </p>
      )}
      {shipping.shippingClass === "spedition" && (
        <p className="rounded-lg bg-tint-soft px-3 py-2 text-heading">
          {cls.label} – Terminvereinbarung nach Bestelleingang
        </p>
      )}
      {shipping.deliveryNotes && (
        <p className="text-xs text-muted">{shipping.deliveryNotes}</p>
      )}
    </div>
  );
}
