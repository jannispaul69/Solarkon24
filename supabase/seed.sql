-- ============================================================================
-- Solarkon – Seed-Daten (ausschließlich DEMO-DATEN, is_demo = true)
--
-- Diese Daten spiegeln die typisierten Demo-Daten aus src/data/ wider und
-- dienen der Entwicklung. Vor dem Livegang vollständig ersetzen.
-- ============================================================================

-- Rollen
insert into public.roles (name, description) values
  ('administrator', 'Vollzugriff auf alle Bereiche'),
  ('shop_manager', 'Produkte, Preise, Bestellungen'),
  ('kundenservice', 'Leads, Beratungen, Bestellauskunft'),
  ('montage_koordinator', 'Montageanfragen und Partner'),
  ('redakteur', 'Ratgeber und FAQ')
on conflict (name) do nothing;

-- Versandklassen (Beispielwerte der Entwicklungsphase)
insert into public.shipping_classes
  (id, label, description, base_cents, per_additional_package_cents, flat_per_order, priority, requires_appointment)
values
  ('paket', 'Paketversand', 'Versand als Paket mit einem Paketdienst.', 495, 295, false, 1, false),
  ('paket_gross', 'Paketversand (Großpaket)', 'Versand als großes Paket.', 795, 495, false, 2, false),
  ('sperrgut', 'Sperrgutversand', 'Versand als Sperrgut.', 2995, 995, false, 3, false),
  ('spedition', 'Speditionsversand', 'Lieferung per Spedition mit Terminabsprache.', 6900, 0, true, 4, true)
on conflict (id) do nothing;

-- Kategorien
insert into public.categories (slug, name, description, sort_order) values
  ('komplettsets', 'Komplettsets', 'Verständlich zusammengestellte Sets.', 1),
  ('solarmodule', 'Solarmodule', 'Module für Balkon, Fassade, Dach und Garten.', 2),
  ('wechselrichter', 'Wechselrichter', 'Mikro- und Hybridwechselrichter.', 3),
  ('speicher', 'Speicher', 'Batteriespeicher für Solarstrom.', 4),
  ('halterungen', 'Halterungen', 'Halterungssysteme für alle Montageorte.', 5),
  ('kabel-zubehoer', 'Kabel & Zubehör', 'Anschlusskabel und Zubehör.', 6),
  ('messgeraete', 'Messgeräte', 'Energiemessgeräte.', 7),
  ('energiemanagement', 'Energiemanagement', 'Smarte Steuerung und Auswertung.', 8)
on conflict (slug) do nothing;

-- Produkte (DEMO)
insert into public.products
  (slug, name, brand, sku, short_description, price_cents, compare_at_price_cents,
   shipping_class, delivery_status, dispatch_days_min, dispatch_days_max,
   dispatch_label, delivery_window_label, package_count, bulky, free_shipping,
   weight_kg, active, bestseller, is_new, is_demo)
