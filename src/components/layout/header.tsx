"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/shop", label: "Shop" },
  { href: "/komplettsets", label: "Komplettsets" },
  { href: "/konfigurator", label: "Konfigurator" },
  { href: "/montage", label: "Montage" },
  { href: "/beratung", label: "Beratung" },
  { href: "/ratgeber", label: "Ratgeber" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { count, hydrated } = useCart();

  const submitSearch = (formData: FormData) => {
    const q = String(formData.get("q") ?? "").trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Hauptnavigation" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    pathname?.startsWith(item.href)
                      ? "bg-tint-soft text-primary"
                      : "text-ink hover:bg-tint-soft hover:text-primary",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Produktsuche öffnen"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-md p-2 text-ink hover:bg-tint-soft hover:text-primary"
          >
            <Search size={20} aria-hidden />
          </button>
          <Link
            href="/konto"
            aria-label="Kundenkonto"
            className="rounded-md p-2 text-ink hover:bg-tint-soft hover:text-primary"
          >
            <User size={20} aria-hidden />
          </Link>
          <Link
            href="/warenkorb"
            aria-label={`Warenkorb${hydrated && count > 0 ? `, ${count} Artikel` : ""}`}
            className="relative rounded-md p-2 text-ink hover:bg-tint-soft hover:text-primary"
          >
            <ShoppingCart size={20} aria-hidden />
            {hydrated && count > 0 && (
              <span
                aria-hidden
                className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-medium text-white"
              >
                {count}
              </span>
            )}
          </Link>
          <ButtonLink
            href="/konfigurator"
            size="sm"
            className="ml-1 hidden md:inline-flex"
          >
            Set konfigurieren
          </ButtonLink>
          <button
            type="button"
            aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-md p-2 text-ink hover:bg-tint-soft lg:hidden"
          >
            {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line bg-white px-4 py-3 sm:px-6 lg:px-8">
          <form action={submitSearch} className="mx-auto flex max-w-2xl gap-2">
            <label htmlFor="header-search" className="sr-only">
              Produkte durchsuchen
            </label>
            <input
              id="header-search"
              name="q"
              type="search"
              placeholder="Produkte durchsuchen …"
              autoFocus
              className="w-full rounded-lg border border-line-strong px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Suchen
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-line bg-white lg:hidden"
        >
          <ul className="space-y-1 px-4 py-4">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-base font-medium text-ink hover:bg-tint-soft hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <ButtonLink
                href="/konfigurator"
                className="w-full"
                onClick={() => setMobileOpen(false)}
              >
                Set konfigurieren
              </ButtonLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
