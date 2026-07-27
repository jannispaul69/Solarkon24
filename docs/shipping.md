# Versand

Die Versandlogik ist vollständig konfigurationsgetrieben: Die Preisregeln
stehen in `src/config/shipping.ts`, die Berechnung in `src/lib/shipping.ts`
(`calculateShipping`). Alle Beträge sind **Euro-Cent und Demo-Werte** — sie
müssen vor dem Livegang geprüft und später über den Adminbereich gepflegt
werden (Zieltabellen `shipping_classes` / `shipping_rules`).

## Versandklassen (`shippingClasses`)

Jedes Produkt trägt in `product.shipping` eine `shippingClass` sowie u. a.
`packageCount` (Pakete pro Stück), `freeShipping`, `bulky`, `shippable` und
einen `dispatchLabel` (z. B. „Versandfertig in 1–3 Werktagen“).

| Klasse | Label | Erstes Paket | Jedes weitere Paket | Priorität | Besonderheit |
| --- | --- | --- | --- | --- | --- |
| `paket` | Paketversand | 4,95 € | 2,95 € | 1 | — |
| `paket_gross` | Paketversand (Großpaket) | 7,95 € | 4,95 € | 2 | — |
| `sperrgut` | Sperrgutversand | 29,95 € | 9,95 € | 3 | Zustellung kann länger dauern |
| `spedition` | Speditionsversand | 69,00 € | 0 € | 4 | **Pauschale pro Bestellung** (`flatPerOrder`), Terminvereinbarung durch die Spedition (`requiresAppointment`) |

Zusätzlich in `shippingSettings`:

- `freeShippingThresholdCents`: optionale Versandkostenfrei-Schwelle auf den
  Warenwert — aktuell `null` (deaktiviert), später über Admin/Shop-Einstellungen
  pflegbar.
- `shippingCountry`: `"Deutschland"` (nur Inlandsversand).

## Berechnungsregeln (`calculateShipping`)

Eingabe sind die Warenkorbzeilen (Produkt + Menge). Ablauf:

1. **Nicht versandfähige Artikel** (`shippable: false`) und Mengen ≤ 0 werden
   ignoriert. Gibt es keine versandfähigen Zeilen, kostet der Versand 0 €.
2. **`freeShipping`-Artikel** zählen weder Pakete noch Kosten — sie beeinflussen
   die Preisberechnung nicht. Bestehen alle Zeilen aus solchen Artikeln, ist die
   Bestellung versandkostenfrei (mit entsprechendem Hinweis).
3. **Spedition:** Enthält der Warenkorb mindestens einen Artikel der Klasse
   `spedition`, gewinnt diese Klasse (höchste Priorität) und es wird **einmalig
   die Pauschale von 69,00 € pro Bestellung** berechnet — unabhängig von der
   Paketanzahl aller übrigen Artikel. Zusätzlich wird der Hinweis ausgegeben,
   dass die Spedition nach Bestelleingang einen Liefertermin vereinbart.
4. **Sonst — höchste Klasse + Zusatzpakete:** Die Klasse mit der höchsten
   `priority` unter den kostenpflichtigen Zeilen bestimmt den Preis:
   `baseCents` für das erste Paket plus
   `(Gesamtpaketzahl − 1) × perAdditionalPackageCents` derselben Klasse.
   Die Gesamtpaketzahl ist die Summe aus `packageCount × Menge` über alle
   kostenpflichtigen Zeilen.
5. **Teillieferungs-Hinweis:** Haben die versandfähigen Artikel unterschiedliche
   `dispatchLabel`-Werte, wird der Hinweis ergänzt, dass die Bestellung in
   mehreren Lieferungen versendet werden kann (`mixedDispatchTimes`).
6. **Versandkostenfrei-Schwelle:** Ist `freeShippingThresholdCents` gesetzt und
   der Warenwert der versandfähigen Artikel erreicht die Schwelle, werden die
   Versandkosten auf 0 € gesetzt (`freeShippingApplied`). Aktuell deaktiviert.

Das Ergebnis (`ShippingResult`) enthält neben `costCents` auch
`effectiveClass`, `totalPackages`, `hasFreight`, `hasBulky`,
`mixedDispatchTimes`, `freeShippingApplied` und die anzeigefertigen `notes`
für Warenkorb und Kasse.

## Beispielrechnungen (mit den echten Demo-Werten)

Produktwerte aus `src/data/products.ts` (alle Demo-Daten):

| Produkt | Preis | Klasse | Pakete/Stück |
| --- | --- | --- | --- |
| `sm-410` NordSun 410 Solarmodul | 89,00 € | `sperrgut` | 1 |
| `wr-800` VoltBay Mikrowechselrichter 800 | 159,00 € | `paket` | 1 |
| `mg-steckdose` WattWiss Energiemessgerät | 24,95 € | `paket`, **freeShipping** | 1 |
| `set-balkon-800` Balkonkraftwerk-Set 800 | 599,00 € | `sperrgut` | 3 |
| `set-flachdach-1600` Flachdach-Set 1600 | 1.499,00 € | `spedition` | 1 |
| `kb-verlaengerung-5m` Anschlusskabel 5 m | 29,95 € | `paket` | 1 |

**Beispiel 1 — ein Set, mehrere Pakete:** 1× `set-balkon-800`
(3 Pakete, Sperrgut):
29,95 € + (3 − 1) × 9,95 € = **49,85 €**.

**Beispiel 2 — gemischte Klassen:** 2× `sm-410` + 1× `wr-800`
(3 Pakete gesamt; höchste Klasse: Sperrgut):
29,95 € + 2 × 9,95 € = **49,85 €**.
Da die Versandzeiten der Artikel abweichen können, erscheint ggf. zusätzlich
der Teillieferungs-Hinweis.

**Beispiel 3 — Spedition schlägt alles:** 1× `set-flachdach-1600` +
1× `kb-verlaengerung-5m`:
Speditionspauschale **69,00 €** für die gesamte Bestellung — das Zusatzpaket
des Kabels wird nicht separat berechnet. Hinweis auf Terminvereinbarung durch
die Spedition.

**Beispiel 4 — nur versandkostenfreie Artikel:** 1× `mg-steckdose`:
**0,00 €**, Hinweis „Alle Artikel Ihrer Bestellung werden versandkostenfrei
geliefert.“

**Beispiel 5 — freeShipping mischt nicht mit:** 1× `wr-800` +
1× `mg-steckdose`:
Nur der Wechselrichter zählt (1 Paket, Klasse Paket) = **4,95 €**.

## Konfigurierbarkeit

- Preise, Prioritäten, Beschreibungstexte und das Pauschal-Verhalten der
  Spedition stehen ausschließlich in `src/config/shipping.ts`; die Logik in
  `src/lib/shipping.ts` liest nur diese Konfiguration.
- Produktseitige Versanddaten (`shippingClass`, `packageCount`, `freeShipping`,
  `bulky`, `shippable`, Versand-/Lieferzeit-Labels, `deliveryNotes`) sind Teil
  der Produktdaten und wandern in Phase 2 in die Produkt-/Versandtabellen.
- Neue Versandklassen erfordern eine Erweiterung des Union-Typs
  `ShippingClassId` in `src/types/catalog.ts` und einen Eintrag in
  `shippingClasses`.
