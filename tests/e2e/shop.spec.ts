import { expect, test, type Page } from "@playwright/test";

const productSlug = "nordsun-410-solarmodul";
const productName = "NordSun 410 Solarmodul (Demo)";

/** Adds the demo product to the cart via the product detail page. */
async function addProductToCart(page: Page) {
  await page.goto(`/shop/produkt/${productSlug}`);
  await page.getByRole("button", { name: "In den Warenkorb" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Der Artikel wurde in den Warenkorb gelegt.",
  );
}

test.describe("Startseite", () => {
  test("lädt mit Claim und zentralen Einstiegen", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Ihr passendes Solarsystem – einfach gefunden.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Passendes Set konfigurieren" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Produkte entdecken" }),
    ).toBeVisible();
  });
});

test.describe("Produktsuche", () => {
  test("findet NordSun über die Header-Suche und öffnet das Ergebnis", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Produktsuche öffnen" }).click();
    await page
      .getByRole("searchbox", { name: "Produkte durchsuchen" })
      .fill("NordSun");
    await page.getByRole("button", { name: "Suchen" }).click();

    await expect(page).toHaveURL(/\/shop\?q=NordSun/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /Suchergebnisse für „NordSun“/,
    );

    await page.getByRole("heading", { name: productName }).click();
    await expect(page).toHaveURL(new RegExp(`/shop/produkt/${productSlug}`));
    await expect(
      page.getByRole("heading", { level: 1, name: productName }),
    ).toBeVisible();
  });
});

test.describe("Produktdetailseite", () => {
  test("zeigt Preis, Versandzeit und Kauf-Button", async ({ page }) => {
    await page.goto(`/shop/produkt/${productSlug}`);

    await expect(
      page.getByRole("heading", { level: 1, name: productName }),
    ).toBeVisible();
    await expect(page.getByText(/89,00\s*€/).first()).toBeVisible();
    await expect(
      page.getByText("Versandfertig in 1–3 Werktagen").first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "In den Warenkorb" }),
    ).toBeEnabled();
  });
});

test.describe("Warenkorb", () => {
  test("zeigt Position und Zwischensumme, Menge erhöhen und Artikel entfernen", async ({
    page,
  }) => {
    await addProductToCart(page);
    await page.getByRole("button", { name: "Zum Warenkorb" }).click();

    await expect(page).toHaveURL(/\/warenkorb/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Warenkorb" }),
    ).toBeVisible();

    // Line item with the product is present.
    await expect(page.getByRole("link", { name: productName })).toBeVisible();

    // Summary shows the subtotal for one unit.
    const summary = page.locator("dl").filter({ hasText: "Zwischensumme" });
    await expect(summary).toContainText(/89,00\s*€/);

    // Increase the quantity to 2 — subtotal doubles.
    const quantityGroup = page.getByRole("group", {
      name: `Menge für ${productName}`,
    });
    await quantityGroup.getByRole("button", { name: "Menge erhöhen" }).click();
    await expect(quantityGroup).toContainText("2");
    await expect(summary).toContainText(/178,00\s*€/);

    // Remove the line item — cart becomes empty.
    await page.getByRole("button", { name: "Entfernen" }).click();
    await expect(
      page.getByRole("heading", { name: "Ihr Warenkorb ist leer." }),
    ).toBeVisible();
  });

  test("Zur Kasse führt im Demo-Modus zur Bestellbestätigung", async ({
    page,
  }) => {
    await addProductToCart(page);
    await page.goto("/warenkorb");

    await page.getByRole("button", { name: "Zur Kasse" }).click();

    // Without Stripe keys the checkout redirects to the demo success page.
    await page.waitForURL(/\/kasse\/erfolg/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Vielen Dank für Ihre Bestellung!",
      }),
    ).toBeVisible();
    await expect(page.getByText("Ihre Bestellnummer:")).toBeVisible();
  });
});
