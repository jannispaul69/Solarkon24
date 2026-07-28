"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form";
import type { AuthState } from "@/app/auth/actions";

type Action = (state: AuthState, formData: FormData) => Promise<AuthState>;

/**
 * Rahmen für alle Auth-Formulare: übernimmt Aktionsstatus, Fehler- und
 * Erfolgsmeldungen, damit die Seiten nur noch die Felder liefern.
 */
export function AuthForm({
  action,
  submitLabel,
  pendingLabel,
  children,
  hideOnSuccess = false,
}: {
  action: Action;
  submitLabel: string;
  pendingLabel: string;
  children: React.ReactNode;
  hideOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    {},
  );

  if (hideOnSuccess && state.info) {
    return (
      <p
        role="status"
        className="flex items-start gap-2 rounded-lg bg-success-soft px-4 py-3 text-sm text-success"
      >
        <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0" />
        {state.info}
      </p>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      {children}
      <FieldError message={state.error} />
      {state.info && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg bg-success-soft px-4 py-3 text-sm text-success"
        >
          <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0" />
          {state.info}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
