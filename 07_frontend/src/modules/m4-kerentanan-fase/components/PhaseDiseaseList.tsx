import { ModuleLink } from "../../shared/ModuleLink";
import type { M4Phase } from "../types";

export function PhaseDiseaseList({ phase }: { phase: M4Phase }) {
  if (phase.diseases.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-surface-low p-4 text-sm text-muted">
        Belum ada penyakit yang tercatat menyerang fase ini.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {phase.diseases.map((disease) => (
        <li
          key={disease.id}
          className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="font-heading text-sm font-bold text-foreground">
            {disease.label}
          </span>
          <span className="flex flex-wrap gap-2">
            <ModuleLink
              moduleId="m2-identifikasi-patogen"
              to={`/identifikasi-patogen?diseaseId=${encodeURIComponent(disease.id)}`}
              className="text-xs font-semibold text-secondary hover:text-primary"
            >
              Lihat patogen
            </ModuleLink>
            <ModuleLink
              moduleId="m5-rekomendasi-pengendalian"
              to={`/rekomendasi-pengendalian?diseaseId=${encodeURIComponent(disease.id)}`}
              className="text-xs font-semibold text-secondary hover:text-primary"
            >
              Pengendalian
            </ModuleLink>
          </span>
        </li>
      ))}
    </ul>
  );
}
