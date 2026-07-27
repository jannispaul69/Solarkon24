import "server-only";
import { getStore, newId, nowIso } from "@/lib/store";
import {
  emailTemplates,
  type EmailTemplateData,
  type EmailTemplateId,
} from "@/lib/email/templates";

/**
 * Abstracted mailer (spec §24).
 *
 * Development mode never sends real e-mails — messages are rendered and
 * written to the email_outbox store (visible in the admin area). A real
 * transport (e.g. Resend, SMTP) can be plugged in behind this function
 * without touching call sites.
 */
export async function sendMail(
  to: string,
  template: EmailTemplateId,
  data: EmailTemplateData,
): Promise<void> {
  const rendered = emailTemplates[template](data);

  await getStore().insert("email_outbox", {
    id: newId("mail"),
    created_at: nowIso(),
    to,
    subject: rendered.subject,
    body: rendered.body,
    template,
    sent: false,
  });

  if (process.env.NODE_ENV !== "production") {
    console.info(`[dev-mailer] → ${to}: ${rendered.subject}`);
  }
}
