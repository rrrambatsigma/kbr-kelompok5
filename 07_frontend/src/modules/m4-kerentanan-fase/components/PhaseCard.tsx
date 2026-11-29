import { Badge } from "../../../components/common/Badge";
import type { M4Phase } from "../types";

export function PhaseCard({
  phase,
  selected,
  onSelect,
}: {
  phase: M4Phase;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`card flex flex-col items-start gap-2 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-secondary/50 ${
        selected ? "border-primary-container ring-2 ring-primary-soft/60" : ""
      }`}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span className="font-heading text-sm font-bold text-foreground">
          {phase.label}
        </span>
        <Badge tone={phase.diseaseCount > 0 ? "success" : "neutral"}>
          {phase.diseaseCount}
        </Badge>
      </div>
      <span className="text-[11px] text-muted">
        {phase.diseaseCount === 0
          ? "Belum ada penyakit tertaut"
          : `${phase.diseaseCount} penyakit pada fase ini`}
      </span>
      {phase.diseases.length > 0 && (
        <span className="text-[11px] leading-5 text-muted">
          {phase.diseases
            .slice(0, 3)
            .map((disease) => disease.label)
            .join(", ")}
          {phase.diseases.length > 3
            ? `, +${phase.diseases.length - 3} lainnya`
            : ""}
        </span>
      )}
    </button>
  );
}
