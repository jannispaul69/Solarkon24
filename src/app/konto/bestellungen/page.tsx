import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Bestellübersicht",
  robots: { index: false },
};

export default function KontoBestellungenPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Ihre Bestellungen</h1>
      <p className="mt-4 text-muted">
        Die Bestellübersicht ist an das Kundenkonto gekoppelt und wird mit der
        Supabase-Anbindung aktiviert. Bis dahin erhalten Sie alle
        Bestellinformationen per E-Mail – oder über unseren Kundenservice.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/kontakt" variant="outline">
          Kundenservice kontaktieren
        </ButtonLink>
        <ButtonLink href="/shop">Zum Shop</ButtonLink>
      </div>
      <p className="mt-6 text-sm text-muted">
        <Link href="/konto" className="text-primary hover:underline">
          ← Zurück zum Kundenkonto
        </Link>
      </p>
    </div>
  );
}
