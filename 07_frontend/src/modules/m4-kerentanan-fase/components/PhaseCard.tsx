import { CalendarRange } from "lucide-react";

import { Badge } from "../../../components/common/Badge";
import { phaseWindowLabel } from "../format";
import type { M4Phase } from "../types";

export function PhaseCard({
  phase,
  selected,
  onSelect,
}: {
  phase: M4Phase;
  selected: boolean;
  onSelect?: () => void;
}) {
  const windowLabel = phaseWindowLabel(phase);
  const interactive = onSelect !== undefined;

  const content = (
    <>
      <div className="flex w-full items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-secondary">
            <CalendarRange className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block font-heading text-sm font-bold text-foreground">
              {phase.label}
            </span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-muted">
              {windowLabel ?? "Rentang umur belum tersedia"}
            </span>
          </div>
        </div>
        <Badge tone={phase.diseaseCount > 0 ? "success" : "neutral"}>
          {phase.diseaseCount}
        </Badge>
      </div>

      {phase.description && (
        <span className="line-clamp-2 text-[11px] leading-5 text-muted">
          {phase.description}
        </span>
      )}

      <span className="text-[11px] leading-5 text-muted">
        {phase.diseaseCount === 0
          ? "Belum ada penyakit tertaut"
          : `${phase.diseaseCount} penyakit pada fase ini`}
      </span>

      {phase.diseases.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {phase.diseases.slice(0, 3).map((disease) => (
            <span
              key={disease.id}
              className="rounded-lg bg-surface-low px-2 py-1 text-[10px] font-medium text-secondary"
            >
              {disease.label}
            </span>
          ))}
          {phase.diseases.length > 3 && (
            <span className="rounded-lg bg-surface-low px-2 py-1 text-[10px] font-medium text-muted">
              +{phase.diseases.length - 3}
            </span>
          )}
        </span>
      )}
    </>
  );

  const className = `${
    interactive ? "card-interactive" : "card"
  } flex flex-col items-start gap-3 p-4 text-left ${
    selected ? "border-primary-container ring-2 ring-primary-soft/60" : ""
  }`;

  if (!interactive) {
    return (
      <div className={className} aria-current={selected ? "step" : undefined}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={className}
    >
      {content}
    </button>
  );
}
