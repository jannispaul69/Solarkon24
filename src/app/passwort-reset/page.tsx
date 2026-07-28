import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { Input, Label } from "@/components/ui/form";
import { requestPasswordResetAction } from "@/app/auth/actions";

export const metadata: Metadata = {
  title: "Passwort zurücksetzen",
  robots: { index: false },
};

export default function PasswortResetPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-semibold">Passwort zurücksetzen</h1>
      <p className="mt-2 text-sm text-muted">
        Geben Sie Ihre E-Mail-Adresse ein. Wir senden Ihnen einen Link, mit dem
        Sie ein neues Passwort vergeben können.
      </p>

      <div className="mt-6">
        <AuthForm
          action={requestPasswordResetAction}
          submitLabel="Link anfordern"
          pendingLabel="Wird gesendet …"
          hideOnSuccess
        >
          <div>
            <Label htmlFor="email">E-Mail-Adresse</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
        </AuthForm>
      </div>

      <p className="mt-6 text-sm text-muted">
        <Link href="/konto/anmelden" className="text-primary hover:underline">
          Zurück zur Anmeldung
        </Link>
      </p>
    </div>
  );
}
