import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Passwort zurücksetzen",
  robots: { index: false },
};

export default function PasswortResetPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Passwort zurücksetzen</h1>
      <p className="mt-4 text-muted">
        Das Zurücksetzen des Passworts läuft über Supabase Auth und wird mit
        der Datenbank-Anbindung aktiviert. Wenn Sie aktuell Unterstützung zu
        Ihrem Konto benötigen, wenden Sie sich gerne an unseren Kundenservice.
      </p>
      <ButtonLink href="/kontakt" className="mt-8">
        Kundenservice kontaktieren
      </ButtonLink>
    </div>
  );
}
