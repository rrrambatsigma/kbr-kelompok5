import { Check, SearchX } from "lucide-react";
import { useMemo, useState } from "react";

import { SearchInput } from "../../components/common/SearchInput";
import { EmptyState } from "../../components/common/EmptyState";
import type { DiseaseSummary } from "../../types/api";

export function DiseasePhotoList({
  diseases,
  selectedId,
  onSelect,
  searchPlaceholder = "Cari penyakit…",
  emptyLabel = "Belum ada penyakit untuk filter ini.",
}: {
  diseases: DiseaseSummary[];
  selectedId: string | null;
  onSelect: (disease: DiseaseSummary) => void;
  searchPlaceholder?: string;
  emptyLabel?: string;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query === "") {
      return diseases;
    }
    return diseases.filter(
      (disease) =>
        disease.label.toLowerCase().includes(query) ||
        (disease.plantLabel ?? "").toLowerCase().includes(query)
    );
  }, [diseases, search]);

  return (
    <div className="space-y-4">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder={searchPlaceholder}
        label="Cari penyakit"
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="Penyakit tidak ditemukan"
          description={emptyLabel}
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div
          className="grid gap-3 overflow-x-hidden overflow-y-auto pr-1 sm:grid-cols-2"
          style={{ maxHeight: "34rem" }}
        >
          {filtered.map((disease) => {
            const selected = disease.id === selectedId;
            return (
              <button
                key={disease.id}
                type="button"
                onClick={() => onSelect(disease)}
                aria-pressed={selected}
                className={`card flex h-full flex-col gap-3 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-secondary/50 ${
                  selected
                    ? "border-primary-container ring-2 ring-primary-soft/60"
                    : ""
                }`}
              >
                <span className="min-w-0">
                  <span className="flex items-start gap-1.5 font-heading text-sm font-bold leading-5 text-foreground">
                    {selected && (
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                    )}
                    {disease.label}
                  </span>
                  <span className="mt-1 block text-[11px] text-muted">
                    {disease.plantLabel ?? disease.plantId ?? "Tanaman"} ·{" "}
                    {disease.symptomCount} gejala
                  </span>
                  {disease.description && (
                    <span className="mt-1 line-clamp-2 block break-words text-[11px] leading-5 text-muted">
                      {disease.description}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
