import { z } from "zod";

/**
 * Zod schema for configurator answers. Answers travel as plain query
 * parameters (/konfigurator/ergebnis?placement=balkon&…) so results are
 * shareable links and always re-validated server-side.
 */
export const configuratorAnswersSchema = z.object({
  placement: z.enum([
    "balkon",
    "fassade",
    "flachdach",
    "schraegdach",
    "garage",
    "terrasse",
    "garten",
  ]),
  housing: z.enum([
    "mietwohnung",
    "eigentumswohnung",
    "einfamilienhaus",
    "mehrfamilienhaus",
    "anderes",
  ]),
  area: z.enum(["klein", "mittel", "gross", "sehr_gross"]),
  orientation: z.enum(["sued", "suedost_suedwest", "ost_west", "nord", "unbekannt"]),
  shading: z.enum(["nein", "teilweise", "stark", "unbekannt"]),
  mounting: z
    .enum([
      "gelaender_rund",
      "gelaender_eckig",
      "gelaender_gitter",
      "betonbruestung",
      "wand",
      "unbekannt",
    ])
    .optional(),
  consumption: z.enum(["niedrig", "mittel", "hoch", "sehr_hoch", "unbekannt"]),
  usage_time: z.enum(["tagsueber", "morgens_abends", "gleichmaessig", "unbekannt"]),
  storage: z.enum(["ja", "nein", "unsicher"]),
  installation: z.enum(["ja", "nein", "unsicher"]),
  plz: z
    .string()
    .regex(/^\d{5}$/, "Bitte geben Sie eine gültige Postleitzahl ein.")
    .optional(),
  budget: z.enum(["bis_750", "bis_1500", "bis_3000", "ueber_3000", "offen"]),
});

export type ConfiguratorAnswersInput = z.infer<typeof configuratorAnswersSchema>;

export function parseAnswersFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): ConfiguratorAnswersInput | null {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === "string" && value.length > 0) flat[key] = value;
  }
  const result = configuratorAnswersSchema.safeParse(flat);
  return result.success ? result.data : null;
}
