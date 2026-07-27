"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form";
import { adminLogin, type LoginState } from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    adminLogin,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="admin-password">Passwort</Label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      <FieldError message={state.error} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Anmeldung …" : "Anmelden"}
      </Button>
    </form>
  );
}
