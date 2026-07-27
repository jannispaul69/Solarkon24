# Konfigurator

Der Konfigurator führt durch einen Fragenkatalog und empfiehlt anhand einer
regelbasierten Bewertung passende Komplettsets. Er besteht aus drei Teilen:

- **Fragenkatalog & Parameter:** `src/config/configurator.ts`
- **Bewertungs-Engine (pur, unit-testbar):** `src/lib/configurator/engine.ts`
- **UI:** `src/app/konfigurator/wizard.tsx` (Client-Wizard) und
  `src/app/konfigurator/ergebnis/page.tsx` (Auswertung serverseitig über
  `evaluateConfigurator(answers, getBundles())`)

## Fragenkatalog (`configuratorQuestions`)

Zwölf Fragen, definiert als typisiertes Array. Typ `"single"` = Einfachauswahl,
Typ `"plz"` = Postleitzahl-Eingabe. `showIf` blendet Fragen abhängig von
früheren Antworten ein.

| ID | Frage | Optionen (Werte) | Bedingung |
| --- | --- | --- | --- |
| `placement` | Wo soll das System installiert werden? | `balkon`, `fassade`, `flachdach`, `schraegdach`, `garage`, `terrasse`, `garten` | — |
| `housing` | Wohnsituation | `mietwohnung`, `eigentumswohnung`, `einfamilienhaus`, `mehrfamilienhaus`, `anderes` | — |
| `area` | Verfügbare Fläche | `klein` (bis ca. 3 m²), `mittel` (3–6 m²), `gross` (6–12 m²), `sehr_gross` (> 12 m²) | — |
| `orientation` | Ausrichtung | `sued`, `suedost_suedwest`, `ost_west`, `nord`, `unbekannt` | — |
| `shading` | Verschattung | `nein`, `teilweise`, `stark`, `unbekannt` | — |
| `mounting` | Befestigung/Geländer | `gelaender_rund`, `gelaender_eckig`, `gelaender_gitter`, `betonbruestung`, `wand`, `unbekannt` | nur bei `placement` ∈ {`balkon`, `fassade`} |
| `consumption` | Jährlicher Stromverbrauch | `niedrig` (bis ca. 1.500 kWh), `mittel` (1.500–3.000), `hoch` (3.000–4.500), `sehr_hoch` (> 4.500), `unbekannt` | — |
| `usage_time` | Verbrauchszeitpunkt | `tagsueber`, `morgens_abends`, `gleichmaessig`, `unbekannt` | — |
| `storage` | Speicher gewünscht? | `ja`, `nein`, `unsicher` | — |
| `installation` | Montage durch Fachbetrieb? | `ja`, `nein`, `unsicher` | — |
| `plz` | PLZ des Installationsortes | fünfstellige Eingabe | nur bei `installation` ∈ {`ja`, `unsicher`} |
| `budget` | Budget | `bis_750`, `bis_1500`, `bis_3000`, `ueber_3000`, `offen` | — |

## Bewertungslogik (`evaluateConfigurator`)

Eingabe: `ConfiguratorAnswers` + alle aktiven Bundles (`getBundles()` aus dem
Katalog — Produkte mit `bundle`-Info). Ausgabe: `ConfiguratorResult` mit
Empfehlung, bis zu zwei Alternativen (Plätze 2–3 nach Score), transparenten
Ausschlüssen, Zubehör-, Speicher- und Beratungs-Hinweisen sowie PLZ-Ergebnis.

### Harte Ausschlüsse (mit Begründung im Ergebnis)

Ein Set fliegt raus, wenn:

1. der gewählte `placement` nicht in `bundle.suitablePlacements` enthalten ist,
2. `bundle.requiredAreaSqm` größer ist als die verfügbare Fläche
   (`scoringParams.areaSqm[answers.area]`),
3. ein Budget-Deckel gesetzt ist und `product.priceCents` mehr als das
   **1,1-Fache** des Deckels beträgt (Toleranzfaktor 1,1 ist derzeit direkt in
   der Engine hartcodiert).

### Score-Aufbau (Gewichte aus `scoringParams.weights`)

Startwert für jedes nicht ausgeschlossene Set: `placementFit` = **+40**. Danach:

