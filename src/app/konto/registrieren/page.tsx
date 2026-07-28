import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { FieldHint, Input, Label } from "@/components/ui/form";
import { registerAction } from "@/app/auth/actions";

export const metadata: Metadata = {
  title: "Konto erstellen",
  robots: { index: false },
};

export default function RegistrierenPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-semibold">Konto erstellen</h1>
      <p className="mt-2 text-sm text-muted">
        Mit einem Konto sehen Sie Ihre Bestellungen, Montageanfragen und
        gespeicherten Adressen an einer Stelle.
      </p>

      <div className="mt-6">
        <AuthForm
          action={registerAction}
          submitLabel="Konto erstellen"
          pendingLabel="Wird angelegt …"
          hideOnSuccess
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="firstName">Vorname</Label>
              <Input id="firstName" name="firstName" required autoComplete="given-name" />
            </div>
            <div>
              <Label htmlFor="lastName">Nachname</Label>
              <Input id="lastName" name="lastName" required autoComplete="family-name" />
            </div>
          </div>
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
              autoComplete="new-password"
            />
            <FieldHint>Mindestens 10 Zeichen.</FieldHint>
          </div>
          <label className="flex items-start gap-2.5 text-sm text-ink">
            <input type="checkbox" name="consent" required className="mt-1" />
            <span>
              Ich habe die{" "}
              <Link href="/datenschutz" className="underline">
                Datenschutzhinweise
              </Link>{" "}
              zur Kenntnis genommen.
            </span>
          </label>
        </AuthForm>
      </div>

      <p className="mt-6 text-sm text-muted">
        Sie haben bereits ein Konto?{" "}
        <Link href="/konto/anmelden" className="text-primary hover:underline">
          Anmelden
        </Link>
      </p>
    </div>
  );
}