values
  ('nordsun-410-solarmodul', 'NordSun 410 Solarmodul (Demo)', 'NordSun (Demo-Marke)', 'DEMO-SM-410',
   'Glas-Folie-Solarmodul mit 410 Wp Demo-Nennleistung.', 8900, null,
   'sperrgut', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 3–6 Werktage',
   1, true, false, 21, true, true, false, true),
  ('nordsun-440-bifazial-glas-glas', 'NordSun 440 bifazial Glas-Glas (Demo)', 'NordSun (Demo-Marke)', 'DEMO-SM-440B',
   'Bifaziales Glas-Glas-Demo-Modul mit 440 Wp.', 11900, null,
   'sperrgut', 'auf_lager', 3, 5, 'Versandfertig in 3–5 Werktagen', 'Lieferzeit ca. 5–8 Werktage',
   1, true, false, 25, true, false, true, true),
  ('flexlite-215-leichtmodul', 'FlexLite 215 Leichtmodul (Demo)', 'FlexLite (Demo-Marke)', 'DEMO-SM-215F',
   'Sehr leichtes Demo-Modul mit 215 Wp für filigrane Geländer.', 14900, 16900,
   'paket_gross', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 2–5 Werktage',
   1, false, false, 4, true, false, true, true),
  ('voltbay-mikrowechselrichter-800', 'VoltBay Mikrowechselrichter 800 (Demo)', 'VoltBay (Demo-Marke)', 'DEMO-WR-800',
   'Mikrowechselrichter mit 800 W Demo-Ausgangsleistung und WLAN.', 15900, null,
   'paket', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 2–4 Werktage',
   1, false, false, 2.5, true, true, false, true),
  ('voltbay-hybrid-2000', 'VoltBay Hybrid 2000 (Demo)', 'VoltBay (Demo-Marke)', 'DEMO-WR-2000H',
   'Hybridwechselrichter mit Speicheranschluss (Demo).', 54900, null,
   'paket_gross', 'lieferbar', 3, 5, 'Versandfertig in 3–5 Werktagen', 'Lieferzeit ca. 4–7 Werktage',
   1, false, false, 9, true, false, false, true),
  ('clearmount-balkonhalterung-universal', 'ClearMount Balkonhalterung Universal (Demo)', 'ClearMount (Demo-Marke)', 'DEMO-HA-BU',
   'Universelle Demo-Geländerhalterung in drei Varianten.', 7900, null,
   'paket_gross', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 2–5 Werktage',
   1, false, false, 6, true, true, false, true),
  ('clearmount-flachdach-aufstaenderung-20', 'ClearMount Flachdach-Aufständerung 20° (Demo)', 'ClearMount (Demo-Marke)', 'DEMO-HA-FD20',
   'Demo-Aufständerung mit 20° Neigung, ohne Dachdurchdringung.', 9900, null,
   'paket_gross', 'auf_lager', 3, 5, 'Versandfertig in 3–5 Werktagen', 'Lieferzeit ca. 4–7 Werktage',
   1, false, false, 8, true, false, false, true),
  ('storeedge-speicher-2-kwh', 'StoreEdge Speicher 2 kWh (Demo)', 'StoreEdge (Demo-Marke)', 'DEMO-SP-2',
   'Kompakter Demo-Batteriespeicher mit 2 kWh.', 89900, null,
   'paket_gross', 'auf_lager', 3, 5, 'Versandfertig in 3–5 Werktagen', 'Lieferzeit ca. 4–7 Werktage',
   1, false, false, 23, true, true, false, true),
  ('storeedge-speicher-5-kwh', 'StoreEdge Speicher 5 kWh (Demo)', 'StoreEdge (Demo-Marke)', 'DEMO-SP-5',
   'Großer Demo-Batteriespeicher mit 5 kWh.', 189900, 209900,
   'sperrgut', 'lieferbar', 5, 8, 'Lieferzeit ca. 5–8 Werktage', null,
   2, true, false, 48, true, false, false, true),
  ('wattwiss-energiemessgeraet', 'WattWiss Energiemessgerät (Demo)', 'WattWiss (Demo-Marke)', 'DEMO-MG-1',
   'Steckdosen-Messgerät für die Einspeisung (Demo).', 2495, null,
   'paket', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 2–4 Werktage',
   1, false, true, 0.2, true, false, false, true),
  ('anschlusskabel-5m-schuko', 'Anschlusskabel 5 m Schuko (Demo)', 'Solarkon Zubehör (Demo)', 'DEMO-KB-5',
   'Wetterfestes 5-m-Demo-Anschlusskabel.', 2995, null,
   'paket', 'auf_lager', 1, 3, 'Versandfertig in 1–3 Werktagen', 'Lieferzeit ca. 2–4 Werktage',
   1, false, false, 0.8, true, false, false, true),
  ('solarkon-balkonkraftwerk-set-800', 'Solarkon Balkonkraftwerk-Set 800 (Demo)', 'Solarkon Set (Demo)', 'DEMO-SET-B800',
   'Komplettset für den Balkon: 2 Module, 800-W-Wechselrichter, Halterung.', 59900, 64595,
   'sperrgut', 'auf_lager', 3, 5, 'Versandfertig in 3–5 Werktagen', 'Lieferzeit ca. 5–8 Werktage',
   3, true, false, 55, true, true, false, true),
  ('solarkon-flachdach-set-1600', 'Solarkon Flachdach-Set 1600 (Demo)', 'Solarkon Set (Demo)', 'DEMO-SET-FD1600',
   'Komplettset für Flachdach, Terrasse oder Garten.', 149900, 163000,
   'spedition', 'lieferbar', null, null, 'Speditionsversand nach Terminabsprache', null,
   1, true, false, 130, true, false, true, true),
  ('solarkon-garagen-set-2000-speicher', 'Solarkon Garagen-Set 2000 mit Speicher (Demo)', 'Solarkon Set (Demo)', 'DEMO-SET-G2000',
   'Großes Komplettset mit Hybridwechselrichter und 2-kWh-Speicher.', 299900, 328100,
   'spedition', 'lieferbar', null, null, 'Speditionsversand nach Terminabsprache', null,
   1, true, false, 160, true, false, false, true)
