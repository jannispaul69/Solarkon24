"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { shopConfig } from "@/config/shop";
import {
  installationRequestSchema,
  photoCategories,
  type InstallationRequestInput,
} from "@/lib/installation/schema";
import {
  createInstallationRequest,
  type InstallationRequestState,
} from "./actions";

export function InstallationRequestForm({ presetPlz }: { presetPlz?: string }) {
  const [serverState, setServerState] = useState<InstallationRequestState | null>(null);
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InstallationRequestInput>({
    resolver: zodResolver(installationRequestSchema),
    defaultValues: {
      plz: presetPlz ?? "",
      consentContact: false,
      consentReferral: false,
    },
  });

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // Read the form element from the event instead of a ref so no ref is
    // captured during render (react-hooks/refs).
    const form = event.currentTarget;
    void handleSubmit(() => {
      const formData = new FormData(form);
      startTransition(async () => {
        const result = await createInstallationRequest(formData);
        setServerState(result);
        if (result.ok) {
          window.scrollTo({ top: 0 });
        }
      });
    })(event);
  };

  if (serverState?.ok) {
    return (
      <div className="rounded-card border border-line bg-white p-8 text-center">
        <CheckCircle2 size={48} aria-hidden className="mx-auto text-success" />
        <h3 className="mt-4 text-xl font-semibold">
          Vielen Dank für Ihre Montageanfrage!
        </h3>
        <p className="mt-3 text-muted">
          Ihre Anfragenummer:{" "}
          <span className="font-medium text-heading">{serverState.requestId}</span>
        </p>
        {serverState.statusMessage && (
          <p className="mx-auto mt-4 max-w-xl rounded-lg bg-tint-soft px-4 py-3 text-sm text-heading">
            {serverState.statusMessage}
          </p>
        )}
        <p className="mt-4 text-sm text-muted">
          Wir haben Ihnen eine Bestätigung per E-Mail gesendet und melden uns
          zeitnah mit den nächsten Schritten.
        </p>
      </div>
    );
  }

  const err = (key: keyof InstallationRequestInput): string | undefined =>
    errors[key]?.message ?? serverState?.fieldErrors?.[key];

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-heading">Ihre Kontaktdaten</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="firstName">Vorname *</Label>
            <Input id="firstName" autoComplete="given-name" {...register("firstName")} />
            <FieldError message={err("firstName")} />
          </div>
          <div>
            <Label htmlFor="lastName">Nachname *</Label>
            <Input id="lastName" autoComplete="family-name" {...register("lastName")} />
            <FieldError message={err("lastName")} />
          </div>
          <div>
            <Label htmlFor="email">E-Mail-Adresse *</Label>
            <Input id="email" type="email" autoComplete="email" {...register("email")} />
            <FieldError message={err("email")} />
          </div>
          <div>
            <Label htmlFor="phone">Telefonnummer *</Label>
            <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
            <FieldError message={err("phone")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-heading">Installationsort</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="street">Straße und Hausnummer *</Label>
            <Input id="street" autoComplete="street-address" {...register("street")} />
            <FieldError message={err("street")} />
          </div>
          <div>
            <Label htmlFor="plz">Postleitzahl *</Label>
            <Input id="plz" inputMode="numeric" maxLength={5} autoComplete="postal-code" {...register("plz")} />
            <FieldError message={err("plz")} />
          </div>
          <div>
            <Label htmlFor="city">Ort *</Label>
            <Input id="city" autoComplete="address-level2" {...register("city")} />
            <FieldError message={err("city")} />
          </div>
          <div>
            <Label htmlFor="objectType">Objektart *</Label>
            <Select id="objectType" defaultValue="" {...register("objectType")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="einfamilienhaus">Einfamilienhaus</option>
              <option value="mehrfamilienhaus">Mehrfamilienhaus</option>
              <option value="wohnung">Wohnung</option>
              <option value="gewerbe">Gewerbeobjekt</option>
              <option value="anderes">Anderes</option>
            </Select>
            <FieldError message={err("objectType")} />
          </div>
          <div>
            <Label htmlFor="ownership">Eigentumsverhältnis *</Label>
            <Select id="ownership" defaultValue="" {...register("ownership")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="eigentum">Eigentum</option>
              <option value="miete">Miete</option>
              <option value="weg">Eigentumswohnung (WEG)</option>
              <option value="anderes">Anderes</option>
            </Select>
            <FieldError message={err("ownership")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-heading">Ihr Projekt</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="placement">Montageort *</Label>
            <Select id="placement" defaultValue="" {...register("placement")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="balkon">Balkon</option>
              <option value="fassade">Fassade</option>
              <option value="flachdach">Flachdach</option>
              <option value="schraegdach">Schrägdach</option>
              <option value="garage">Garage</option>
              <option value="terrasse">Terrasse</option>
              <option value="garten">Garten</option>
            </Select>
            <FieldError message={err("placement")} />
          </div>
          <div>
            <Label htmlFor="desiredSystem">Gewünschtes System *</Label>
            <Input
              id="desiredSystem"
              placeholder="z. B. Balkonkraftwerk-Set 800"
              {...register("desiredSystem")}
            />
            <FieldError message={err("desiredSystem")} />
          </div>
          <div>
            <Label htmlFor="orderedProduct">Bereits bestelltes Produkt</Label>
            <Input id="orderedProduct" {...register("orderedProduct")} />
          </div>
          <div>
            <Label htmlFor="orderNumber">Bestellnummer (falls vorhanden)</Label>
            <Input id="orderNumber" placeholder="z. B. SK-…" {...register("orderNumber")} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="existingComponents">Vorhandene Komponenten</Label>
            <Textarea
              id="existingComponents"
              placeholder="z. B. bereits vorhandene Module, Halterungen oder Wechselrichter"
              {...register("existingComponents")}
            />
          </div>
          <div>
            <Label htmlFor="railingType">Art des Balkons / Geländers</Label>
            <Select id="railingType" defaultValue="" {...register("railingType")}>
              <option value="">Bitte wählen (optional)</option>
              <option value="rund">Rundes Geländer</option>
              <option value="eckig">Eckiges Geländer</option>
              <option value="gitter">Gitterstab-Geländer</option>
              <option value="beton">Betonbrüstung</option>
              <option value="glas">Glasbrüstung</option>
              <option value="unbekannt">Weiß ich nicht</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="mountingHeight">Ungefähre Montagehöhe *</Label>
            <Select id="mountingHeight" defaultValue="" {...register("mountingHeight")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="eg">Erdgeschoss / ebenerdig</option>
              <option value="og1_2">1.–2. Obergeschoss</option>
              <option value="og3_plus">3. Obergeschoss oder höher</option>
              <option value="unbekannt">Weiß ich nicht</option>
            </Select>
            <FieldError message={err("mountingHeight")} />
          </div>
          <div>
            <Label htmlFor="powerOutlet">Stromanschluss am Montageort vorhanden? *</Label>
            <Select id="powerOutlet" defaultValue="" {...register("powerOutlet")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="ja">Ja</option>
              <option value="nein">Nein</option>
              <option value="unbekannt">Weiß ich nicht</option>
            </Select>
            <FieldError message={err("powerOutlet")} />
          </div>
          <div>
            <Label htmlFor="preferredPeriod">Gewünschter Zeitraum</Label>
            <Input
              id="preferredPeriod"
              placeholder="z. B. ab September, flexibel"
              {...register("preferredPeriod")}
            />
          </div>
          <div>
            <Label htmlFor="contactPreference">Bevorzugte Kontaktart *</Label>
            <Select id="contactPreference" defaultValue="" {...register("contactPreference")}>
              <option value="" disabled>Bitte wählen</option>
              <option value="email">E-Mail</option>
              <option value="telefon">Telefon</option>
            </Select>
            <FieldError message={err("contactPreference")} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="message">Ihre Nachricht</Label>
            <Textarea
              id="message"
              placeholder="Alles, was wir über Ihr Projekt wissen sollten."
              {...register("message")}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-heading">Fotos (optional)</legend>
        <p className="text-sm text-muted">
          Fotos helfen dem Montagepartner, Ihre Situation realistisch
          einzuschätzen. Erlaubt sind JPG, PNG, WebP und HEIC bis 8 MB pro
          Datei.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {photoCategories.map((cat) => (
            <div key={cat.id}>
              <Label htmlFor={`photo_${cat.id}`}>{cat.label}</Label>
              <input
                id={`photo_${cat.id}`}
                name={`photo_${cat.id}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-tint file:px-3 file:py-2 file:text-sm file:font-medium file:text-heading hover:file:bg-tint/70"
              />
              <FieldHint>{cat.hint}</FieldHint>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-semibold text-heading">Einwilligungen</legend>
        <label className="flex items-start gap-2.5 text-sm text-ink">
          <input type="checkbox" className="mt-1" {...register("consentContact")} />
          <span>
            Ich willige ein, dass {shopConfig.name} mich zur Bearbeitung meiner
            Montageanfrage per E-Mail oder Telefon kontaktieren darf. *
          </span>
        </label>
        <FieldError message={err("consentContact")} />
        <label className="flex items-start gap-2.5 text-sm text-ink">
          <input type="checkbox" className="mt-1" {...register("consentReferral")} />
          <span>{shopConfig.consent.partnerReferral.text}</span>
        </label>
        <FieldHint>
          Ohne diese Einwilligung prüfen wir Ihre Anfrage zunächst intern und
          holen die Einwilligung vor einer Weitergabe gesondert ein.
        </FieldHint>
      </fieldset>

      {serverState?.error && (
        <p role="alert" className="rounded-lg bg-error-soft px-4 py-3 text-sm text-error">
          {serverState.error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Anfrage wird gesendet …" : "Montageanfrage senden"}
      </Button>
      <p className="text-xs text-muted">
        * Pflichtfelder. Hinweise zur Verarbeitung Ihrer Daten finden Sie in
        unserer <a href="/datenschutz" className="underline">Datenschutzerklärung</a>.
      </p>
    </form>
  );
}
