import { Badge } from "../../../components/common/Badge";
import { ModuleLink } from "../../shared/ModuleLink";
import type { M2Pathogen } from "../types";

export function PathogenCard({ pathogen }: { pathogen: M2Pathogen }) {
  const title = pathogen.scientificName ?? pathogen.label;

  return (
    <article className="card space-y-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-heading text-base font-bold text-foreground">
            {title}
          </h3>
          {pathogen.label !== title && (
            <p className="mt-0.5 text-xs text-muted">{pathogen.label}</p>
          )}
        </div>
        <Badge tone="success">{pathogen.taxon ?? "Patogen"}</Badge>
      </div>

      {pathogen.relatedDiseases.length > 0 && (
        <div>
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

      <ModuleLink
        moduleId="m6-eksplorasi-patogen"
        to={`/eksplorasi-patogen?pathogenId=${encodeURIComponent(pathogen.id)}`}
        className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
      >
        Buka profil patogen
      </ModuleLink>
    </article>
  );
}
