"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  configuratorQuestions,
  type ConfiguratorQuestion,
} from "@/config/configurator";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/form";
import { cn } from "@/lib/utils";

type Answers = Record<string, string>;

/** Multi-step, mobile-first configurator wizard driven by the central config. */
export function ConfiguratorWizard({ presetPlacement }: { presetPlacement?: string }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(
    presetPlacement ? { placement: presetPlacement } : {},
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [plzValue, setPlzValue] = useState("");
  const [plzError, setPlzError] = useState<string | undefined>();

  const visibleQuestions = useMemo(
    () =>
      configuratorQuestions.filter((q) => {
        if (!q.showIf) return true;
        const answer = answers[q.showIf.questionId];
        return answer !== undefined && q.showIf.values.includes(answer);
      }),
    [answers],
  );

  const question = visibleQuestions[stepIndex];
  const isLast = stepIndex === visibleQuestions.length - 1;
  const progress = Math.round((stepIndex / visibleQuestions.length) * 100);

  const finish = (finalAnswers: Answers) => {
    const params = new URLSearchParams(finalAnswers);
    router.push(`/konfigurator/ergebnis?${params.toString()}`);
  };

  const goNext = (updated: Answers) => {
    // Recompute visibility with the new answers (conditional questions).
    const nextVisible = configuratorQuestions.filter((q) => {
      if (!q.showIf) return true;
      const answer = updated[q.showIf.questionId];
      return answer !== undefined && q.showIf.values.includes(answer);
    });
    const currentIdx = nextVisible.findIndex((q) => q.id === question.id);
    if (currentIdx >= nextVisible.length - 1) {
      finish(updated);
    } else {
      setStepIndex(currentIdx + 1);
    }
  };

  const selectOption = (value: string) => {
    const updated = { ...answers, [question.id]: value };
    setAnswers(updated);
    goNext(updated);
  };

  const submitPlz = () => {
    if (!/^\d{5}$/.test(plzValue.trim())) {
      setPlzError("Bitte geben Sie eine gültige fünfstellige Postleitzahl ein.");
      return;
    }
    setPlzError(undefined);
    const updated = { ...answers, plz: plzValue.trim() };
    setAnswers(updated);
    goNext(updated);
  };

  if (!question) return null;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progress */}
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-tint">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${Math.max(progress, 4)}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted">
        Frage {stepIndex + 1} von {visibleQuestions.length}
      </p>

      <h2 className="mt-6 text-2xl font-semibold">{question.title}</h2>
      {question.help && <p className="mt-2 text-muted">{question.help}</p>}

      <div className="mt-6">
        {question.type === "single" && (
          <OptionList
            question={question}
            selected={answers[question.id]}
            onSelect={selectOption}
          />
        )}

        {question.type === "plz" && (
          <div>
            <Label htmlFor="konfigurator-plz">Postleitzahl</Label>
            <div className="flex gap-2">
              <Input
                id="konfigurator-plz"
                inputMode="numeric"
                maxLength={5}
                value={plzValue}
                onChange={(e) => setPlzValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitPlz()}
                placeholder="z. B. 28195"
                className="max-w-40"
                aria-describedby={plzError ? "plz-error" : undefined}
              />
              <Button onClick={submitPlz}>
                Weiter <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
            <div id="plz-error">
              <FieldError message={plzError} />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
        >
          <ArrowLeft size={16} aria-hidden /> Zurück
        </Button>
        {isLast && question.type !== "plz" && answers[question.id] && (
          <Button onClick={() => finish(answers)}>
            Ergebnis anzeigen <ArrowRight size={16} aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

function OptionList({
  question,
  selected,
  onSelect,
}: {
  question: ConfiguratorQuestion;
  selected: string | undefined;
  onSelect: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={question.title} className="grid gap-3 sm:grid-cols-2">
      {question.options?.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={selected === option.value}
          onClick={() => onSelect(option.value)}
          className={cn(
            "rounded-card border bg-white p-4 text-left transition-colors",
            selected === option.value
              ? "border-primary bg-tint-soft"
              : "border-line hover:border-primary",
          )}
        >
          <span className="block font-medium text-heading">{option.label}</span>
          {option.hint && (
            <span className="mt-1 block text-sm text-muted">{option.hint}</span>
          )}
        </button>
      ))}
    </div>
  );
}
