export interface CheckboxItem {
  id: string;
  label: string;
  description?: string;
}

export interface CheckboxGroup {
  label: string;
  items: CheckboxItem[];
}

export function CheckboxGroups({
  groups,
  selectedIds,
  onToggle,
}: {
  groups: CheckboxGroup[];
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label} className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-sm font-bold text-foreground">
              {group.label}
            </h3>
            <span className="text-[11px] text-muted">
              {group.items.length} gejala
            </span>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {group.items.map((item) => {
              const selected = selectedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggle(item.id)}
                  aria-pressed={selected}
                  className="symptom-option text-left"
                  data-selected={selected}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      selected
                        ? "border-white bg-white text-primary-container"
                        : "border-border bg-white text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium leading-5">
                      {item.label}
                    </span>
                    {item.description !== undefined && (
                      <span className="symptom-part mt-1 block text-[11px] text-muted">
                        {item.description}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
