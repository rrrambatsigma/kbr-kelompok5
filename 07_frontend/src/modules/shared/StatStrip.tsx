import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface StatItem {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger";
}

const TONE_CLASS: Record<
  NonNullable<StatItem["tone"]>,
  { value: string; icon: string }
> = {
  default: { value: "text-primary", icon: "bg-surface-low text-primary" },
  success: { value: "text-secondary", icon: "bg-secondary-container text-[#0b4a2b]" },
  warning: { value: "text-warning", icon: "bg-[#ffedd5] text-[#9a3412]" },
  danger: { value: "text-[#991b1b]", icon: "bg-[#fee2e2] text-[#991b1b]" },
};

export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const tone = TONE_CLASS[item.tone ?? "default"];
        const Icon = item.icon;
        return (
          <div key={item.label} className="stat-card animate-rise">
            {Icon !== undefined && (
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className={`font-mono text-2xl font-bold leading-none ${tone.value}`}>
                {item.value}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-foreground">
                {item.label}
              </p>
              {item.hint !== undefined && (
                <p className="mt-0.5 text-[10px] leading-4 text-muted">
                  {item.hint}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
