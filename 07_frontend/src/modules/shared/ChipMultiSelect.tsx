export interface ChipOption {
  id: string;
  label: string;
  description?: string;
}

export function ChipMultiSelect({
  options,
  selectedIds,
  onToggle,
}: {
  options: ChipOption[];
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  if (options.length === 0) {
    return (
      <p className="text-xs text-muted">
        Belum ada pilihan untuk bagian ini.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = selectedIds.has(option.id);
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onToggle(option.id)}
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
            {option.description !== undefined && (
              <span className="mt-0.5 block text-[11px] text-muted">
                {option.description}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