on conflict (sku) do nothing;

-- Kategoriezuordnung
insert into public.product_categories (product_id, category_id)
select p.id, c.id
from (values
  ('DEMO-SM-410', 'solarmodule'),
  ('DEMO-SM-440B', 'solarmodule'),
  ('DEMO-SM-215F', 'solarmodule'),
  ('DEMO-WR-800', 'wechselrichter'),
  ('DEMO-WR-2000H', 'wechselrichter'),
  ('DEMO-HA-BU', 'halterungen'),
  ('DEMO-HA-FD20', 'halterungen'),
  ('DEMO-SP-2', 'speicher'),
  ('DEMO-SP-5', 'speicher'),
  ('DEMO-MG-1', 'messgeraete'),
  ('DEMO-KB-5', 'kabel-zubehoer'),
  ('DEMO-SET-B800', 'komplettsets'),
  ('DEMO-SET-FD1600', 'komplettsets'),
  ('DEMO-SET-G2000', 'komplettsets')
) as m (sku, cat_slug)
join public.products p on p.sku = m.sku
join public.categories c on c.slug = m.cat_slug
on conflict do nothing;

-- Varianten (DEMO)
insert into public.product_variants (product_id, label, sku, price_delta_cents, stock, sort_order)
select p.id, v.label, v.vsku, v.delta, v.stock, v.ord
from (values
  ('DEMO-HA-BU', 'Für Rundgeländer', 'DEMO-HA-BU-R', 0, 60, 1),
  ('DEMO-HA-BU', 'Für eckige Geländer', 'DEMO-HA-BU-E', 0, 55, 2),
  ('DEMO-HA-BU', 'Für Gitterstab-Geländer', 'DEMO-HA-BU-G', 500, 35, 3),
  ('DEMO-SET-B800', 'Halterung für Rundgeländer', 'DEMO-SET-B800-R', 0, 15, 1),
  ('DEMO-SET-B800', 'Halterung für eckige Geländer', 'DEMO-SET-B800-E', 0, 15, 2),
  ('DEMO-SET-B800', 'Halterung für Gitterstab-Geländer', 'DEMO-SET-B800-G', 500, 10, 3)
) as v (psku, label, vsku, delta, stock, ord)
join public.products p on p.sku = v.psku
on conflict (sku) do nothing;

-- Bestände
insert into public.inventories (product_id, stock)
select p.id, s.stock
from (values
  ('DEMO-SM-410', 120), ('DEMO-SM-440B', 64), ('DEMO-SM-215F', 45),
  ('DEMO-WR-800', 200), ('DEMO-WR-2000H', 30), ('DEMO-HA-BU', 150),
  ('DEMO-HA-FD20', 80), ('DEMO-SP-2', 25), ('DEMO-SP-5', 8),
  ('DEMO-MG-1', 300), ('DEMO-KB-5', 250), ('DEMO-SET-B800', 40),
  ('DEMO-SET-FD1600', 15), ('DEMO-SET-G2000', 6)
) as s (sku, stock)
join public.products p on p.sku = s.sku
on conflict (product_id) do nothing;

-- Komplettsets
insert into public.bundles
  (product_id, set_type, suitable_placements, includes_storage,
   module_power_wp_total, inverter_output_w, required_area_sqm, expandable)
