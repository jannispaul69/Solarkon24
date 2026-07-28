import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Input, Label } from "@/components/ui/form";
import { updateProfileAction } from "@/app/auth/actions";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Persönliche Daten",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/konto/anmelden");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <p className="text-sm">
        <Link href="/konto" className="text-primary hover:underline">
          ← Kundenkonto
        </Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold">Persönliche Daten</h1>
      <p className="mt-2 text-sm text-muted">
        Ihre E-Mail-Adresse ({user.email}) ist zugleich Ihr Anmeldename.
      </p>

      <div className="mt-6">
        <AuthForm
          action={updateProfileAction}
          submitLabel="Speichern"
          pendingLabel="Wird gespeichert …"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="firstName">Vorname</Label>
              <Input
                id="firstName"
                name="firstName"
                defaultValue={profile?.first_name ?? ""}
                autoComplete="given-name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">Nachname</Label>
              <Input
                id="lastName"
                name="lastName"
                defaultValue={profile?.last_name ?? ""}
                autoComplete="family-name"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="phone">Telefonnummer</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={profile?.phone ?? ""}
              autoComplete="tel"
            />
          </div>
        </AuthForm>
      </div>
    </div>
  );
}
