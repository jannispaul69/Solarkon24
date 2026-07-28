import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, KeyRound, MapPin, Package, UserCircle2, Wrench } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/auth/actions";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateTime, formatPrice } from "@/lib/format";
import { installationStatusLabels } from "@/types/records";

export const metadata: Metadata = {
  title: "Kundenkonto",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

const areas = [
  { icon: Package, title: "Bestellungen", text: "Bestellungen und Status einsehen.", href: "/konto/bestellungen" },
  { icon: MapPin, title: "Adressen", text: "Liefer- und Rechnungsadressen verwalten.", href: "/konto/adressen" },
  { icon: UserCircle2, title: "Persönliche Daten", text: "Name und Telefonnummer ändern.", href: "/konto/profil" },
  { icon: KeyRound, title: "Passwort", text: "Passwort ändern.", href: "/konto/passwort" },
  { icon: FileText, title: "Konfigurationen", text: "Neue Konfiguration starten.", href: "/konfigurator" },
  { icon: Wrench, title: "Montage anfragen", text: "Montagevermittlung anfragen.", href: "/montage" },
];

export default async function KontoPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/konto/anmelden");

  const [{ data: profile }, { data: orders }, { data: requests }] = await Promise.all([
    supabase.from("profiles").select("first_name, last_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("orders")
      .select("id, order_number, created_at, total_cents, status")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("installation_requests")
      .select("id, created_at, status, plz, city")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const greeting = profile?.first_name
    ? `Guten Tag, ${profile.first_name}${profile.last_name ? ` ${profile.last_name}` : ""}`
    : "Guten Tag";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{greeting}</h1>
          <p className="mt-2 text-muted">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <Button variant="outline" type="submit">
            Abmelden
          </Button>
        </form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map(({ icon: Icon, title, text, href }) => (
          <Link key={title} href={href} className="group">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardBody className="p-4 sm:p-5">
                <Icon size={22} aria-hidden className="text-primary" />
                <h2 className="mt-2 font-semibold text-heading">{title}</h2>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>

      <section className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">Letzte Bestellungen</h2>
          {!orders || orders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Sie haben noch keine Bestellungen. Bestellungen, die Sie als Gast
              aufgeben, erscheinen hier nicht automatisch.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
              {orders.map((o) => (
                <li key={o.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <span>
                    <span className="font-medium text-heading">{o.order_number}</span>
                    <br />
                    <span className="text-muted">{formatDateTime(o.created_at)}</span>
                  </span>
                  <span className="text-right">
                    {formatPrice(o.total_cents)}
                    <br />
                    <span className="text-muted">{o.status}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold">Ihre Montageanfragen</h2>
          {!requests || requests.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Es liegen keine Montageanfragen vor.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
              {requests.map((r) => (
                <li key={r.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
                  <span>
                    {r.plz} {r.city}
                    <br />
                    <span className="text-muted">{formatDateTime(r.created_at)}</span>
                  </span>
                  <span className="text-muted">
                    {installationStatusLabels[
                      r.status as keyof typeof installationStatusLabels
                    ] ?? r.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
