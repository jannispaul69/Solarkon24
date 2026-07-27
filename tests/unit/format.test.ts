import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatPrice,
} from "@/lib/format";

/** Intl uses non-breaking spaces (U+00A0 / U+202F) — normalize for comparison. */
const normalize = (s: string) => s.replace(/[\u00A0\u202F]/g, " ");

describe("formatPrice", () => {
  it("formats 29900 cents as 299,00 €", () => {
    expect(normalize(formatPrice(29900))).toBe("299,00 €");
  });

  it("formats 124900 cents with thousands separator as 1.249,00 €", () => {
    expect(normalize(formatPrice(124900))).toBe("1.249,00 €");
  });

  it("formats 249995 cents as 2.499,95 €", () => {
    expect(normalize(formatPrice(249995))).toBe("2.499,95 €");
  });

  it("formats 0 cents as 0,00 €", () => {
    expect(normalize(formatPrice(0))).toBe("0,00 €");
  });

  it("always shows two fraction digits", () => {
    expect(normalize(formatPrice(8900))).toContain(",00");
  });
});

describe("formatNumber", () => {
  it("formats integers with German thousands separator", () => {
    expect(formatNumber(1234)).toBe("1.234");
  });

  it("rounds to zero fraction digits by default", () => {
    expect(formatNumber(1234.4)).toBe("1.234");
  });

  it("formats with requested fraction digits and decimal comma", () => {
    expect(formatNumber(1234.5, 1)).toBe("1.234,5");
  });

  it("pads fraction digits when needed", () => {
    expect(formatNumber(7, 2)).toBe("7,00");
  });
});

describe("formatDate", () => {
  it("formats a Date object as DD.MM.YYYY", () => {
    expect(formatDate(new Date(2026, 6, 27))).toBe("27.07.2026");
  });

  it("accepts an ISO string (local time) and formats it in German notation", () => {
    expect(formatDate("2026-07-27T12:00:00")).toBe("27.07.2026");
  });
});

describe("formatDateTime", () => {
  it("formats date and time in German notation", () => {
    expect(normalize(formatDateTime(new Date(2026, 6, 27, 14, 30)))).toBe(
      "27.07.2026, 14:30",
    );
  });

  it("pads single-digit day, month, hour and minute", () => {
    expect(normalize(formatDateTime(new Date(2026, 0, 5, 9, 5)))).toBe(
      "05.01.2026, 09:05",
    );
  });
});
