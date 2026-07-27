import { shopConfig } from "@/config/shop";

/**
 * E-mail templates (spec §24/§25). Plain text for the MVP; rendered through
 * the abstracted mailer in src/lib/email. In development no real mails are
 * sent — everything is logged to the email_outbox store.
 */

export interface EmailTemplateData {
  name?: string;
  requestId?: string;
  partnerName?: string;
  detail?: string;
}

type TemplateFn = (d: EmailTemplateData) => { subject: string; body: string };

const signature = `\n\nFreundliche Grüße\nIhr ${shopConfig.name}-Team\n\n${shopConfig.company.legalName} · ${shopConfig.company.address}\nTelefon: ${shopConfig.company.phone} · E-Mail: ${shopConfig.company.email}`;

const anrede = (d: EmailTemplateData) =>
  d.name ? `Guten Tag ${d.name},` : "Guten Tag,";

export const emailTemplates = {
  montage_bestaetigung: (d) => ({
    subject: `Ihre Montageanfrage bei ${shopConfig.name} (${d.requestId ?? ""})`,
    body: `${anrede(d)}\n\nvielen Dank für Ihre Montageanfrage. Wir prüfen Ihre Angaben und melden uns zeitnah bei Ihnen.\n\nIhre Anfragenummer: ${d.requestId ?? "-"}${signature}`,
  }),
  montage_infos_angefragt: (d) => ({
    subject: `Rückfrage zu Ihrer Montageanfrage (${d.requestId ?? ""})`,
    body: `${anrede(d)}\n\nfür die weitere Prüfung Ihrer Montageanfrage benötigen wir noch zusätzliche Informationen:\n\n${d.detail ?? "-"}\n\nSie können einfach auf diese E-Mail antworten oder die Angaben in Ihrem Kundenkonto ergänzen.${signature}`,
  }),
  montage_partner_gefunden: (d) => ({
    subject: `Wir haben einen Montagepartner für Sie gefunden`,
    body: `${anrede(d)}\n\ngute Nachrichten: Für Ihre Anfrage (${d.requestId ?? "-"}) steht ein ausgewählter Montagepartner zur Verfügung.\n\nBevor wir Ihre Daten weitergeben, benötigen wir Ihre Einwilligung zur Datenweitergabe – Details dazu finden Sie im nächsten Schritt.${signature}`,
  }),
  montage_einwilligung_datenweitergabe: (d) => ({
    subject: `Ihre Einwilligung zur Datenweitergabe`,
    body: `${anrede(d)}\n\ndamit der Montagepartner Ihre Anfrage (${d.requestId ?? "-"}) prüfen und Sie kontaktieren kann, benötigen wir Ihre Einwilligung zur Weitergabe Ihrer Kontaktdaten und Projektinformationen.\n\n${shopConfig.consent.partnerReferral.text}${signature}`,
  }),
  montage_an_partner_uebermittelt: (d) => ({
    subject: `Ihre Anfrage wurde an den Montagepartner übermittelt`,
    body: `${anrede(d)}\n\nIhre Montageanfrage (${d.requestId ?? "-"}) wurde an ${d.partnerName ?? "den ausgewählten Montagepartner"} übermittelt. Der Montagepartner prüft nun die technische Umsetzbarkeit und meldet sich bei Ihnen.${signature}`,
  }),
  montage_partner_benoetigt_angaben: (d) => ({
    subject: `Der Montagepartner benötigt weitere Angaben`,
    body: `${anrede(d)}\n\nzur Prüfung Ihrer Anfrage (${d.requestId ?? "-"}) benötigt der Montagepartner noch weitere Angaben:\n\n${d.detail ?? "-"}${signature}`,
  }),
  montage_angebot_liegt_vor: (d) => ({
    subject: `Ein Angebot für Ihre Montage liegt vor`,
    body: `${anrede(d)}\n\nfür Ihre Montageanfrage (${d.requestId ?? "-"}) liegt ein Angebot des Montagepartners vor. Bitte prüfen Sie das Angebot und geben Sie uns oder dem Montagepartner eine Rückmeldung.${signature}`,
  }),
  montage_erinnerung: (d) => ({
    subject: `Erinnerung: Rückmeldung zu Ihrer Montageanfrage`,
    body: `${anrede(d)}\n\nzu Ihrer Montageanfrage (${d.requestId ?? "-"}) steht noch eine Rückmeldung von Ihnen aus. Bei Fragen sind wir gerne für Sie da.${signature}`,
  }),
  montage_termin_vereinbart: (d) => ({
    subject: `Ihr Montagetermin wurde vereinbart`,
    body: `${anrede(d)}\n\nfür Ihre Montage (${d.requestId ?? "-"}) wurde ein Termin vereinbart:\n\n${d.detail ?? "-"}${signature}`,
  }),
  montage_nicht_vermittelbar: (d) => ({
    subject: `Ihre Montageanfrage konnte leider nicht vermittelt werden`,
    body: `${anrede(d)}\n\nleider konnten wir für Ihre Anfrage (${d.requestId ?? "-"}) derzeit keinen passenden Montagepartner vermitteln. Der deutschlandweite Produktversand ist weiterhin möglich – und wir unterstützen Sie gerne bei der Suche nach einer alternativen Montagelösung.${signature}`,
  }),
  montage_abgeschlossen: (d) => ({
    subject: `Ihr Montageprozess ist abgeschlossen`,
    body: `${anrede(d)}\n\nIhr Montageprozess (${d.requestId ?? "-"}) ist abgeschlossen. Wir wünschen Ihnen viel Freude mit Ihrem Solarsystem!${signature}`,
  }),
  beratung_bestaetigung: (d) => ({
    subject: `Ihre Beratungsanfrage bei ${shopConfig.name}`,
    body: `${anrede(d)}\n\nvielen Dank für Ihre Anfrage. Wir melden uns zeitnah bei Ihnen.${signature}`,
  }),
  konfigurator_ergebnis: (d) => ({
    subject: `Ihr ${shopConfig.name}-Konfigurationsergebnis`,
    body: `${anrede(d)}\n\nvielen Dank, dass Sie den ${shopConfig.name}-Konfigurator genutzt haben. Hier ist Ihr Ergebnis:\n\n${d.detail ?? "-"}\n\nBei Fragen beraten wir Sie gerne unverbindlich.${signature}`,
  }),
} satisfies Record<string, TemplateFn>;

export type EmailTemplateId = keyof typeof emailTemplates;
