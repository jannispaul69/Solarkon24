/**
 * Domain types for the Solarkon24 catalog.
 *
 * These mirror the relational schema in supabase/migrations. For the MVP the
 * catalog is served from typed demo data (src/data) through src/lib/catalog.ts;
 * the accessor layer is the single place to swap in Supabase later.
 */

export type CategorySlug =
  | "solarmodule"
  | "wechselrichter"
  | "speicher"
  | "halterungen"
  | "kabel-zubehoer"
  | "messgeraete"
  | "energiemanagement"
  | "komplettsets";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export type ShippingClassId = "paket" | "paket_gross" | "sperrgut" | "spedition";

export type DeliveryStatus =
  | "auf_lager"
  | "wenige_verfuegbar"
  | "lieferbar"
  | "nicht_verfuegbar";

export interface ProductShipping {
  shippingClass: ShippingClassId;
  deliveryStatus: DeliveryStatus;
  /** Working days until dispatch, e.g. 1–3. Null = only on appointment (freight). */
  dispatchDaysMin: number | null;
  dispatchDaysMax: number | null;
  /** Human label shown in the shop, e.g. "Versandfertig in 1–3 Werktagen". */
  dispatchLabel: string;
  /** Optional total delivery window label, e.g. "Lieferzeit ca. 5–8 Werktage". */
  deliveryWindowLabel: string | null;
  /** Number of parcels this product ships in (per unit). */
  packageCount: number;
  bulky: boolean;
  freeShipping: boolean;
  pickupAvailable: boolean;
  /** false = item cannot be shipped at all (pickup/freight quote only). */
  shippable: boolean;
  deliveryNotes: string | null;
}

export interface ProductSpec {
  group: string;
  label: string;
  value: string;
}

export interface ProductImage {
  id: string;
  alt: string;
  /**
   * Unsplash-Foto-ID (Symbolbild für die Entwicklungsphase, siehe
   * src/lib/images.ts). Fehlt sie, rendert die UI den gebrandeten
   * Icon-Platzhalter.
   */
  unsplashId?: string;
}

export interface ProductDocument {
  label: string;
  href: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  priceDeltaCents: number;
  stock: number;
}

export type Placement =
  | "balkon"
  | "fassade"
  | "flachdach"
  | "schraegdach"
  | "garage"
  | "terrasse"
  | "garten";

export type SetType = "balkon" | "dach" | "garage" | "terrasse";

export interface BundleInfo {
  setType: SetType;
  items: { productId: string; quantity: number }[];
  suitablePlacements: Placement[];
  includesStorage: boolean;
  /** Demo values — clearly marked sample data, not verified performance claims. */
  modulePowerWpTotal: number;
  inverterOutputW: number;
  /** Approximate area needed in m² (demo value for configurator matching). */
  requiredAreaSqm: number;
  expandable: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  sku: string;
  categorySlug: CategorySlug;
  shortDescription: string;
  /** Paragraphs of the long description. */
  description: string[];
  advantages: string[];
  priceCents: number;
  compareAtPriceCents: number | null;
  vatRate: number;
  stock: number;
  shipping: ProductShipping;
  dimensions: string | null;
  weightKg: number | null;
  images: ProductImage[];
  specs: ProductSpec[];
  scopeOfDelivery: string[];
  documents: ProductDocument[];
  variants: ProductVariant[] | null;
  compatibleWith: string[];
  recommendedAccessories: string[];
  seoTitle: string;
  seoDescription: string;
  active: boolean;
  bestseller: boolean;
  isNew: boolean;
  /** Frei erfundener Beispielartikel (kein reales Produkt). */
  isDemo: boolean;
  /**
   * Reales Produkt, dessen Preis- und Datenblattangaben noch nicht mit
   * Hersteller und Einkauf abgeglichen sind. Wird auf der Produktseite
   * als Hinweis ausgewiesen und muss vor dem Livegang auf false stehen.
   */
  dataProvisional: boolean;
  bundle?: BundleInfo;
}
