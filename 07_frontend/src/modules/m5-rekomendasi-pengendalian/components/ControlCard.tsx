import { BookOpen } from "lucide-react";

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
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
        Bukti sumber
      </p>
      {items}
    </div>
  );
}

export function ControlCard({ control }: { control: M5Control }) {
  const primaryType = control.types[0];

  return (
    <article className="card-interactive flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-heading text-sm font-bold leading-5 text-foreground">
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

      <div className="mt-auto">
        {primaryType !== undefined && (
          <span className="mb-2 inline-flex items-center rounded-lg bg-surface-low px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-secondary">
            {primaryType.label}
          </span>
        )}
        <EvidenceList control={control} />
      </div>
    </article>
  );
}
