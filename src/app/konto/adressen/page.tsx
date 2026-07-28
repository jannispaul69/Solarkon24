import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { Input, Label, Select } from "@/components/ui/form";
import { deleteAddressAction, saveAddressAction } from "@/app/auth/actions";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Adressen",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdressenPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/konto/anmelden");

  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm">
        <Link href="/konto" className="text-primary hover:underline">
          ← Kundenkonto
        </Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold">Adressen</h1>

      {addresses && addresses.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li
              key={a.id}
              className="rounded-card border border-line bg-white p-4 text-sm"
            >
              <p className="font-medium text-heading">
                {a.kind === "liefer" ? "Lieferadresse" : "Rechnungsadresse"}
              </p>
              <p className="mt-1.5 text-ink">
                {a.first_name} {a.last_name}
                <br />
                {a.street}
                <br />
                {a.postal_code} {a.city}
              </p>
              <form action={deleteAddressAction} className="mt-3">
                <input type="hidden" name="id" value={a.id} />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-error"
                >
                  <Trash2 size={15} aria-hidden /> Entfernen
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-muted">
          Sie haben noch keine Adresse gespeichert.
        </p>
      )}

      <h2 className="mt-10 text-lg font-semibold">Adresse hinzufügen</h2>
      <div className="mt-4">
        <AuthForm
          action={saveAddressAction}
          submitLabel="Adresse speichern"
          pendingLabel="Wird gespeichert …"
        >
          <div>
            <Label htmlFor="kind">Art</Label>
            <Select id="kind" name="kind" defaultValue="liefer">
              <option value="liefer">Lieferadresse</option>
              <option value="rechnung">Rechnungsadresse</option>
            </Select>
          </div>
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
            <Label htmlFor="street">Straße und Hausnummer</Label>
            <Input id="street" name="street" required autoComplete="street-address" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="postalCode">Postleitzahl</Label>
              <Input
                id="postalCode"
                name="postalCode"
                inputMode="numeric"
                maxLength={5}
                required
                autoComplete="postal-code"
              />
            </div>
            <div>
              <Label htmlFor="city">Ort</Label>
              <Input id="city" name="city" required autoComplete="address-level2" />
            </div>
          </div>
        </AuthForm>
      </div>
    </div>
  );
}
