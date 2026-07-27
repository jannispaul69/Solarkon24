import type { Metadata } from "next";
import { CircleAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Zahlung abgebrochen",
  robots: { index: false },
};

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <CircleAlert size={56} aria-hidden className="mx-auto text-warning" />
      <h1 className="mt-6 text-3xl font-semibold">Zahlung abgebrochen</h1>
      <p className="mt-4 text-muted">
        Ihre Zahlung wurde nicht abgeschlossen. Ihr Warenkorb ist weiterhin
        gefüllt – Sie können den Kauf jederzeit fortsetzen.
      </p>
      <p className="mt-2 text-muted">
        Gab es ein Problem beim Bezahlen? Kontaktieren Sie uns gerne, wir
        helfen Ihnen weiter.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/warenkorb">Zurück zum Warenkorb</ButtonLink>
        <ButtonLink href="/kontakt" variant="outline">
          Kontakt aufnehmen
        </ButtonLink>
      </div>
    </div>
  );
}
