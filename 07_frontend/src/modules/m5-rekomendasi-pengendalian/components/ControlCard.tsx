import { Badge } from "../../../components/common/Badge";
import type { M5Control } from "../types";

function EvidenceList({ control }: { control: M5Control }) {
  if (control.evidence.length === 0) {
    return null;
  }

  const items = (
    <ul className="mt-2 space-y-1.5">
      {control.evidence.map((evidence) => (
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
  );

  if (control.evidence.length > 2) {
    return (
      <details className="rounded-xl border border-border bg-surface-low/40 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-foreground">
          Bukti sumber ({control.evidence.length})
        </summary>
        {items}
      </details>
    );
  }

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        Bukti sumber
      </p>
      {items}
    </div>
  );
}

export function ControlCard({ control }: { control: M5Control }) {
  return (
    <article className="card space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-foreground">
          {control.label}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {control.types.length === 0 ? (
            <Badge tone="neutral">Lainnya</Badge>
          ) : (
            control.types.map((type) => (
              <Badge key={type.id} tone="success">
                {type.label}
              </Badge>
            ))
          )}
        </div>
      </div>

      {control.description !== null ? (
        <p className="text-xs leading-5 text-muted">{control.description}</p>
      ) : (
        <p className="text-xs leading-5 text-warning">
          Deskripsi belum tersedia.
        </p>
      )}

      <EvidenceList control={control} />
    </article>
  );
}
