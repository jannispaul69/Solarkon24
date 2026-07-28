"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FieldError,
  FieldHint,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/form";
import { createLead, type LeadFormState } from "./actions";

export function ConsultationForm({
  presetProduct,
  presetSource,
}: {
  presetProduct?: string;
  presetSource?: string;
}) {
  const [state, formAction, pending] = useActionState<LeadFormState, FormData>(
    createLead,
    { ok: false },
  );

  if (state.ok) {
    return (
      <div className="rounded-card border border-line bg-white p-8 text-center">
        <CheckCircle2 size={48} aria-hidden className="mx-auto text-success" />
        <h3 className="mt-4 text-xl font-semibold">
          Vielen Dank für Ihre Anfrage!
        </h3>
        <p className="mt-3 text-muted">
          Wir haben Ihnen eine Bestätigung per E-Mail gesendet und melden uns
          zeitnah bei Ihnen.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <input type="hidden" name="productId" value={presetProduct ?? ""} />
      <input type="hidden" name="source" value={presetSource ?? "beratung"} />

      <div>
        <Label htmlFor="lead-type">Worum geht es? *</Label>
        <Select id="lead-type" name="type" defaultValue="beratung">
          <option value="beratung">Allgemeine Beratung</option>
          <option value="rueckruf">Rückruf anfordern</option>
          <option value="produktfrage">Frage zu einem Produkt</option>
          <option value="verfuegbarkeit">Verfügbarkeitsanfrage</option>
          <option value="termin">Termin buchen</option>
        </Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="lead-name">Name *</Label>
          <Input id="lead-name" name="name" required autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="lead-email">E-Mail-Adresse *</Label>
          <Input id="lead-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <div>
        <Label htmlFor="lead-phone">Telefonnummer</Label>
        <Input id="lead-phone" name="phone" type="tel" autoComplete="tel" />
        <FieldHint>
          Für Rückruf und Terminbuchung benötigen wir Ihre Telefonnummer.
        </FieldHint>
      </div>
      <div>
        <Label htmlFor="lead-message">Ihre Nachricht</Label>
        <Textarea
          id="lead-message"
          name="message"
          placeholder="Beschreiben Sie kurz Ihre Situation oder Frage."
        />
      </div>
      <label className="flex items-start gap-2.5 text-sm text-ink">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>
          Ich willige ein, dass Solarkon24 mich zur Bearbeitung meiner Anfrage
          per E-Mail oder Telefon kontaktieren darf. *
        </span>
      </label>
      <FieldError message={state.error} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Wird gesendet …" : "Anfrage senden"}
      </Button>
      <p className="text-xs text-muted">
        * Pflichtfelder. Hinweise zur Verarbeitung Ihrer Daten finden Sie in
        unserer <a href="/datenschutz" className="underline">Datenschutzerklärung</a>.
      </p>
    </form>
  );
}
