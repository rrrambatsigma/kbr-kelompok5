import type { M2Plant } from "../types";

export function HostPlantList({ plants }: { plants: M2Plant[] }) {
  if (plants.length === 0) {
    return <p className="text-sm text-muted">Tanaman inang belum tercatat.</p>;
  }

  return (
    <ul className="space-y-2">
      {plants.map((plant) => (
        <li
          key={plant.id}
          className="rounded-xl border border-border bg-surface-low p-3"
        >
          <p className="text-sm font-semibold text-foreground">{plant.label}</p>
          {plant.scientificName !== null && (
            <p className="mt-0.5 text-xs italic text-secondary">
              {plant.scientificName}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
