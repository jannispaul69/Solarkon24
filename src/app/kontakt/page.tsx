import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { ConsultationForm } from "@/app/beratung/consultation-form";
import { shopConfig } from "@/config/shop";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "So erreichen Sie Solarkon24: Kontaktdaten, Kontaktformular und der direkte Weg zur persönlichen Beratung oder Montageanfrage.",
  alternates: { canonical: "/kontakt" },
};

export default function KontaktPage() {
  const { company } = shopConfig;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Kontakt</h1>
          <p className="mt-4 text-lg text-muted">
            Sie haben eine Frage zu einem Produkt, Ihrer Bestellung oder zur
            Montage? Schreiben Sie uns – wir melden uns zeitnah bei Ihnen.
          </p>

          <Card className="mt-8">
            <CardBody>
              <h2 className="font-semibold text-heading">So erreichen Sie uns</h2>
              <ul className="mt-4 space-y-3 text-sm text-ink">
                <li className="flex items-start gap-2.5">
                  <MapPin size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span>
                    {company.legalName}
                    <br />
                    {company.address}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span>{company.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
                  <span>{company.phone}</span>
                </li>
              </ul>
            </CardBody>
          </Card>

          <div className="mt-6 space-y-4">
            <Card>
              <CardBody className="p-4 sm:p-5">
                <h2 className="font-semibold text-heading">
                  Beratung zu Produkten und Sets
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Unsicher, welches System passt? Wir beraten Sie persönlich
                  und unverbindlich.
                </p>
                <Link
                  href="/beratung"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Zur Beratung <ArrowRight size={16} aria-hidden />
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="p-4 sm:p-5">
                <h2 className="font-semibold text-heading">Montage anfragen</h2>
                <p className="mt-1 text-sm text-muted">
                  Sie wünschen die Montage durch einen Fachbetrieb? Stellen Sie
                  eine Montageanfrage – wir vermitteln einen ausgewählten
                  Montagepartner.
                </p>
                <Link
                  href="/montage"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  Zur Montageanfrage <ArrowRight size={16} aria-hidden />
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>

        <div>
          <h2 className="mb-5 text-2xl font-semibold">Nachricht senden</h2>
          <ConsultationForm presetSource="kontakt" />
        </div>
      </div>
    </div>
  );
}
