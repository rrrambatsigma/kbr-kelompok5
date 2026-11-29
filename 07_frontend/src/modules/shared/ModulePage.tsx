import type { ReactNode } from "react";

import { Badge } from "../../components/common/Badge";
import { Breadcrumb } from "../../components/common/Breadcrumb";
import { PageHeader } from "../../components/common/PageHeader";
import type { ModuleStatus } from "../registry";

export function ModulePage({
  taskNo,
  label,
  title,
  description,
  status,
  statusNote,
  actions,
  children,
}: {
  taskNo: number;
  label?: string;
  title?: string;
  description?: string;
  status: ModuleStatus;
  statusNote?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Breadcrumb
        items={[
          { label: "Beranda", to: "/" },
          { label: "Modul", to: "/modul" },
          { label: label ?? title ?? `Modul ${taskNo}` },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow">Modul {taskNo}</span>
        <Badge tone={status === "ready" ? "success" : "warning"}>
          {status === "ready" ? "Siap" : "Sebagian"}
        </Badge>
        {statusNote !== undefined && (
          <span className="text-xs text-muted">{statusNote}</span>
        )}
      </div>

      {title !== undefined && (
        <PageHeader
          title={title}
          description={description}
          actions={actions}
        />
      )}

      {children}
    </div>
  );
}
