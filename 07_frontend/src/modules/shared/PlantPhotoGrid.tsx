import { Check, Leaf } from "lucide-react";

import { EntityPhoto } from "../../components/common/EntityPhoto";
import type { Plant } from "../../types/api";

export function PlantPhotoGrid({
  plants,
  selectedId,
  onSelect,
  includeAll = false,
  allLabel = "Semua tanaman",
  allDescription = "Tampilkan semua penyakit dari seluruh komoditas.",
}: {
  plants: Plant[];
  selectedId: string | null;
  onSelect: (plant: Plant | null) => void;
  includeAll?: boolean;
  allLabel?: string;
  allDescription?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {includeAll && (
        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-pressed={selectedId === null}
          className={`card flex min-h-44 flex-col items-start justify-between gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-secondary/50 ${
            selectedId === null
              ? "border-primary-container ring-2 ring-primary-soft/60"
              : ""
          }`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-low text-primary">
            <Leaf className="h-6 w-6" aria-hidden="true" />
          </span>
          <span>
            <span className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
              {selectedId === null && (
                <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
              )}
              {allLabel}
            </span>
            <span className="mt-1 block text-[11px] leading-5 text-muted">
              {allDescription}
            </span>
          </span>
        </button>
      )}

      {plants.map((plant) => {
        const selected = plant.id === selectedId;
        return (
          <button
            key={plant.id}
            type="button"
            onClick={() => onSelect(plant)}
            aria-pressed={selected}
            className={`card flex h-full flex-col items-start gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-secondary/50 ${
              selected
                ? "border-primary-container ring-2 ring-primary-soft/60"
                : ""
            }`}
          >
            <EntityPhoto
              image={plant.image}
              alt={`Tanaman ${plant.label}`}
              className="h-36 w-full"
              rounded="rounded-2xl"
              showCredit
              linkCredit={false}
              fallback={<Leaf className="h-7 w-7" aria-hidden="true" />}
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-heading text-base font-bold text-foreground">
                {selected && (
                  <Check className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                )}
                {plant.label}
              </span>
              {plant.scientificName !== null && (
                <span className="mt-1 block text-xs italic text-muted">
                  {plant.scientificName}
                </span>
              )}
              <span className="mt-2 block text-[11px] text-muted">
                {plant.diseaseCount} penyakit tercatat
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
