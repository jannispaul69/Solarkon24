"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Input, Label, Select, Textarea } from "@/components/ui/form";
import {
  createServiceAreaAction,
  updateServiceAreaAction,
  type AdminActionState,
} from "./actions";

export interface AreaValues {
  id: string;
  plzPrefix: string;
  place: string;
  region: string;
  availability: string;
  partnerId: string | null;
  maxTravelDistanceKm: number | null;
  possibleSurcharge: string | null;
  internalNotes: string | null;
  active: boolean;
}

export interface PartnerOption {
  id: string;
  label: string;
}

function Feedback({ state }: { state: AdminActionState }) {
  return (
    <>
      <FieldError message={state.error} />
      {state.info && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-success-soft px-3.5 py-2.5 text-sm text-success"
        >
          <CheckCircle2 size={16} aria-hidden /> {state.info}
        </p>
      )}
    </>
  );
}

function AreaFields({
  values,
  partners,
  idPrefix,
}: {
  values?: AreaValues;
  partners: PartnerOption[];
  idPrefix: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label htmlFor={`${idPrefix}-plzPrefix`}>PLZ-Präfix</Label>
        <Input
          id={`${idPrefix}-plzPrefix`}
          name="plzPrefix"
          required
          inputMode="numeric"
          maxLength={5}
          defaultValue={values?.plzPrefix}
        />
        <FieldHint>
          Der längste passende Treffer gewinnt: „28“ deckt Bremen ab, „2871“ ein
          Teilgebiet davon.
        </FieldHint>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-availability`}>Verfügbarkeit</Label>
        <Select
          id={`${idPrefix}-availability`}
          name="availability"
          defaultValue={values?.availability ?? "pruefung_erforderlich"}
        >
          <option value="verfuegbar">Montage verfügbar</option>
          <option value="pruefung_erforderlich">Individuelle Prüfung</option>
          <option value="nicht_verfuegbar">Nicht verfügbar</option>
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-place`}>Ort / Gebiet</Label>
        <Input id={`${idPrefix}-place`} name="place" required defaultValue={values?.place} />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-region`}>Region</Label>
        <Input id={`${idPrefix}-region`} name="region" required defaultValue={values?.region} />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-partnerId`}>Zuständiger Partner</Label>
        <Select
          id={`${idPrefix}-partnerId`}
          name="partnerId"
          defaultValue={values?.partnerId ?? ""}
        >
          <option value="">Kein Partner zugeordnet</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-maxTravelDistanceKm`}>Max. Anfahrt (km)</Label>
        <Input
          id={`${idPrefix}-maxTravelDistanceKm`}
          name="maxTravelDistanceKm"
          type="number"
          min={0}
          defaultValue={values?.maxTravelDistanceKm ?? ""}
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-possibleSurcharge`}>Mögliche Zusatzkosten</Label>
        <Input
          id={`${idPrefix}-possibleSurcharge`}
          name="possibleSurcharge"
          defaultValue={values?.possibleSurcharge ?? ""}
          placeholder="z. B. Anfahrtspauschale möglich"
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-internalNotes`}>Interne Notizen</Label>
        <Textarea
          id={`${idPrefix}-internalNotes`}
          name="internalNotes"
          className="min-h-20"
          defaultValue={values?.internalNotes ?? ""}
        />
        <FieldHint>Nur intern sichtbar, nie auf der Website.</FieldHint>
      </div>
      <label className="flex items-start gap-2.5 text-sm text-ink sm:col-span-2">
        <input
          type="checkbox"
          name="active"
          defaultChecked={values?.active ?? true}
          className="mt-1"
        />
        <span>Gebiet aktiv (wird bei der PLZ-Prüfung berücksichtigt)</span>
      </label>
    </div>
  );
}

export function AreaEditForm({
  values,
  partners,
}: {
  values: AreaValues;
  partners: PartnerOption[];
}) {
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    updateServiceAreaAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={values.id} />
      <AreaFields values={values} partners={partners} idPrefix={values.id} />
      <Feedback state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Wird gespeichert …" : "Speichern"}
      </Button>
    </form>
  );
}

export function AreaCreateForm({ partners }: { partners: PartnerOption[] }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    createServiceAreaAction,
    {},
  );

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden /> Montagegebiet hinzufügen
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-card border border-line bg-white p-5">
      <h2 className="font-semibold text-heading">Neues Montagegebiet</h2>
      <AreaFields partners={partners} idPrefix="neu" />
      <Feedback state={state} />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Wird angelegt …" : "Anlegen"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Abbrechen
        </Button>
      </div>
    </form>
  );
}
