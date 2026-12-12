import { Bug, ShieldAlert } from "lucide-react";

import { EntityPhoto } from "../../../components/common/EntityPhoto";
import { ModuleLink } from "../../shared/ModuleLink";
import type { M4Disease, M4Phase } from "../types";

function pathogenSummary(disease: M4Disease): string | null {
  if (disease.pathogens.length === 0) {
    return null;
  }

  return disease.pathogens
    .slice(0, 2)
    .map((pathogen) =>
      pathogen.taxon === null
        ? pathogen.label
        : `${pathogen.label} (${pathogen.taxon})`
    )
    .join(" · ");
}

function DiseaseCard({
  disease,
  highlighted,
}: {
  disease: M4Disease;
  highlighted: boolean;
}) {
  const pathogens = pathogenSummary(disease);
  const symptoms = disease.symptoms.slice(0, 3);

  return (
    <li
      id={`penyakit-${disease.id}`}
      className={`card space-y-3 p-4 ${
        highlighted
          ? "border-primary-container ring-2 ring-primary-soft/60"
          : ""
      }`}
    >
      {highlighted && (
        <p className="inline-flex rounded-full bg-primary-container/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
          Dari rekomendasi pengendalian
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-heading text-sm font-bold text-foreground">
            {disease.label}
          </h3>
          {pathogens !== null && (
            <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-5 text-muted">
              <Bug className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
              <span>{pathogens}</span>
            </p>
          )}
        </div>
        <span className="flex shrink-0 flex-wrap gap-2">
          <ModuleLink
            moduleId="m2-identifikasi-patogen"
            to={`/identifikasi-patogen/result?diseaseId=${encodeURIComponent(disease.id)}`}
            className="text-xs font-semibold text-secondary hover:text-primary"
          >
            Lihat patogen
          </ModuleLink>
          <ModuleLink
            moduleId="m5-rekomendasi-pengendalian"
            to={`/rekomendasi-pengendalian/result?diseaseId=${encodeURIComponent(disease.id)}`}
            className="text-xs font-semibold text-secondary hover:text-primary"
          >
            Pengendalian
          </ModuleLink>
        </span>
      </div>

      {disease.description && (
        <p className="line-clamp-3 text-xs leading-5 text-muted">
          {disease.description}
        </p>
      )}

      {disease.severity && (
        <p className="flex items-start gap-1.5 rounded-xl border border-warning/15 bg-warning/5 p-2.5 text-[11px] leading-5 text-warning">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Dampak: </strong>
            {disease.severity}
          </span>
        </p>
      )}

      {symptoms.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            Gejala utama
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {symptoms.map((symptom) => (
              <li
                key={symptom.id}
                className="flex items-start gap-2 text-[11px] leading-5 text-muted"
              >
                <EntityPhoto
                  image={symptom.image}
                  alt={`Gejala ${symptom.label}`}
                  className="h-11 w-11 shrink-0"
                  rounded="rounded-lg"
                  fallback={<Bug className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <span className="min-w-0">
                  <span className="font-medium text-foreground">
                    {symptom.label}
                  </span>
                  {symptom.definition && (
                    <span className="block">{symptom.definition}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function PhaseDiseaseList({
  phase,
  highlightDiseaseId = null,
}: {
  phase: M4Phase;
  highlightDiseaseId?: string | null;
}) {
  if (phase.diseases.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-surface-low p-4 text-sm text-muted">
        Belum ada penyakit terverifikasi yang tercatat menyerang fase ini.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {phase.diseases.map((disease) => (
        <DiseaseCard
          disease={disease}
          key={disease.id}
          highlighted={
            highlightDiseaseId === disease.id ||
            highlightDiseaseId === disease.iri
          }
        />
      ))}
    </ul>
  );
}
