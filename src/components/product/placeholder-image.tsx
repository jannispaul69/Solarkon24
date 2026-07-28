import {
  Activity,
  BatteryCharging,
  Cable,
  Gauge,
  LayoutGrid,
  Package,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/types/catalog";
import { cn } from "@/lib/utils";

/**
 * Branded image fallback, used when a product has no photo: tinted surface with a
 * category icon and caption. Swapped for real product photos later —
 * the alt text is already maintained per image in the product data.
 */

const icons: Record<CategorySlug, LucideIcon> = {
  solarmodule: LayoutGrid,
  wechselrichter: Zap,
  speicher: BatteryCharging,
  halterungen: Wrench,
  "kabel-zubehoer": Cable,
  messgeraete: Gauge,
  energiemanagement: Activity,
  komplettsets: Package,
};

export function PlaceholderImage({
  category,
  alt,
  className,
  iconSize = 48,
}: {
  category: CategorySlug;
  alt: string;
  className?: string;
  iconSize?: number;
}) {
  const Icon = icons[category];
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-tint-soft to-tint text-primary",
        className,
      )}
    >
      <Icon size={iconSize} strokeWidth={1.5} aria-hidden />
      <span className="text-xs text-heading/60">Produktbild folgt</span>
    </div>
  );
}
