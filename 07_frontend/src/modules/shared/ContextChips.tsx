import type { LucideIcon } from "lucide-react";

export interface ContextChip {
  label: string;
  value: string;
  icon?: LucideIcon;
}

export function ContextChips({
  items,
  tone = "dark",
}: {
  items: ContextChip[];
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <span
            key={`${item.label}-${item.value}`}
            className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 ${
              dark
                ? "border-white/15 bg-white/10 text-white"
                : "border-border bg-surface text-foreground"
            }`}
          >
            {Icon !== undefined && (
              <Icon
                className={`h-3.5 w-3.5 ${dark ? "text-white/70" : "text-secondary"}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`text-[10px] font-semibold uppercase tracking-wide ${
                dark ? "text-white/60" : "text-muted"
              }`}
            >
              {item.label}
            </span>
            <strong className="text-xs font-semibold">{item.value}</strong>
          </span>
        );
      })}
    </div>
  );
}
