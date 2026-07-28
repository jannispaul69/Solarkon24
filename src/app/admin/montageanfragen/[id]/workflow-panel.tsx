"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Label, Select, Textarea } from "@/components/ui/form";
import {
  installationStatusLabels,
  type InstallationRequestStatus,
} from "@/types/records";
import { assignPartner, transmitToPartner, updateRequestStatus } from "../actions";

interface PartnerOption {
  id: string;
  label: string;
}

export function WorkflowPanel({
  requestId,
  currentStatus,
  partners,
  hasReferralConsent,
  hasPartner,
}: {
  requestId: string;
  currentStatus: InstallationRequestStatus;
  partners: PartnerOption[];
  hasReferralConsent: boolean;
  hasPartner: boolean;
}) {
  const [status, setStatus] = useState<InstallationRequestStatus>(currentStatus);
  const [note, setNote] = useState("");
  const [partnerId, setPartnerId] = useState(partners[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        setMessage(okMsg);
        setNote("");
      } else {
        setError(result.error ?? "Unbekannter Fehler.");
      }
    });
  };

  return (
    <div className="space-y-6 rounded-card border border-line bg-white p-5">
      <div>
        <h2 className="font-semibold text-heading">Status ändern</h2>
        <div className="mt-3 space-y-3">
          <div>
            <Label htmlFor="wf-status">Neuer Status</Label>
            <Select
              id="wf-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as InstallationRequestStatus)}
            >
              {Object.entries(installationStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="wf-note">Interne Notiz / Kundeninfo</Label>
            <Textarea
              id="wf-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-20"
              placeholder="Wird protokolliert und bei einigen Status-Wechseln an den Kunden gemailt."
            />
          </div>
          <Button
            onClick={() =>
              run(() => updateRequestStatus(requestId, status, note), "Status aktualisiert.")
            }
            disabled={pending}
          >
            Status speichern
          </Button>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h2 className="font-semibold text-heading">Montagepartner zuordnen</h2>
        <div className="mt-3 space-y-3">
          <div>
            <Label htmlFor="wf-partner">Partner</Label>
            <Select
              id="wf-partner"
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
            >
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="outline"
            onClick={() =>
              run(() => assignPartner(requestId, partnerId), "Partner zugeordnet.")
            }
            disabled={pending || partners.length === 0}
          >
            Partner zuordnen
          </Button>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h2 className="font-semibold text-heading">Datenweitergabe</h2>
        <p className="mt-2 text-sm text-muted">
          {hasReferralConsent
            ? "Die Einwilligung zur Datenweitergabe liegt vor."
            : "Die Einwilligung zur Datenweitergabe liegt NICHT vor – eine Übermittlung ist gesperrt."}
        </p>
        <Button
          className="mt-3"
          onClick={() =>
            run(() => transmitToPartner(requestId), "Anfrage an Partner übermittelt.")
          }
          disabled={pending || !hasReferralConsent || !hasPartner}
        >
          An Montagepartner übermitteln
        </Button>
      </div>

      <FieldError message={error ?? undefined} />
      {message && (
        <p role="status" className="rounded-lg bg-success-soft px-3.5 py-2.5 text-sm text-success">
          {message}
        </p>
      )}
    </div>
  );
}
