import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { Input, Label } from "@/components/ui/form";
import { loginAction } from "@/app/auth/actions";

export const metadata: Metadata = {
  title: "Anmelden",
  robots: { index: false },
};

export default async function AnmeldenPage({
  searchParams,
}: {
  searchParams: Promise<{ weiter?: string; fehler?: string }>;
}) {
  const { weiter, fehler } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-semibold">Anmelden</h1>
      <p className="mt-2 text-sm text-muted">
        Melden Sie sich an, um Ihre Bestellungen, Anfragen und Adressen zu
        verwalten.
      </p>

      {fehler === "link" && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-error-soft px-4 py-3 text-sm text-error"
        >
          Der Link ist abgelaufen oder ungültig. Bitte fordern Sie einen neuen an.
        </p>
      )}

      <div className="mt-6">
        <AuthForm action={loginAction} submitLabel="Anmelden" pendingLabel="Anmeldung …">
          <input type="hidden" name="next" value={weiter ?? "/konto"} />
          <div>
            <Label htmlFor="email">E-Mail-Adresse</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="password">Passwort</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </div>
        </AuthForm>
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <p>
          <Link href="/passwort-reset" className="text-primary hover:underline">
            Passwort vergessen?
          </Link>
        </p>
        <p className="text-muted">
          Noch kein Konto?{" "}
          <Link href="/konto/registrieren" className="text-primary hover:underline">
            Jetzt registrieren
          </Link>
        </p>
        <p className="text-muted">
          Eine Bestellung ist auch ohne Konto als Gast möglich.
        </p>
      </div>
    </div>
  );
}
