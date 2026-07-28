import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Bestellübersicht",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function KontoBestellungenPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/konto/anmelden");

  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, created_at, total_cents, status, payment_status, order_items(name, quantity)")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm">
        <Link href="/konto" className="text-primary hover:underline">
          ← Kundenkonto
        </Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold">Ihre Bestellungen</h1>

      {!orders || orders.length === 0 ? (
        <>
          <p className="mt-4 text-muted">
            Zu Ihrem Konto liegen noch keine Bestellungen vor. Bestellungen, die
            Sie als Gast aufgeben, werden Ihrem Konto nicht automatisch
            zugeordnet — nennen Sie uns dafür bitte Ihre Bestellnummer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop">Zum Shop</ButtonLink>
            <ButtonLink href="/kontakt" variant="outline">
              Kundenservice kontaktieren
            </ButtonLink>
          </div>
        </>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded-card border border-line bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-heading">{o.order_number}</p>
                <p className="font-semibold">{formatPrice(o.total_cents)}</p>
              </div>
              <p className="mt-1 text-sm text-muted">
                {formatDateTime(o.created_at)} · Status: {o.status} · Zahlung:{" "}
                {o.payment_status}
              </p>
              <ul className="mt-2 text-sm text-ink">
                {(o.order_items as { name: string; quantity: number }[] | null)?.map(
                  (i) => (
                    <li key={i.name}>
                      {i.quantity}× {i.name}
                    </li>
                  ),
                )}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
