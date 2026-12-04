import { Bug } from "lucide-react";

import { Badge } from "../../components/common/Badge";
import type { NamedEntity } from "../../types/api";

export interface PathogenCardData {
  id: string;
  label: string;
  scientificName: string | null;
  taxon: string | null;
  relatedDiseases: NamedEntity[];
}

export function PathogenCard({ pathogen }: { pathogen: PathogenCardData }) {
  const title = pathogen.scientificName ?? pathogen.label;

  return (
    <article className="card-interactive flex h-full flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-low text-secondary">
            <Bug className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-heading text-base font-bold italic text-foreground">
              {title}
            </h3>
            {pathogen.label !== title && (
              <p className="mt-0.5 text-xs text-muted">{pathogen.label}</p>
            )}
          </div>
        </div>
        <Badge tone="success">{pathogen.taxon ?? "Patogen"}</Badge>
      </div>

      {pathogen.relatedDiseases.length > 0 && (
        <div className="mt-auto">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Penyakit terkait
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {pathogen.relatedDiseases.map((disease) => (
              <Badge key={disease.id} tone="neutral">
                {disease.label}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
