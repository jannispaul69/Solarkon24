import Link from "next/link";
import { cn } from "@/lib/utils";
import { shopConfig } from "@/config/shop";

/**
 * Typographic placeholder logo (spec §1).
 *
 * Swap point: replace the inner <span>-markup with an <Image>/SVG once the
 * final logo exists — every usage site renders <Logo />, nothing else changes.
 */
export function Logo({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label={`${shopConfig.name} – zur Startseite`}
      className={cn(
        "inline-flex items-baseline text-2xl font-semibold tracking-tight",
        inverted ? "text-white" : "text-heading",
        className,
      )}
    >
      <span aria-hidden className="mr-1.5 self-center">
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          className="text-primary"
        >
          <rect x="1" y="1" width="9" height="9" rx="1.5" fill="currentColor" />
          <rect
            x="12"
            y="1"
            width="9"
            height="9"
            rx="1.5"
            fill="currentColor"
            opacity="0.55"
          />
          <rect
            x="1"
            y="12"
            width="9"
            height="9"
            rx="1.5"
            fill="currentColor"
            opacity="0.55"
          />
          <rect
            x="12"
            y="12"
            width="9"
            height="9"
            rx="1.5"
            fill="currentColor"
            opacity="0.25"
          />
        </svg>
      </span>
      Solar<span className="text-primary">kon24</span>
    </Link>
  );
}
