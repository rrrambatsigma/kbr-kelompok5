import type { ReactNode } from "react";

import { Badge } from "./Badge";

export function FieldLabel({
  children,
  required = false,
  htmlFor,
}: {
  children: ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  const content = (
    <>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">
        {children}
      </span>
      <Badge tone={required ? "warning" : "neutral"}>
        {required ? "Wajib" : "Opsional"}
      </Badge>
    </>
  );

  const className = "mb-1.5 flex items-center justify-between gap-2";

  if (htmlFor !== undefined) {
    return (
      <label htmlFor={htmlFor} className={className}>
        {content}
      </label>
    );
  }

  return <div className={className}>{content}</div>;
}