select p.id, b.set_type, b.placements, b.storage, b.wp, b.w, b.area, true
from (values
  ('DEMO-SET-B800', 'balkon', array['balkon', 'fassade'], false, 820, 800, 4.0),
  ('DEMO-SET-FD1600', 'terrasse', array['flachdach', 'garage', 'terrasse', 'garten'], false, 1640, 1600, 10.0),
  ('DEMO-SET-G2000', 'garage', array['garage', 'flachdach', 'terrasse'], true, 1760, 2000, 11.0)
) as b (sku, set_type, placements, storage, wp, w, area)
join public.products p on p.sku = b.sku
on conflict (product_id) do nothing;

insert into public.bundle_items (bundle_product_id, component_product_id, quantity)
select bp.id, cp.id, i.qty
from (values
  ('DEMO-SET-B800', 'DEMO-SM-410', 2),
  ('DEMO-SET-B800', 'DEMO-WR-800', 1),
  ('DEMO-SET-B800', 'DEMO-HA-BU', 1),
  ('DEMO-SET-B800', 'DEMO-KB-5', 1),
  ('DEMO-SET-FD1600', 'DEMO-SM-410', 4),
  ('DEMO-SET-FD1600', 'DEMO-WR-800', 2),
  ('DEMO-SET-FD1600', 'DEMO-HA-FD20', 4),
  ('DEMO-SET-FD1600', 'DEMO-KB-5', 2),
  ('DEMO-SET-G2000', 'DEMO-SM-440B', 4),
  ('DEMO-SET-G2000', 'DEMO-WR-2000H', 1),
  ('DEMO-SET-G2000', 'DEMO-SP-2', 1),
  ('DEMO-SET-G2000', 'DEMO-HA-FD20', 4)
) as i (bsku, csku, qty)
join public.products bp on bp.sku = i.bsku
join public.products cp on cp.sku = i.csku
on conflict do nothing;

-- Montagepartner (DEMO)
insert into public.installation_partners
  (company_name, contact_person, email, phone, address, partner_number, active,
   max_distance_km, capacity_note, avg_response_time_days, internal_quality_rating,
   contract_status, privacy_status, internal_notes, is_demo)
values
  ('ElektroNord Montagen GmbH (Demo)', 'M. Beispiel', 'demo-partner-1@example.invalid',
   '+49 421 0000000', 'Beispielstraße 1, 28195 Bremen', 'SK-P-0001', true,
   60, 'DEMO: ca. 4 Montagen pro Woche.', 2, 4, 'aktiv', 'av_vertrag_liegt_vor',
   'DEMO-Partner für Bremen und westliches Umland.', true),
  ('HanseSolar Technik (Demo)', 'K. Muster', 'demo-partner-2@example.invalid',
   '+49 40 0000000', 'Musterweg 2, 21217 Seevetal', 'SK-P-0002', true,
   70, 'DEMO: ca. 3 Montagen pro Woche.', 3, 5, 'aktiv', 'av_vertrag_liegt_vor',
   'DEMO-Partner für Hamburg und den Korridor.', true)
on conflict (partner_number) do nothing;

insert into public.installation_partner_services (partner_id, service)
select p.id, s.service::public.installation_service_type
from (values
  ('SK-P-0001', 'balkongelaender'), ('SK-P-0001', 'fassade'),
  ('SK-P-0001', 'flachdach'), ('SK-P-0001', 'elektrische_pruefung'),
  ('SK-P-0002', 'schraegdach'), ('SK-P-0002', 'flachdach'),
  ('SK-P-0002', 'garage'), ('SK-P-0002', 'terrasse'),
  ('SK-P-0002', 'speicherintegration'), ('SK-P-0002', 'elektrische_pruefung')
) as s (pnum, service)
join public.installation_partners p on p.partner_number = s.pnum
on conflict do nothing;

-- Montagegebiete (DEMO-PLZ-Bereiche Bremen – Korridor – Hamburg)
insert into public.installation_service_areas
  (plz_prefix, place, region, active, availability, partner_id,
   max_travel_distance_km, possible_surcharge, internal_notes, is_demo)
select a.prefix, a.place, a.region, true, a.avail::public.service_area_availability,
       p.id, a.dist, a.surcharge, a.notes, true
