import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface ModuleHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  tone?: "dark" | "light";
  chips?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

export function ModuleHero({
  eyebrow,
  title,
  description,
  icon: Icon,
  tone = "dark",
  chips,
  actions,
  children,
}: ModuleHeroProps) {
  const dark = tone === "dark";

  return (
    <section
      className={
        dark
          ? "relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#174b35] via-[#1d5f43] to-[#2f7a52] p-6 text-white shadow-raised sm:p-8"
          : "hero-pattern relative overflow-hidden rounded-3xl border border-border p-6 sm:p-8"
      }
    >
      <div
        className={`botanical-grid pointer-events-none absolute inset-0 ${
          dark ? "opacity-10" : "opacity-40"
        }`}
        aria-hidden="true"
      />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                dark ? "bg-white/10 text-white" : "bg-surface text-primary"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span
              className={
                dark
                  ? "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white"
                  : "eyebrow"
              }
            >
              {eyebrow}
            </span>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1
              className={`text-balance font-heading text-2xl font-extrabold tracking-tight sm:text-3xl ${
                dark ? "text-white" : "text-primary"
              }`}
            >
              {title}
            </h1>
            {description !== undefined && (
              <p
                className={`max-w-2xl text-sm leading-7 ${
                  dark ? "text-white/75" : "text-muted"
                }`}
              >
                {description}
              </p>
            )}
          </div>

          {chips !== undefined && <div>{chips}</div>}
        </div>

        {actions !== undefined && (
          <div className="flex flex-wrap gap-2 lg:justify-end">{actions}</div>
        )}
      </div>

      {children !== undefined && <div className="relative mt-6">{children}</div>}
    </section>
  );
}
