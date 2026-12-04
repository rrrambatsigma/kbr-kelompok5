import { FlaskConical, Leaf, ShieldCheck, Sprout } from "lucide-react";

import { SectionHeader } from "../../shared/SectionHeader";
import { ControlCard } from "./ControlCard";
import type { M5Control } from "../types";

function groupIcon(label: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("kultur")) {
    return Sprout;
  }
  if (normalized.includes("biolog")) {
    return Leaf;
  }
  if (normalized.includes("kimia")) {
    return FlaskConical;
  }
  return ShieldCheck;
}

export function ControlGroup({
  label,
  controls,
}: {
  label: string;
  controls: M5Control[];
}) {
  return (
    <section className="space-y-3">
      <SectionHeader
        icon={groupIcon(label)}
        title={label}
        count={`${controls.length} aksi`}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {controls.map((control) => (
          <ControlCard key={control.iri} control={control} />
        ))}
      </div>
    </section>
  );
}
