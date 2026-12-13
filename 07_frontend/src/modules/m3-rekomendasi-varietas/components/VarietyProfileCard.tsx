import type { M3EnvironmentRisk, M3Variety } from "../types";

function matchesEntity(
  left: { id: string; iri: string },
  right: { id: string; iri: string }
): boolean {
  return left.id === right.id || left.iri === right.iri;
}

export function VarietyProfileCard({
  variety,
  rank,
  riskDiseases = [],
}: {
  variety: M3Variety;
  rank: number;
  riskDiseases?: M3EnvironmentRisk[];
}) {
  const characteristics = variety.characteristics.filter(
    (item) =>
      item.id !== "ketahananPenyakit" && item.status === "recorded"
  );

  const riskResistant = riskDiseases.filter((disease) =>
    variety.resistantTo.some((item) => matchesEntity(item, disease))
  );
  const riskSusceptible = riskDiseases.filter(
    (disease) =>
      !riskResistant.some((item) => matchesEntity(item, disease)) &&
      variety.susceptibleTo.some((item) => matchesEntity(item, disease))
  );
  const riskUnknownLabels = riskDiseases
    .filter(
      (disease) =>
        !riskResistant.some((item) => matchesEntity(item, disease)) &&
        !riskSusceptible.some((item) => matchesEntity(item, disease))
    )
    .map((disease) => disease.label);
  const riskUnknown = riskUnknownLabels.length;

  return (
    <article className="card flex h-full flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-low font-mono text-xs font-bold text-primary">
          {rank}
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-base font-bold text-foreground">
            {variety.label}
          </h3>
          <p className="mt-1 text-[10px] leading-4 text-muted">
            Kartu ini hanya menjelaskan alasan peringkat. Input lingkungan dan
            budidaya ditampilkan sekali di Ringkasan input.
          </p>
        </div>
      </div>

      {variety.recommendationReasons.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            Mengapa direkomendasikan
          </p>
          <ul className="mt-1 space-y-1.5">
            {variety.recommendationReasons.map((reason) => (
              <li
                key={reason.id}
                className="flex items-start gap-2 text-[11px] leading-5"
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    reason.tone === "positive"
                      ? "bg-secondary"
                      : reason.tone === "warning"
                        ? "bg-warning"
                        : "bg-muted"
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="font-semibold text-foreground">
                    {reason.label}:{" "}
                  </span>
                  <span className="text-muted">{reason.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {characteristics.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {characteristics.map((characteristic) => (
            <div
              key={characteristic.id}
              className="rounded-xl bg-surface-low p-2.5"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                {characteristic.label}
              </p>
              <p className="mt-1 text-xs leading-5 text-foreground">
                {characteristic.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {riskDiseases.length > 0 && (
        <div className="rounded-xl border border-border bg-surface-low/40 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            Ketahanan terhadap penyakit risiko lingkungan
          </p>
          <p className="mt-1 text-xs leading-5 text-foreground">
            {riskResistant.length} tahan, {riskSusceptible.length} rentan,{" "}
            {riskUnknown} belum tercatat
          </p>
          {riskResistant.length > 0 && (
            <p className="mt-1 text-[11px] leading-5 text-secondary">
              Tahan: {riskResistant.map((disease) => disease.label).join(", ")}
            </p>
          )}
          {riskSusceptible.length > 0 && (
            <p className="mt-1 text-[11px] leading-5 text-warning">
              Rentan:{" "}
              {riskSusceptible.map((disease) => disease.label).join(", ")}
            </p>
          )}
          {riskUnknown > 0 && (
            <p className="mt-1 text-[11px] leading-5 text-muted">
              Belum tercatat: {riskUnknownLabels.join(", ")}
            </p>
          )}
        </div>
      )}

      {variety.resistantTo.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            Tahan terhadap
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {variety.resistantTo.map((item) => (
              <span
                key={item.iri}
                className="rounded-lg bg-surface-low px-2 py-1 text-[10px] font-medium text-secondary"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {variety.susceptibleTo.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
            Rentan terhadap
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {variety.susceptibleTo.map((item) => (
              <span
                key={item.iri}
                className="rounded-lg bg-warning/10 px-2 py-1 text-[10px] font-medium text-warning"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <details className="rounded-xl border border-border bg-surface-low/40 p-3">
        <summary className="cursor-pointer text-[11px] font-semibold text-secondary">
          Detail & sumber
        </summary>
        {variety.comment !== null && (
          <p className="mt-2 text-[11px] leading-5 text-muted">
            {variety.comment}
          </p>
        )}
        {variety.evidence.length === 0 ? (
          <p className="mt-2 text-[11px] leading-5 text-muted">
            Belum ada kutipan sumber.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {variety.evidence.map((evidence) => {
              const source = [evidence.document, evidence.page]
                .filter((item): item is string => item !== null)
                .join(" · ");
              return (
                <li
                  key={evidence.id}
                  className="rounded-lg bg-white/70 p-2 text-[11px] leading-5"
                >
                  {evidence.quote !== null && (
                    <blockquote className="border-l-2 border-secondary/30 pl-2 italic text-muted">
                      “{evidence.quote}”
                    </blockquote>
                  )}
                  {source !== "" && (
                    <p className="mt-1 text-[10px] text-muted">
                      Sumber: {source}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </details>
    </article>
  );
}
