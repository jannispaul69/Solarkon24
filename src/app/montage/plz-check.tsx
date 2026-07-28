"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { checkPlzAction } from "./actions";

type CheckResult = Awaited<ReturnType<typeof checkPlzAction>>;

/** Quick PLZ availability check for the installation region. */
export function PlzQuickCheck() {
  const [plz, setPlz] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [pending, startTransition] = useTransition();

  const check = () => {
    startTransition(async () => {
      setResult(await checkPlzAction(plz));
    });
  };

  return (
    <div className="rounded-card border border-line bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold">
        Ist Ihre Region im Montagegebiet?
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        Geben Sie Ihre Postleitzahl ein – wir prüfen unverbindlich, ob wir
        Ihnen voraussichtlich einen Montagepartner vermitteln können.
      </p>
      <form
        className="mt-4 flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <div>
          <Label htmlFor="quick-plz">Postleitzahl</Label>
          <Input
            id="quick-plz"
            inputMode="numeric"
            maxLength={5}
            value={plz}
            onChange={(e) => setPlz(e.target.value)}
            placeholder="z. B. 28195"
            className="w-36"
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Prüfe …" : "Prüfen"}
        </Button>
      </form>
      {result && (
        <p
          role="status"
          className={cn(
            "mt-4 rounded-lg px-4 py-3 text-sm",
            result.status === "verfuegbar" && "bg-success-soft text-success",
            result.status === "pruefung_erforderlich" && "bg-warning-soft text-warning",
            result.status === "nicht_verfuegbar" && "bg-tint-soft text-heading",
          )}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
