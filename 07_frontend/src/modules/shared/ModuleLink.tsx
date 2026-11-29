import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { getModule } from "../registry";

export function ModuleLink({
  moduleId,
  to,
  children,
  className = "",
}: {
  moduleId: string;
  to: string;
  children: ReactNode;
  className?: string;
}) {
  const appModule = getModule(moduleId);
  const available = appModule?.available ?? false;

  if (!available) {
    return (
      <span
        aria-disabled="true"
        title={appModule?.statusNote ?? "Modul segera hadir"}
        className={`inline-flex cursor-not-allowed items-center gap-1.5 opacity-60 ${className}`}
      >
        {children}
        <span className="badge-neutral">Segera</span>
      </span>
    );
  }

  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}
