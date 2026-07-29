import { expect, test } from "@playwright/test";

test.describe("Montage", () => {
  test("PLZ-Schnellcheck meldet Verfügbarkeit für 28195", async ({ page }) => {
    await page.goto("/montage");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Sie wünschen eine professionelle Montage?",
      }),
    ).toBeVisible();

    await page.getByLabel("Postleitzahl", { exact: true }).fill("28195");
    await page.getByRole("button", { name: "Prüfen", exact: true }).click();

    await expect(page.getByRole("status")).toContainText(
      "voraussichtlich einen ausgewählten Montagepartner vermitteln",
    );
  });

  test("Montageformular absenden führt zur Bestätigung mit Anfragenummer", async ({
    page,
  }) => {
    await page.goto("/montage");

    // Kontaktdaten
    await page.getByLabel("Vorname *", { exact: true }).fill("Erika");
    await page.getByLabel("Nachname *", { exact: true }).fill("Mustermann");
    await page
      .getByLabel("E-Mail-Adresse *", { exact: true })
      .fill("erika.mustermann@example.com");
    await page
      .getByLabel("Telefonnummer *", { exact: true })
      .fill("0421 1234567");

    // Installationsort
    await page
      .getByLabel("Straße und Hausnummer *", { exact: true })
      .fill("Beispielstraße 12");
    await page.getByLabel("Postleitzahl *", { exact: true }).fill("28195");
    await page.getByLabel("Ort *", { exact: true }).fill("Bremen");
    await page
      .getByLabel("Objektart *", { exact: true })
      .selectOption({ label: "Einfamilienhaus" });
    await page
      .getByLabel("Eigentumsverhältnis *", { exact: true })
      .selectOption({ label: "Eigentum" });

    // Projekt
    await page
      .getByLabel("Montageort *", { exact: true })
      .selectOption({ label: "Balkon" });
    await page
      .getByLabel("Gewünschtes System *", { exact: true })
      .fill("Balkonkraftwerk-Set 800");
    await page
      .getByLabel("Ungefähre Montagehöhe *", { exact: true })
      .selectOption({ label: "1.–2. Obergeschoss" });
    await page
      .getByLabel("Stromanschluss am Montageort vorhanden? *", { exact: true })
      .selectOption({ label: "Ja" });
    await page
      .getByLabel("Bevorzugte Kontaktart *", { exact: true })
      .selectOption({ label: "E-Mail" });

    // Pflicht-Einwilligung zur Kontaktaufnahme
    await page
      .getByRole("checkbox", { name: /Bearbeitung meiner Montageanfrage/ })
      .check();

    await page.getByRole("button", { name: "Montageanfrage senden" }).click();

    await expect(
      page.getByRole("heading", {
        name: "Vielen Dank für Ihre Montageanfrage!",
      }),
    ).toBeVisible();
    await expect(page.getByText("Ihre Anfragenummer:")).toBeVisible();
    await expect(page.getByText(/[0-9a-f]{8}-[0-9a-f]{4}-/)).toBeVisible();
    // Status message from the automatic PLZ check for the Bremen area.
    await expect(
      page.getByText(
        /voraussichtlich einen ausgewählten Montagepartner vermitteln/,
      ),
    ).toBeVisible();
  });
});
