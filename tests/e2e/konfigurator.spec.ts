import { expect, test, type Page } from "@playwright/test";

/** Asserts the current wizard question and selects one of its options. */
async function answerQuestion(
  page: Page,
  question: string,
  option: string | RegExp,
  exact = false,
) {
  await expect(
    page.getByRole("heading", { level: 2, name: question }),
  ).toBeVisible();
  await page.getByRole("radio", { name: option, exact }).click();
}

test.describe("Konfigurator", () => {
  test("Balkon-Pfad führt zur Empfehlung mit Montagepartner-Hinweis", async ({
    page,
  }) => {
    await page.goto("/konfigurator");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Ihr passendes Set – in wenigen Minuten",
      }),
    ).toBeVisible();
    await expect(page.getByText(/Frage 1 von \d+/)).toBeVisible();

    await answerQuestion(
      page,
      "Wo soll das System installiert werden?",
      "Balkon",
      true,
    );
    await answerQuestion(
      page,
      "Um welche Wohnsituation handelt es sich?",
      "Mietwohnung",
      true,
    );
    await answerQuestion(
      page,
      "Wie viel Fläche ist ungefähr verfügbar?",
      /Bis ca\. 3 m²/,
    );
    await answerQuestion(
      page,
      "Wie ist die Fläche ausgerichtet?",
      "Süden",
      true,
    );
    await answerQuestion(
      page,
      "Gibt es zeitweise Verschattung?",
      "Nein, weitgehend frei",
      true,
    );
    // Only shown for the balcony/facade path.
    await answerQuestion(
      page,
      "Welche Befestigung bzw. welches Geländer ist vorhanden?",
      "Eckiges Geländer",
      true,
    );
    await answerQuestion(
      page,
      "Wie hoch ist ungefähr Ihr jährlicher Stromverbrauch?",
      /1\.500–3\.000 kWh/,
    );
    await answerQuestion(
      page,
      "Wann verbrauchen Sie überwiegend Strom?",
      "Überwiegend tagsüber",
      true,
    );
    await answerQuestion(page, "Ist ein Speicher gewünscht?", "Nein", true);
    await answerQuestion(
      page,
      "Ist eine Montage durch einen Fachbetrieb gewünscht?",
      "Ja, Montage gewünscht",
      true,
    );

    // PLZ step (shown because installation is requested).
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Wie lautet die Postleitzahl des Installationsortes?",
      }),
    ).toBeVisible();
    await page.getByLabel("Postleitzahl").fill("28195");
    await page.getByRole("button", { name: "Weiter" }).click();

    // Last question — selecting an option navigates to the result page.
    await answerQuestion(
      page,
      "Wie hoch ist ungefähr Ihr Budget?",
      "Bis ca. 750 €",
      true,
    );

    await page.waitForURL(/\/konfigurator\/ergebnis/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Ihr Konfigurationsergebnis",
      }),
    ).toBeVisible();

    // Recommendation card with reasons and add-to-cart.
    await expect(page.getByText("Unsere Empfehlung")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Warum dieses Set zu Ihnen passt" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "In den Warenkorb" }),
    ).toBeVisible();

    // PLZ 28195 lies in the Bremen service area.
    await expect(
      page.getByRole("heading", { name: "Montagepartner verfügbar" }),
    ).toBeVisible();
  });
});
