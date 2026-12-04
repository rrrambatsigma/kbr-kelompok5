import { Check } from "lucide-react";

export interface WizardStep {
  label: string;
  shortLabel?: string;
}

export function WizardProgress({
  steps,
  current,
  onSelect,
}: {
  steps: WizardStep[];
  current: number;
  onSelect?: (index: number) => void;
}) {
  return (
    <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {steps.map((step, index) => {
        const active = index === current;
        const done = index < current;
        const content = (
          <>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                active
                  ? "border-primary-container bg-primary-container text-white"
                  : done
                    ? "border-secondary/30 bg-secondary-container text-[#0b4a2b]"
                    : "border-border bg-surface text-muted"
              }`}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`min-w-0 truncate text-[11px] font-semibold ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              {step.shortLabel ?? step.label}
            </span>
          </>
        );

        return (
          <li key={step.label}>
            {onSelect !== undefined && done ? (
              <button
                type="button"
                onClick={() => onSelect(index)}
                className="flex w-full items-center gap-2 rounded-xl border border-transparent px-2 py-2 text-left hover:bg-surface-low"
              >
                {content}
              </button>
            ) : (
              <span
                className={`flex items-center gap-2 rounded-xl px-2 py-2 ${
                  active ? "bg-surface-low" : ""
                }`}
              >
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
