import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function InfoAside({
  icon: Icon,
  title,
  tone = "default",
  children,
}: {
  icon: LucideIcon;
  title: string;
  tone?: "default" | "accent" | "warning";
  children: ReactNode;
}) {
  const background =
    tone === "warning"
      ? "border-warning/25 bg-warning/5"
      : tone === "accent"
        ? "border-secondary/20 bg-surface-low/70"
        : "bg-surface";

  return (
    <aside className={`card space-y-3 p-5 ${background}`}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-secondary shadow-sm">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h2 className="font-heading text-sm font-bold text-foreground">{title}</h2>
      </div>
      <div className="space-y-3 text-sm leading-6 text-muted">{children}</div>
    </aside>
  );
}
