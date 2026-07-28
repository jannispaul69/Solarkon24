import type { ShippingClassId } from "@/types/catalog";

/**
 * Shipping configuration for Solarkon24.
 *
 * All amounts are Euro cents and DEMO values — they must be reviewed and
 * maintained via the admin area before go-live. The calculation logic in
 * src/lib/shipping.ts is driven entirely by this configuration.
 */

export interface ShippingClassConfig {
  id: ShippingClassId;
  label: string;
  /** Customer-facing description used in cart/checkout. */
  description: string;
  /** Cost of the first package in this class. */
  baseCents: number;
  /** Cost of each additional package in this class. */
  perAdditionalPackageCents: number;
  /** Freight is charged once per order, regardless of package count. */
  flatPerOrder: boolean;
  /** Higher priority wins when combining classes in one order. */
  priority: number;
  /** Freight shipping requires an appointment with the carrier. */
  requiresAppointment: boolean;
}

export const shippingClasses: Record<ShippingClassId, ShippingClassConfig> = {
  paket: {
    id: "paket",
    label: "Paketversand",
    description: "Versand als Paket mit einem Paketdienst.",
    baseCents: 495,
    perAdditionalPackageCents: 295,
    flatPerOrder: false,
    priority: 1,
    requiresAppointment: false,
  },
  paket_gross: {
    id: "paket_gross",
    label: "Paketversand (Großpaket)",
    description: "Versand als großes Paket mit einem Paketdienst.",
    baseCents: 795,
    perAdditionalPackageCents: 495,
    flatPerOrder: false,
    priority: 2,
    requiresAppointment: false,
  },
  sperrgut: {
    id: "sperrgut",
    label: "Sperrgutversand",
    description: "Versand als Sperrgut – die Zustellung kann länger dauern.",
    baseCents: 2995,
    perAdditionalPackageCents: 995,
    flatPerOrder: false,
    priority: 3,
    requiresAppointment: false,
  },
  spedition: {
    id: "spedition",
    label: "Speditionsversand",
    description:
      "Lieferung per Spedition. Die Spedition vereinbart nach Bestelleingang einen Liefertermin mit Ihnen.",
    baseCents: 6900,
    perAdditionalPackageCents: 0,
    flatPerOrder: true,
    priority: 4,
    requiresAppointment: true,
  },
};

export const shippingSettings = {
  /**
   * Optional order value (cents) above which shipping is free.
   * null = disabled. Editable via admin/shop settings later.
   */
  freeShippingThresholdCents: null as number | null,
  shippingCountry: "Deutschland",
};
