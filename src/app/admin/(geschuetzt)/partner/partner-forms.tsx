"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Input, Label, Select, Textarea } from "@/components/ui/form";
import {
  createPartnerAction,
  updatePartnerAction,
  type AdminActionState,
} from "./actions";

export interface PartnerValues {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  website: string | null;
  maxDistanceKm: number;
  capacityNote: string;
  avgResponseTimeDays: number;
  internalQualityRating: number;
  contractStatus: string;
  privacyStatus: string;
  internalNotes: string;
  active: boolean;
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

function PartnerFields({
  values,
  idPrefix,
  withNumber = false,
}: {
  values?: PartnerValues;
  idPrefix: string;
  withNumber?: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-companyName`}>Firmenname</Label>
        <Input
          id={`${idPrefix}-companyName`}
          name="companyName"
          required
          defaultValue={values?.companyName}
        />
      </div>
      {withNumber && (
        <div>
          <Label htmlFor={`${idPrefix}-partnerNumber`}>Partnernummer</Label>
          <Input
            id={`${idPrefix}-partnerNumber`}
            name="partnerNumber"
            required
            placeholder="z. B. SK-P-0003"
          />
        </div>
      )}
      <div>
        <Label htmlFor={`${idPrefix}-contactPerson`}>Ansprechpartner</Label>
        <Input
          id={`${idPrefix}-contactPerson`}
          name="contactPerson"
          defaultValue={values?.contactPerson}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-email`}>E-Mail-Adresse</Label>
        <Input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          required
          defaultValue={values?.email}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-phone`}>Telefonnummer</Label>
        <Input id={`${idPrefix}-phone`} name="phone" defaultValue={values?.phone} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-address`}>Anschrift</Label>
        <Input id={`${idPrefix}-address`} name="address" defaultValue={values?.address} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-website`}>Website</Label>
        <Input
          id={`${idPrefix}-website`}
          name="website"
          defaultValue={values?.website ?? ""}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-maxDistanceKm`}>Max. Entfernung (km)</Label>
        <Input
          id={`${idPrefix}-maxDistanceKm`}
          name="maxDistanceKm"
          type="number"
          min={0}
          defaultValue={values?.maxDistanceKm ?? ""}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-avgResponseTimeDays`}>
          Reaktionszeit (Werktage)
        </Label>
        <Input
          id={`${idPrefix}-avgResponseTimeDays`}
          name="avgResponseTimeDays"
          type="number"
          min={0}
          defaultValue={values?.avgResponseTimeDays ?? ""}
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-capacityNote`}>Kapazität</Label>
        <Input
          id={`${idPrefix}-capacityNote`}
          name="capacityNote"
          defaultValue={values?.capacityNote}
          placeholder="z. B. ca. 4 Montagen pro Woche"
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-contractStatus`}>Vertragsstatus</Label>
        <Select
          id={`${idPrefix}-contractStatus`}
          name="contractStatus"
          defaultValue={values?.contractStatus ?? "in_pruefung"}
        >
          <option value="aktiv">Aktiv</option>
          <option value="in_pruefung">In Prüfung</option>
          <option value="beendet">Beendet</option>
        </Select>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-privacyStatus`}>Datenschutzstatus</Label>
        <Select
          id={`${idPrefix}-privacyStatus`}
          name="privacyStatus"
          defaultValue={values?.privacyStatus ?? "in_klaerung"}
        >
          <option value="av_vertrag_liegt_vor">AV-Vertrag liegt vor</option>
          <option value="in_klaerung">In Klärung</option>
        </Select>
        <FieldHint>
          Ohne AV-Vertrag sollten keine Kundendaten übermittelt werden.
        </FieldHint>
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-internalQualityRating`}>
          Interne Bewertung (1–5)
        </Label>
        <Input
          id={`${idPrefix}-internalQualityRating`}
          name="internalQualityRating"
          type="number"
          min={1}
          max={5}
          defaultValue={values?.internalQualityRating || ""}
        />
        <FieldHint>Nur intern — erscheint nie auf der Website.</FieldHint>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor={`${idPrefix}-internalNotes`}>Interne Notizen</Label>
        <Textarea
          id={`${idPrefix}-internalNotes`}
          name="internalNotes"
          className="min-h-20"
          defaultValue={values?.internalNotes}
        />
      </div>
      <label className="flex items-start gap-2.5 text-sm text-ink sm:col-span-2">
        <input
          type="checkbox"
          name="active"
          defaultChecked={values?.active ?? true}
          className="mt-1"
        />
        <span>Partner aktiv (kann Anfragen zugeordnet bekommen)</span>
      </label>
    </div>
  );
}

export function PartnerEditForm({ values }: { values: PartnerValues }) {
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    updatePartnerAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={values.id} />
      <PartnerFields values={values} idPrefix={values.id} />
      <Feedback state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Wird gespeichert …" : "Speichern"}
      </Button>
    </form>
  );
}

export function PartnerCreateForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    createPartnerAction,
    {},
  );

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden /> Montagepartner hinzufügen
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-card border border-line bg-white p-5">
      <h2 className="font-semibold text-heading">Neuer Montagepartner</h2>
      <PartnerFields idPrefix="neu" withNumber />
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
