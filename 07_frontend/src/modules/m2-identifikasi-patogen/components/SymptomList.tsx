import { EntityPhoto } from "../../../components/common/EntityPhoto";
import type { M2Symptom } from "../types";

function groupByPart(symptoms: M2Symptom[]): Array<[string, M2Symptom[]]> {
  const groups = new Map<string, M2Symptom[]>();

  for (const symptom of symptoms) {
    const key = symptom.partLabel ?? "Gejala umum";
    const list = groups.get(key) ?? [];
    list.push(symptom);
    groups.set(key, list);
  }

  return [...groups.entries()].sort(([left], [right]) => {
    if (left === "Gejala umum") {
      return 1;
    }
    if (right === "Gejala umum") {
      return -1;
    }
    return left.localeCompare(right, "id");
  });
}

export function SymptomList({ symptoms }: { symptoms: M2Symptom[] }) {
  if (symptoms.length === 0) {
    return (
      <p className="text-sm text-muted">
        Gejala belum tercatat untuk penyakit ini.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {groupByPart(symptoms).map(([part, items]) => (
        <div key={part}>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {part} · {items.length} gejala
          </p>
          <ul className="mt-2 space-y-1.5">
            {items.map((symptom) => (
              <li
                key={symptom.id}
                className="flex items-start gap-2.5 text-sm leading-6 text-muted"
              >
                <EntityPhoto
                  image={symptom.image}
                  alt={`Gejala ${symptom.label}`}
                  className="h-11 w-11 shrink-0"
                  rounded="rounded-lg"
                  fallback={<span className="mt-2 h-1.5 w-1.5 rounded-full bg-secondary" />}
                />
                <span className="min-w-0">
                  <span className="block">
                    {symptom.label}
                    {symptom.code !== null && (
                      <span className="ml-2 rounded bg-surface-low px-1.5 py-0.5 font-mono text-[10px] text-muted">
                        {symptom.code}
                      </span>
                    )}
                  </span>
                  {symptom.definition && (
                    <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                      {symptom.definition}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
