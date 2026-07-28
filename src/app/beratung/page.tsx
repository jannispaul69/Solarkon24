import type { Metadata } from "next";
import { Clock, MailCheck, MessageCircle, PhoneCall } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { ConsultationForm } from "./consultation-form";

export const metadata: Metadata = {
  title: "Beratung – persönlich und unverbindlich",
  description:
    "Unsicher, welches Balkonkraftwerk oder Solarset passt? Die Solarkon24-Beratung hilft Ihnen persönlich, verständlich und unverbindlich weiter.",
  alternates: { canonical: "/beratung" },
};

const promises = [
  {
    icon: MessageCircle,
    title: "Verständlich",
    text: "Wir erklären ohne Fachjargon, was zu Ihrer Situation passt.",
  },
  {
    icon: PhoneCall,
    title: "Persönlich",
    text: "Auf Wunsch rufen wir Sie zurück – wann es Ihnen passt.",
  },
  {
    icon: Clock,
    title: "Zeitnah",
    text: "Wir melden uns in der Regel innerhalb von 1–2 Werktagen.",
  },
  {
    icon: MailCheck,
    title: "Unverbindlich",
    text: "Eine Beratung verpflichtet Sie zu nichts.",
  },
];

export default async function BeratungPage({
  searchParams,
}: {
  searchParams: Promise<{ produkt?: string; quelle?: string }>;
}) {
  const { produkt, quelle } = await searchParams;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Wir beraten Sie gerne – persönlich und unverbindlich.
          </h1>
          <p className="mt-4 text-lg text-muted">
            Ob Balkonkraftwerk, Speicher oder komplettes Dachsystem: Stellen
            Sie uns Ihre Fragen. Wir melden uns per E-Mail oder Telefon – ganz
            wie Sie möchten.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {promises.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardBody className="p-4 sm:p-5">
                  <Icon size={22} aria-hidden className="text-primary" />
                  <h2 className="mt-2 font-semibold text-heading">{title}</h2>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-5 text-2xl font-semibold">Beratung anfragen</h2>
          <ConsultationForm presetProduct={produkt} presetSource={quelle} />
        </div>
      </div>
    </div>
  );
}
