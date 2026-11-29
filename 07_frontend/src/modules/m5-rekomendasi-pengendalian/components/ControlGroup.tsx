import { ControlCard } from "./ControlCard";
import type { M5Control } from "../types";

export function ControlGroup({
  label,
  controls,
}: {
  label: string;
  controls: M5Control[];
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="font-heading text-lg font-bold text-foreground">
          {label}
        </h2>
        <span className="text-xs text-muted">{controls.length} aksi</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {controls.map((control) => (
          <ControlCard key={control.iri} control={control} />
        ))}
      </div>
    </section>
  );
}
