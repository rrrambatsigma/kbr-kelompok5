import type { M3Variety } from "../types";

export function VarietyProfileCard({
  variety,
  rank,
}: {
  variety: M3Variety;
  rank: number;
}) {
  const characteristics = variety.characteristics.filter(
    (item) =>
      item.id !== "ketahananPenyakit" && item.status === "recorded"
  );

  return (
    <article className="card flex h-full flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-low font-mono text-xs font-bold text-primary">
          {rank}
        </span>
        <h3 className="font-heading text-base font-bold text-foreground">
          {variety.label}
        </h3>
      </div>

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

      {(variety.environment.length > 0 || variety.practices.length > 0) && (
        <div className="space-y-2">
          {variety.environment.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Kondisi lingkungan dipilih
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {variety.environment.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-lg bg-surface-low px-2 py-1 text-[10px] font-medium text-secondary"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}
          {variety.practices.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Teknik budidaya dipilih
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {variety.practices.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-lg bg-surface-low px-2 py-1 text-[10px] font-medium text-secondary"
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
