import { z } from "zod";

/** Shared validation for the installation request form (client + server). */
export const installationRequestSchema = z.object({
  firstName: z.string().trim().min(2, "Bitte geben Sie Ihren Vornamen an.").max(80),
  lastName: z.string().trim().min(2, "Bitte geben Sie Ihren Nachnamen an.").max(80),
  email: z.email("Bitte geben Sie eine gültige E-Mail-Adresse an."),
  phone: z.string().trim().min(5, "Bitte geben Sie eine Telefonnummer an.").max(40),
  street: z
    .string()
    .trim()
    .min(3, "Bitte geben Sie Straße und Hausnummer an.")
    .max(120),
  plz: z.string().regex(/^\d{5}$/, "Bitte geben Sie eine gültige Postleitzahl ein."),
  city: z.string().trim().min(2, "Bitte geben Sie einen Ort an.").max(80),
  objectType: z.enum(
    ["einfamilienhaus", "mehrfamilienhaus", "wohnung", "gewerbe", "anderes"],
    { error: "Bitte wählen Sie eine Objektart." },
  ),
  ownership: z.enum(["eigentum", "miete", "weg", "anderes"], {
    error: "Bitte wählen Sie das Eigentumsverhältnis.",
  }),
  placement: z.enum(
    ["balkon", "fassade", "flachdach", "schraegdach", "garage", "terrasse", "garten"],
    { error: "Bitte wählen Sie den Montageort." },
  ),
  desiredSystem: z
    .string()
    .trim()
    .min(2, "Bitte beschreiben Sie kurz das gewünschte System.")
    .max(300),
  orderedProduct: z.string().trim().max(200).optional().or(z.literal("")),
  orderNumber: z.string().trim().max(40).optional().or(z.literal("")),
  existingComponents: z.string().trim().max(1000).optional().or(z.literal("")),
  railingType: z
    .enum(["rund", "eckig", "gitter", "beton", "glas", "unbekannt", ""])
    .optional(),
  mountingHeight: z.enum(["eg", "og1_2", "og3_plus", "unbekannt"], {
    error: "Bitte wählen Sie die ungefähre Montagehöhe.",
  }),
  powerOutlet: z.enum(["ja", "nein", "unbekannt"], {
    error: "Bitte geben Sie an, ob ein Stromanschluss vorhanden ist.",
  }),
  preferredPeriod: z.string().trim().max(200).optional().or(z.literal("")),
  contactPreference: z.enum(["email", "telefon"], {
    error: "Bitte wählen Sie Ihre bevorzugte Kontaktart.",
  }),
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  consentContact: z.boolean().refine((v) => v, {
    message: "Ohne Ihre Einwilligung zur Kontaktaufnahme können wir die Anfrage nicht bearbeiten.",
  }),
  consentReferral: z.boolean(),
});

export type InstallationRequestInput = z.infer<typeof installationRequestSchema>;

export const photoCategories = [
  {
    id: "gesamtansicht",
    label: "Gesamtansicht des Montageortes",
    hint: "Ein Foto, das Balkon, Dach oder Fläche vollständig zeigt.",
  },
  {
    id: "untergrund",
    label: "Geländer oder Untergrund",
    hint: "Nahaufnahme von Geländer, Dachfläche oder Befestigungsuntergrund.",
  },
  {
    id: "anschluss",
    label: "Steckdose oder Anschlussbereich",
    hint: "Die nächste Steckdose bzw. der geplante Anschlusspunkt.",
  },
  {
    id: "umgebung",
    label: "Umgebung und Zugänglichkeit",
    hint: "Zuwege, Höhe, mögliche Hindernisse für die Montage.",
  },
  {
    id: "sonstiges",
    label: "Sonstige relevante Aufnahme",
    hint: "Alles, was dem Montagepartner zusätzlich hilft.",
  },
] as const;

export const allowedPhotoTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
];
export const maxPhotoSizeBytes = 8 * 1024 * 1024;
