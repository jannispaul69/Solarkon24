import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/auth/actions";
import { Badge } from "@/components/ui/badge";
import {
  canAccess,
  getSessionInfo,
  isStaff,
  roleLabels,
  type AdminArea,
} from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: { default: "Adminbereich", template: "%s | Solarkon24 Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const navItems: { href: string; label: string; area: AdminArea }[] = [
  { href: "/admin", label: "Dashboard", area: "dashboard" },
  { href: "/admin/bestellungen", label: "Bestellungen", area: "bestellungen" },
  { href: "/admin/montageanfragen", label: "Montageanfragen", area: "montage" },
  { href: "/admin/leads", label: "Beratungsanfragen", area: "leads" },
  { href: "/admin/produkte", label: "Produkte", area: "produkte" },
  { href: "/admin/partner", label: "Montagepartner", area: "partner" },
  { href: "/admin/montagegebiete", label: "Montagegebiete", area: "gebiete" },
  { href: "/admin/postausgang", label: "E-Mail-Postausgang", area: "postausgang" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, roles } = await getSessionInfo();
  if (!user) redirect("/admin/anmelden");

  // Angemeldet, aber ohne Rolle: kein Zugriff auf den Adminbereich.
  if (!isStaff(roles)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Kein Zugriff</h1>
        <p className="mt-3 text-muted">
          Ihrem Konto ({user.email}) ist keine Rolle für den Adminbereich
          zugewiesen. Bitte wenden Sie sich an eine Administratorin oder einen
          Administrator.
        </p>
        <form action={logoutAction} className="mt-6">
          <button type="submit" className="text-primary hover:underline">
            Abmelden
          </button>
        </form>
      </div>
    );
  }

  const visibleItems = navItems.filter((item) => canAccess(item.area, roles));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="lg:w-56 lg:shrink-0">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">
          Solarkon24 Admin
        </p>
        <p className="mt-1 text-xs text-muted">{user.email}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {roles.map((r) => (
            <Badge key={r} variant="info">
              {roleLabels[r]}
            </Badge>
          ))}
        </div>

        <nav aria-label="Admin-Navigation" className="mt-4">
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {visibleItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-3 py-2 text-sm text-ink hover:bg-tint-soft hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form action={logoutAction} className="mt-6">
          <button
            type="submit"
            className="rounded-md px-3 py-2 text-sm text-muted hover:bg-error-soft hover:text-error"
          >
            Abmelden
          </button>
        </form>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
