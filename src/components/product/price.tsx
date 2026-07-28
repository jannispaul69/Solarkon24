import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Price({
  cents,
  compareAtCents,
  size = "md",
  showVatHint = false,
}: {
  cents: number;
  compareAtCents?: number | null;
  size?: "sm" | "md" | "lg";
  showVatHint?: boolean;
}) {
  const sizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-3xl",
  } as const;

  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-2">
        <span className={cn("font-semibold text-heading", sizes[size])}>
          {formatPrice(cents)}
        </span>
        {compareAtCents != null && compareAtCents > cents && (
          <>
            <span className="text-sm text-muted line-through">
              {formatPrice(compareAtCents)}
            </span>
            <span className="sr-only">
              statt {formatPrice(compareAtCents)} als Summe der Einzelkomponenten
            </span>
          </>
        )}
      </p>
      {showVatHint && (
        <p className="mt-0.5 text-xs text-muted">
          inkl. MwSt., zzgl.{" "}
          <a href="/versand" className="underline hover:text-primary">
            Versandkosten
          </a>
        </p>
      )}
    </div>
  );
}
