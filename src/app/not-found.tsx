import Link from "next/link";
import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <SearchX size={48} aria-hidden className="mx-auto text-primary" />
      <p className="mt-6 text-sm font-medium uppercase tracking-wide text-muted">
        Fehler 404
      </p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
        Diese Seite konnten wir leider nicht finden.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
        Vielleicht wurde die Seite verschoben oder der Link ist nicht mehr
        aktuell. Kein Problem – hier finden Sie schnell zurück.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Zur Startseite</ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Zum Shop
        </ButtonLink>
        <ButtonLink href="/beratung" variant="outline">
          Zur Beratung
        </ButtonLink>
      </div>
      <p className="mt-8 text-sm text-muted">
        Oder stöbern Sie in unserem{" "}
        <Link
          href="/ratgeber"
          className="font-medium text-primary hover:underline"
        >
          Ratgeber
        </Link>
        .
      </p>
    </div>
  );
}
