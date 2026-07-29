import { expect, test } from "@playwright/test";

// Zugang aus der Entwicklungsumgebung; vor dem Livegang ändern.
const ADMIN_EMAIL =
  process.env.E2E_ADMIN_EMAIL ?? "admin@heatconcept-solutions.de";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "Solarkon24-Admin!";

async function anmelden(page: import("@playwright/test").Page) {
  await page.goto("/admin/anmelden");
  await page.getByLabel("E-Mail-Adresse").fill(ADMIN_EMAIL);
  await page.getByLabel("Passwort").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe("Adminbereich", () => {
  test("leitet /admin ohne Anmeldung auf die Login-Seite um", async ({ page }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/admin\/anmelden/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Adminbereich" }),
    ).toBeVisible();
  });

  test("Anmeldung zeigt Dashboard mit Rolle und öffnet die Montageanfragen", async ({
    page,
  }) => {
    await anmelden(page);

    await expect(
      page.getByRole("heading", { level: 1, name: "Dashboard" }),
    ).toBeVisible();
    // Die zugewiesene Rolle wird im Adminbereich ausgewiesen.
    await expect(page.getByText("Administrator", { exact: true })).toBeVisible();

    await page
      .getByRole("link", { name: "Montageanfragen", exact: true })
      .click();

    await expect(page).toHaveURL(/\/admin\/montageanfragen$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Montageanfragen" }),
    ).toBeVisible();
  });

  test("Produktpflege: Bearbeitungsformular ist erreichbar", async ({ page }) => {
    await anmelden(page);

    await page.getByRole("link", { name: "Produkte", exact: true }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Produkte" }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /EcoFlow PowerStream/ })
      .first()
      .click();

    await expect(page.getByLabel("Preis in Cent", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Versandzeit (Anzeigetext)")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Änderungen speichern" }),
    ).toBeVisible();
  });
});
