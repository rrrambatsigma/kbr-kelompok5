export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
  meta?: string;
}

export function ChoiceCards({
  options,
  value,
  onChange,
  columns = "sm:grid-cols-2 lg:grid-cols-4",
}: {
  options: ChoiceOption[];
  value: string | null;
  onChange: (id: string) => void;
  columns?: string;
}) {
  return (
    <div className={`grid gap-3 ${columns}`}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={selected}
            className={`card flex flex-col items-start gap-2 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-secondary/50 ${
              selected
                ? "border-primary-container ring-2 ring-primary-soft/60"
                : ""
            }`}
          >
            <span className="font-heading text-base font-bold text-foreground">
              {option.label}
            </span>
            {option.description !== undefined && (
              <span className="text-xs text-muted">{option.description}</span>
            )}
            {option.meta !== undefined && (
              <span className="text-[11px] text-muted">{option.meta}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
