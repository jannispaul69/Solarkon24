/**
 * Bild-Platzhalter von Unsplash.
 *
 * Die Fotos sind ZWISCHENLÖSUNGEN für die Entwicklungsphase. Sie zeigen
 * Symbolbilder, nicht die tatsächlichen Artikel. Vor dem Livegang durch
 * eigene bzw. vom Hersteller freigegebene Produktfotos ersetzen und die
 * Freigabe in next.config.ts entfernen (siehe docs/go-live-checklist.md).
 *
 * Unsplash-Lizenz: kostenlose kommerzielle Nutzung ohne Bildnachweis,
 * Weiterverkauf unverändert nicht gestattet — https://unsplash.com/license
 */

/** Baut eine Unsplash-URL für eine Foto-ID (ohne "photo-"-Präfix). */
export function unsplashUrl(photoId: string, width = 800): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=70`;
}

/**
 * Zentrale Bildzuordnung. Schlüssel sind sprechend, damit der Austausch
 * gegen echte Fotos an einer Stelle passiert.
 */
export const stockImages = {
  heroBalkon: "1762958266463-6af778b56beb",
  balkonSet: "1762958266615-949dc88dcb37",
  balkonSetAlt: "1762958266438-5fbfffde5234",
  ratgeberBalkon: "1762958266408-5a8278e26506",
  ratgeberHalterung: "1762958266774-95abba6e0685",
  ratgeberSpeicher: "1763114613273-ec505136d03a",
  ratgeberMontage: "1721136504465-15bcd6aba3ab",
  ratgeberVersand: "1762960504300-1bcbdd8d9e53",
  balkonDetail: "1735306227292-65816b770128",
  balkonDetailAlt: "1735306227287-5beef11e68cf",

  speicher: "1619641805634-b867f535071c",
  speicherGross: "1605191737662-98ba90cb953e",
  speicherModul: "1742899273038-67ff67477663",
  speicherWand: "1766507680004-1c71007aefe5",
  technik: "1676337167616-78853693ba3a",
  wechselrichter: "1592158111098-4b239d42a619",
  kabel: "1546590705-ae01e9d9e18c",
  messgeraet: "1566006608262-900458ec8a16",
  energiemanagement: "1660053094665-a21094758e8b",

  solarmodul: "1660330589257-813305a4a383",
  solarmodulAlt: "1583345237708-add35a664d77",
  solarmodulGlas: "1605980413988-9ff24c537935",
  flachdach: "1655300256335-beef51a914fe",
  halterung: "1637417494521-78b4d1d33029",
  halterungFlachdach: "1630608354129-6a7704150401",
  garagendach: "1655300283246-1ef0317a565d",
  montage: "1721620845374-1cef4ceae9cf",
  beratung: "1640802396402-094375631000",
} as const;

export type StockImageKey = keyof typeof stockImages;
