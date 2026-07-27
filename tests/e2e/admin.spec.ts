import { expect, test } from "@playwright/test";

// Matches the ADMIN_PASSWORD set for the Playwright web server
// (see playwright.config.ts).
const adminPassword = "solarkon-dev";

test.describe("Adminbereich", () => {
  test("leitet /admin ohne Anmeldung auf die Login-Seite um", async ({
    page,
  }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Admin-Anmeldung" }),
    ).toBeVisible();
  });

  test("Anmeldung zeigt Dashboard und öffnet die Montageanfragen-Liste", async ({
    page,
  }) => {
    await page.goto("/admin/login");

    await page.getByLabel("Passwort").fill(adminPassword);
    await page.getByRole("button", { name: "Anmelden" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Dashboard" }),
    ).toBeVisible();
    await expect(
      page.getByText("Offene Montageanfragen", { exact: true }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: "Montageanfragen", exact: true })
      .click();

    await expect(page).toHaveURL(/\/admin\/montageanfragen/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Montageanfragen" }),
    ).toBeVisible();
  });
});
