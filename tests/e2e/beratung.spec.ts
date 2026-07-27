import { expect, test } from "@playwright/test";

test.describe("Beratung", () => {
  test("Beratungsformular absenden führt zur Bestätigung", async ({ page }) => {
    await page.goto("/beratung");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Wir beraten Sie gerne – persönlich und unverbindlich.",
      }),
    ).toBeVisible();

    // Default request type is preselected.
    await expect(page.getByLabel("Worum geht es? *")).toHaveValue("beratung");

    await page.getByLabel("Name *", { exact: true }).fill("Max Mustermann");
    await page
      .getByLabel("E-Mail-Adresse *", { exact: true })
      .fill("max.mustermann@example.com");
    await page
      .getByLabel("Ihre Nachricht", { exact: true })
      .fill("Ich interessiere mich für ein Balkonkraftwerk mit Speicher.");

    await page
      .getByRole("checkbox", { name: /Bearbeitung meiner Anfrage/ })
      .check();

    await page.getByRole("button", { name: "Anfrage senden" }).click();

    await expect(
      page.getByRole("heading", { name: "Vielen Dank für Ihre Anfrage!" }),
    ).toBeVisible();
    await expect(
      page.getByText("Wir haben Ihnen eine Bestätigung per E-Mail gesendet"),
    ).toBeVisible();
  });
});
