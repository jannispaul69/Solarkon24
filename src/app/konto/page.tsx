import type { Metadata } from "next";
import Link from "next/link";
import { FileText, KeyRound, MapPin, Package, UserCircle2, Wrench } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Kundenkonto",
  description: "Ihr Solarkon-Kundenkonto: Bestellungen, Anfragen und Daten.",
  robots: { index: false },
};

const areas = [
  {
    icon: Package,
    title: "Bestellungen",
    text: "Bestellungen, Status und Dokumente einsehen.",
    href: "/konto/bestellungen",
  },
  {
    icon: Wrench,
    title: "Montageanfragen",
    text: "Status Ihrer Montagevermittlung verfolgen und Fotos nachreichen.",
    href: "/konto/bestellungen",
  },
  {
    icon: MapPin,
    title: "Adressen",
    text: "Liefer- und Rechnungsadressen verwalten.",
    href: "/konto/bestellungen",
  },
  {
    icon: FileText,
    title: "Konfigurationen",
    text: "Gespeicherte Konfigurator-Ergebnisse öffnen.",
    href: "/konfigurator",
  },
  {
    icon: KeyRound,
    title: "Passwort",
    text: "Passwort zurücksetzen oder ändern.",
    href: "/passwort-reset",
  },
];

export default function KontoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <UserCircle2 size={40} aria-hidden className="text-primary" />
        <h1 className="mt-3 text-3xl font-semibold">Ihr Kundenkonto</h1>
        <p className="mt-3 text-muted">
          Das Kundenkonto befindet sich im Aufbau: Registrierung und Anmeldung
          werden über Supabase Auth bereitgestellt, sobald die
          Datenbank-Anbindung konfiguriert ist (siehe README, Abschnitt
          „Datenbankeinrichtung“). Bestellungen sind selbstverständlich auch
          ohne Kundenkonto als Gast möglich.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {areas.map(({ icon: Icon, title, text, href }) => (
            <Link key={title} href={href} className="group">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardBody className="p-4 sm:p-5">
                  <Icon size={22} aria-hidden className="text-primary" />
                  <h2 className="mt-2 font-semibold text-heading">{title}</h2>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>

        <p className="mt-8 rounded-lg bg-tint-soft px-4 py-3 text-sm text-heading">
          Sie haben eine Frage zu einer bestehenden Bestellung? Unsere{" "}
          <Link href="/kontakt" className="underline">
            Kontaktseite
          </Link>{" "}
          hilft Ihnen auch ohne Konto weiter – halten Sie einfach Ihre
          Bestellnummer bereit.
        </p>
      </div>
    </div>
  );
}