from (values
  ('28', 'Bremen und angrenzendes Umland', 'Bremen', 'verfuegbar', 'SK-P-0001', 40, null, 'DEMO: Kerngebiet Bremen.'),
  ('277', 'Delmenhorst / Landkreis Oldenburg', 'Bremer Umland', 'verfuegbar', 'SK-P-0001', 50, 'Anfahrtspauschale möglich (Demo)', 'DEMO: westliches Umland.'),
  ('2771', 'Osterholz-Scharmbeck und Umgebung', 'Bremer Umland', 'verfuegbar', 'SK-P-0001', 50, null, 'DEMO: nördliches Umland.'),
  ('273', 'Verden / Achim-Land', 'Korridor Bremen–Hamburg', 'pruefung_erforderlich', 'SK-P-0001', 60, 'Anfahrtspauschale möglich (Demo)', 'DEMO: Randlage.'),
  ('2735', 'Rotenburg (Wümme) / Sottrum', 'Korridor Bremen–Hamburg', 'verfuegbar', 'SK-P-0002', 60, null, 'DEMO: Korridor A1.'),
  ('274', 'Zeven / Sittensen und Umgebung', 'Korridor Bremen–Hamburg', 'pruefung_erforderlich', 'SK-P-0002', 70, 'Anfahrtspauschale möglich (Demo)', 'DEMO: Einzelfallprüfung.'),
  ('212', 'Buchholz / Seevetal / Winsen', 'Hamburg Süd / Korridor', 'verfuegbar', 'SK-P-0002', 40, null, 'DEMO: südliches Hamburger Umland.'),
  ('210', 'Hamburg-Harburg und Umgebung', 'Hamburg', 'verfuegbar', 'SK-P-0002', 35, null, 'DEMO: Hamburg Süd.'),
  ('20', 'Hamburg (Stadtgebiet)', 'Hamburg', 'verfuegbar', 'SK-P-0002', 35, null, 'DEMO: Hamburg Zentrum/West.'),
  ('22', 'Hamburg (Stadtgebiet Nord/Ost)', 'Hamburg', 'verfuegbar', 'SK-P-0002', 35, null, 'DEMO: Hamburg Nord/Ost.'),
  ('214', 'Hamburg-Bergedorf / Geesthacht', 'Hamburg', 'pruefung_erforderlich', 'SK-P-0002', 45, 'Anfahrtspauschale möglich (Demo)', 'DEMO: östlicher Rand.')
) as a (prefix, place, region, avail, pnum, dist, surcharge, notes)
join public.installation_partners p on p.partner_number = a.pnum
on conflict do nothing;

-- Gutscheine (DEMO)
insert into public.coupons (code, coupon_type, value, min_order_cents, active, is_demo) values
  ('SOLARKON10', 'prozent', 10, 10000, true, true),
  ('WILLKOMMEN25', 'betrag', 2500, 25000, true, true)
on conflict (code) do nothing;

-- Konfigurator-Grundwerte (admin-editierbare Schwellenwerte)
insert into public.configurator_rules (rule_key, description, value) values
  ('budget_ceiling_cents', 'Budget-Obergrenzen je Antwortoption',
   '{"bis_750": 75000, "bis_1500": 150000, "bis_3000": 300000, "ueber_3000": null, "offen": null}'),
  ('area_sqm', 'Flächenannahmen je Antwortoption',
   '{"klein": 3, "mittel": 6, "gross": 12, "sehr_gross": 30}'),
  ('score_weights', 'Gewichtungen der Bewertungslogik',
   '{"placementFit": 40, "budgetFit": 15, "consumptionFit": 15, "storageFit": 15, "orientationPenaltyNorth": -15, "shadingPenaltyStrong": -15, "shadingPenaltyPartial": -5}'),
  ('rating_thresholds', 'Schwellen für die Eignungsbewertung',
   '{"sehrGutMin": 60, "geeignetMin": 35}')
on conflict (rule_key) do nothing;

-- Shop-Einstellungen
insert into public.shop_settings (key, value, description) values
  ('installation_contract_model', '"vermittlung_mit_begleitung"',
   'GESCHÄFTLICHE ANNAHME – vor Livegang rechtlich prüfen: Solarkon vermittelt, Montagevertrag kommt zwischen Kunde und Partner zustande.'),
  ('free_shipping_threshold_cents', 'null', 'Versandkostenfrei-Schwelle (null = deaktiviert)')
on conflict (key) do nothing;
