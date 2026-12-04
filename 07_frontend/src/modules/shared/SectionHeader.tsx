import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "../../components/common/Badge";

export function SectionHeader({
  icon: Icon,
  title,
  count,
  description,
  actions,
}: {
  icon: LucideIcon;
  title: string;
  count?: string | number;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-low text-secondary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-bold text-foreground">
              {title}
            </h2>
            {count !== undefined && <Badge tone="neutral">{count}</Badge>}
          </div>
          {description !== undefined && (
            <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
          )}
        </div>
      </div>
      {actions !== undefined && <div>{actions}</div>}
    </div>
  );
}
