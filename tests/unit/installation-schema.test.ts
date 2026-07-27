import { describe, expect, it } from "vitest";
import {
  installationRequestSchema,
  type InstallationRequestInput,
} from "@/lib/installation/schema";

const validInput: InstallationRequestInput = {
  firstName: "Anna",
  lastName: "Beispiel",
  email: "anna.beispiel@example.com",
  phone: "0421 1234567",
  street: "Musterstraße 12",
  plz: "28195",
  city: "Bremen",
  objectType: "einfamilienhaus",
  ownership: "eigentum",
  placement: "balkon",
  desiredSystem: "Balkonkraftwerk mit 800 W Wechselrichter",
  orderedProduct: "",
  orderNumber: "",
  existingComponents: "",
  railingType: "rund",
  mountingHeight: "og1_2",
  powerOutlet: "ja",
  preferredPeriod: "",
  contactPreference: "email",
  message: "",
  consentContact: true,
  consentReferral: false,
};

describe("installationRequestSchema", () => {
  it("accepts complete valid data", () => {
    const result = installationRequestSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("accepts data without the optional free-text fields", () => {
    const {
      orderedProduct: _op,
      orderNumber: _on,
      existingComponents: _ec,
      railingType: _rt,
      preferredPeriod: _pp,
      message: _m,
      ...required
    } = validInput;
    const result = installationRequestSchema.safeParse(required);
    expect(result.success).toBe(true);
  });

  it("rejects a missing consentContact", () => {
    const { consentContact: _cc, ...withoutConsent } = validInput;
    const result = installationRequestSchema.safeParse(withoutConsent);
    expect(result.success).toBe(false);
  });

  it("rejects consentContact set to false with the consent message", () => {
    const result = installationRequestSchema.safeParse({
      ...validInput,
      consentContact: false,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) =>
        i.path.includes("consentContact"),
      );
      expect(issue?.message).toContain("Einwilligung");
    }
  });

  it("rejects an invalid PLZ", () => {
    const result = installationRequestSchema.safeParse({
      ...validInput,
      plz: "281",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes("plz"));
      expect(issue?.message).toContain("Postleitzahl");
    }
  });

  it("rejects a PLZ containing letters", () => {
    const result = installationRequestSchema.safeParse({
      ...validInput,
      plz: "2819a",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid e-mail address", () => {
    const result = installationRequestSchema.safeParse({
      ...validInput,
      email: "keine-adresse",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes("email"));
      expect(issue?.message).toContain("E-Mail");
    }
  });

  it("rejects an unknown objectType", () => {
    const result = installationRequestSchema.safeParse({
      ...validInput,
      objectType: "schloss",
    });
    expect(result.success).toBe(false);
  });
});
