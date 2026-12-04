import { useMemo, useState } from "react";

import { Spinner } from "../../components/common/Spinner";

export interface PickerOption {
  id: string;
  label: string;
  hint?: string;
}

export function OptionPicker({
  options,
  value,
  onChange,
  placeholder = "Pilih salah satu",
  searchPlaceholder = "Cari…",
  loading = false,
  error = null,
  emptyLabel = "Belum ada pilihan",
  maxHeight = "20rem",
  required = false,
}: {
  options: PickerOption[];
  value: string | null;
  onChange: (id: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  loading?: boolean;
  error?: string | null;
  emptyLabel?: string;
  maxHeight?: string;
  required?: boolean;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (query === "") {
      return options;
    }
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        (option.hint ?? "").toLowerCase().includes(query)
    );
  }, [options, search]);

  if (loading) {
    return <Spinner label="Memuat pilihan" />;
  }

  if (error !== null) {
    return (
      <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
        {error}
      </p>
    );
  }

  if (options.length === 0) {
    return <p className="text-xs text-muted">{emptyLabel}</p>;
  }

  return (
    <div
      className="space-y-2"
      role="group"
      aria-required={required || undefined}
    >
      {options.length > 8 && (
        <input
          type="search"
          className="input min-h-10 py-2 text-xs"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      )}

      {filtered.length === 0 ? (
        <p className="text-xs text-muted">Tidak ada pilihan yang cocok.</p>
      ) : (
        <div
          className="overflow-y-auto rounded-2xl border border-border bg-surface-low/20 p-2"
          style={{ maxHeight }}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {filtered.map((option) => {
              const selected = option.id === value;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange(option.id)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                    selected
                      ? "border-primary-container bg-surface-low ring-2 ring-primary-soft/60"
                      : "border-border bg-white hover:border-secondary/50"
                  }`}
                >
                  <span className="block text-sm font-medium text-foreground">
                    {option.label}
                  </span>
                  {option.hint !== undefined && (
                    <span className="mt-0.5 block text-[11px] text-muted">
                      {option.hint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {value === null && (
        <p className="text-[11px] text-muted">{placeholder}</p>
      )}
    </div>
  );
}
