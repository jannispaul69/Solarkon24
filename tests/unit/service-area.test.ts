import { describe, expect, it } from "vitest";
import {
  checkInstallationPlz,
  isValidPlz,
} from "@/lib/installation/service-area";

describe("isValidPlz", () => {
  it("accepts a five-digit PLZ", () => {
    expect(isValidPlz("28195")).toBe(true);
  });

  it("accepts a PLZ with surrounding whitespace", () => {
    expect(isValidPlz(" 28195 ")).toBe(true);
  });

  it("rejects letters", () => {
    expect(isValidPlz("abc")).toBe(false);
  });

  it("rejects too few digits", () => {
    expect(isValidPlz("123")).toBe(false);
  });

  it("rejects too many digits", () => {
    expect(isValidPlz("123456")).toBe(false);
  });
});

describe("checkInstallationPlz", () => {
  it("marks Bremen 28195 as verfuegbar", () => {
    const result = checkInstallationPlz("28195");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("28");
  });

  it("marks Delmenhorst 27749 as verfuegbar", () => {
    const result = checkInstallationPlz("27749");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("277");
  });

  it("lets the longer prefix 2735 win over 273 for Rotenburg 27356", () => {
    const result = checkInstallationPlz("27356");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("2735");
  });

  it("marks 27308 (prefix 273) as pruefung_erforderlich", () => {
    const result = checkInstallationPlz("27308");
    expect(result.status).toBe("pruefung_erforderlich");
    expect(result.area?.plzPrefix).toBe("273");
  });

  it("marks Hamburg 20095 as verfuegbar", () => {
    const result = checkInstallationPlz("20095");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("20");
  });

  it("marks Hamburg 22111 as verfuegbar", () => {
    const result = checkInstallationPlz("22111");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("22");
  });

  it("marks Buchholz 21244 as verfuegbar", () => {
    const result = checkInstallationPlz("21244");
    expect(result.status).toBe("verfuegbar");
    expect(result.area?.plzPrefix).toBe("212");
  });

  it("marks 21465 (prefix 214) as pruefung_erforderlich", () => {
    const result = checkInstallationPlz("21465");
    expect(result.status).toBe("pruefung_erforderlich");
    expect(result.area?.plzPrefix).toBe("214");
  });

  it("marks München 80331 as nicht_verfuegbar without an area", () => {
    const result = checkInstallationPlz("80331");
    expect(result.status).toBe("nicht_verfuegbar");
    expect(result.area).toBeNull();
  });

  it("rejects an invalid PLZ with letters and returns an error message", () => {
    const result = checkInstallationPlz("abc");
    expect(result.status).toBe("nicht_verfuegbar");
    expect(result.area).toBeNull();
    expect(result.message).toContain("gültige fünfstellige Postleitzahl");
  });

  it("rejects a too-short PLZ", () => {
    const result = checkInstallationPlz("123");
    expect(result.status).toBe("nicht_verfuegbar");
    expect(result.message).toContain("Postleitzahl");
  });
});
