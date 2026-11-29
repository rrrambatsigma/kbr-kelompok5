import { Badge } from "../../../components/common/Badge";
import type { M3Variety, ResistanceStatus } from "../types";

const STATUS_META: Record<
  ResistanceStatus,
  { label: string; tone: "success" | "warning" | "danger" | "neutral" }
> = {
  tahan: { label: "Tahan", tone: "success" },
  rentan: { label: "Rentan", tone: "danger" },
  tidak_tercatat: { label: "Tidak tercatat", tone: "neutral" },
};

export function VarietyCard({
  variety,
  selected = false,
}: {
  variety: M3Variety;
  selected?: boolean;
}) {
  const status = STATUS_META[variety.resistance];

  return (
    <article
      className={`card space-y-3 p-5 ${
        selected ? "border-primary-container ring-2 ring-primary-soft/60" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-bold text-foreground">
            {variety.label}
          </h3>
          {selected && (
            <p className="mt-0.5 text-[11px] font-semibold text-secondary">
              Varietas yang dipilih
            </p>
          )}
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>

      {variety.resistantTo.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Tahan terhadap
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {variety.resistantTo.map((disease) => (
              <Badge key={disease.id} tone="success">
                {disease.label}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {variety.susceptibleTo.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Rentan terhadap
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {variety.susceptibleTo.map((disease) => (
              <Badge key={disease.id} tone="danger">
                {disease.label}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {variety.comment !== null && (
        <p className="text-xs leading-5 text-muted">{variety.comment}</p>
      )}

      {variety.evidence.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Bukti sumber
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {variety.evidence.map((evidence) => (
              <li
                key={evidence.iri}
                className="rounded-xl bg-surface-low p-2.5 text-xs leading-5 text-muted"
              >
                {evidence.quote ?? "Kutipan tidak tersedia."}
                {(evidence.document !== null || evidence.page !== null) && (
                  <span className="mt-1 block text-[10px] text-muted">
                    {[evidence.document, evidence.page]
                      .filter((value): value is string => value !== null)
                      .join(" · ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
