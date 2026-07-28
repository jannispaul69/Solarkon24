import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { FieldHint, Input, Label } from "@/components/ui/form";
import { updatePasswordAction } from "@/app/auth/actions";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Passwort ändern",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function PasswortPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/konto/anmelden");

  return (
    <div className="mx-auto max-w-sm px-4 py-10 sm:px-6">
      <p className="text-sm">
        <Link href="/konto" className="text-primary hover:underline">
          ← Kundenkonto
        </Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold">Passwort ändern</h1>

      <div className="mt-6">
        <AuthForm
          action={updatePasswordAction}
          submitLabel="Passwort speichern"
          pendingLabel="Wird gespeichert …"
        >
          <div>
            <Label htmlFor="password">Neues Passwort</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
            />
            <FieldHint>Mindestens 10 Zeichen.</FieldHint>
          </div>
        </AuthForm>
      </div>
    </div>
  );
}
