import { shopConfig } from "@/config/shop";

/**
 * Formats an amount given in Euro cents as a German price string,
 * e.g. 129900 → "1.299,00 €".
 */
export function formatPrice(cents: number): string {
  return new Intl.NumberFormat(shopConfig.locale, {
    style: "currency",
    currency: shopConfig.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/** Formats a plain number in German notation, e.g. 1234.5 → "1.234,5". */
export function formatNumber(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat(shopConfig.locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/** Formats a date in German notation, e.g. "27.07.2026". */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(shopConfig.locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** Formats a date with time, e.g. "27.07.2026, 14:30". */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(shopConfig.locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