| Kriterium | Bedingung | Wirkung |
| --- | --- | --- |
| Budget | Preis ≤ Budget-Deckel (oder kein Deckel) | `budgetFit` **+15**; sonst offener Punkt „liegt leicht über dem Budget“ |
| Verbrauch | System „groß“ (`modulePowerWpTotal` ≥ 1500 Wp) bei Verbrauch `hoch`/`sehr_hoch`, oder „klein“ bei `niedrig`/`mittel` | `consumptionFit` **+15** |
| Speicher | Wunsch `ja` und Speicher enthalten, oder Wunsch `nein` und keiner enthalten | `storageFit` **+15**; bei `ja` ohne Speicher: offener Punkt |
| Ausrichtung Nord | `orientation` = `nord` | `orientationPenaltyNorth` **−15** und `needsReview` |
| Verschattung stark | `shading` = `stark` | `shadingPenaltyStrong` **−15** und `needsReview` |
| Verschattung teilweise | `shading` = `teilweise` | `shadingPenaltyPartial` **−5** |

Maximal erreichbar sind damit 85 Punkte. Zusätzlich erzeugen `usage_time` =
`morgens_abends` ohne enthaltenen Speicher, Mietwohnung/Mehrfamilienhaus
(Zustimmungen klären) und `mounting` = `unbekannt` jeweils offene Punkte, ohne
den Score zu verändern.

### Ratings

Schwellen aus `scoringParams.ratings` (`sehrGutMin: 60`, `geeignetMin: 35`),
angewendet auf den Score:

- `needsReview` gesetzt (Nord-Ausrichtung oder starke Verschattung) →
  **„Nach individueller Prüfung geeignet“** (unabhängig vom Score)
- Score ≥ 60 → **„Sehr gut geeignet“**
- Score ≥ 35 → **„Geeignet“**
- sonst → **„Nach individueller Prüfung geeignet“**

Die deutschen Labels liefert `getRatingLabel()` in der Engine.

### Zubehör-, Speicher- und Beratungslogik

- **Zubehör:** die ersten drei `recommendedAccessories` des empfohlenen Sets.
- **Speicher:** empfohlen, wenn `storage` ∈ {`ja`, `unsicher`} oder
  (`usage_time` = `morgens_abends` und `storage` ≠ `nein`) — und das empfohlene
  Set keinen Speicher enthält. Als Produktvorschlag ist derzeit `sp-2`
  hartcodiert (StoreEdge Speicher 2 kWh, Demo).
- **Beratung** wird vorgeschlagen, wenn keine Empfehlung möglich war, das Rating
  „Nach individueller Prüfung geeignet“ ist oder `orientation`/`shading`/
  `consumption` mit `unbekannt` beantwortet wurden.

## PLZ-Prüfung

- Der Wizard validiert das Format clientseitig (`/^\d{5}$/`).
- Die Engine ruft `checkInstallationPlz()` aus
  `src/lib/installation/service-area.ts` auf — nur wenn `installation` ≠ `nein`
  und eine PLZ angegeben wurde.
- Matching: **längster passender aktiver PLZ-Präfix gewinnt** über die
  Montagegebiete aus `src/data/service-areas.ts` (Demo-Daten für Bremen, Umland,
  Korridor bis Hamburg, Hamburg). Ergebnis-Status: `verfuegbar`,
  `pruefung_erforderlich` oder `nicht_verfuegbar`, jeweils mit bewusst
  unverbindlicher Kundenbotschaft (jede Anfrage wird individuell geprüft).

## Pflege der Schwellenwerte

Alle bewertungsrelevanten Parameter sind **bewusst zentral in `scoringParams`**
(`src/config/configurator.ts`) gesammelt: Budget-Deckel in Cent
(`budgetCeilingCents`), Flächenwerte (`areaSqm`), Score-Gewichte (`weights`)
und Rating-Schwellen (`ratings`). Es handelt sich um **Demo-Standardwerte** —
sie müssen **vor dem Livegang admin-editierbar** werden (Zieltabellen:
`configurator_questions`, `configurator_options`, `configurator_rules` bzw.
`shop_settings`, siehe `docs/database.md`). Zwei Ausnahmen sind aktuell noch in
der Engine hartcodiert und sollten bei der Umstellung mit in die Konfiguration
wandern: der Budget-Toleranzfaktor 1,1 und die Großsystem-Schwelle 1500 Wp.
