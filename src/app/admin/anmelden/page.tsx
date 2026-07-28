import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { Input, Label } from "@/components/ui/form";
import { loginAction } from "@/app/auth/actions";

export const metadata: Metadata = {
  title: "Admin-Anmeldung",
  robots: { index: false, follow: false },
};

export default function AdminAnmeldenPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold">Adminbereich</h1>
      <p className="mt-2 text-sm text-muted">
        Die Anmeldung erfolgt mit Ihrem persönlichen Zugang. Welche Bereiche Sie
        sehen, hängt von Ihrer Rolle ab.
      </p>

      <div className="mt-6">
        <AuthForm action={loginAction} submitLabel="Anmelden" pendingLabel="Anmeldung …">
          <input type="hidden" name="next" value="/admin" />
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
    </div>
  );
}
