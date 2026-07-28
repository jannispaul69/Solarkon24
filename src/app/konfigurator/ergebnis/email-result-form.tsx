"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form";
import { emailConfiguratorResult, type EmailResultState } from "./actions";

export function EmailResultForm({ summary }: { summary: string }) {
  const [state, formAction, pending] = useActionState<EmailResultState, FormData>(
    emailConfiguratorResult,
    { ok: false },
  );

  if (state.ok) {
    return (
      <p role="status" className="rounded-lg bg-success-soft px-4 py-3 text-sm text-success">
        Vielen Dank! Wir haben Ihnen das Ergebnis per E-Mail gesendet.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="summary" value={summary} />
      {/* Honeypot — invisible for humans, filled by bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="er-name">Name</Label>
          <Input id="er-name" name="name" required autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="er-email">E-Mail-Adresse</Label>
          <Input id="er-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <label className="flex items-start gap-2 text-sm text-ink">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          Ich willige ein, dass Solarkon24 mir das Konfigurationsergebnis per
          E-Mail zusendet und mich bei Rückfragen kontaktieren darf.
        </span>
      </label>
      <FieldError message={state.error} />
      <Button type="submit" disabled={pending}>
        {pending ? "Wird gesendet …" : "Ergebnis per E-Mail erhalten"}
      </Button>
    </form>
  );
}
