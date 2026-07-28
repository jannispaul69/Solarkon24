import type { Metadata } from "next";
import Link from "next/link";
import { adminLogout } from "./login/actions";

export const metadata: Metadata = {
  title: { default: "Adminbereich", template: "%s | Solarkon Admin" },
  robots: { index: false, follow: false },
};

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/bestellungen", label: "Bestellungen" },
  { href: "/admin/montageanfragen", label: "Montageanfragen" },
  { href: "/admin/leads", label: "Beratungsanfragen" },
  { href: "/admin/produkte", label: "Produkte" },
  { href: "/admin/partner", label: "Montagepartner" },
  { href: "/admin/montagegebiete", label: "Montagegebiete" },
  { href: "/admin/postausgang", label: "E-Mail-Postausgang" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="lg:w-56 lg:shrink-0">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">
          Solarkon Admin
        </p>
        <nav aria-label="Admin-Navigation" className="mt-3">
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {navItems.map((item) => (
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
        <form action={adminLogout} className="mt-6">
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
