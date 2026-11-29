import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "../components/common/Badge";
import { PageHeader } from "../components/common/PageHeader";
import { APP_MODULES, moduleStatusLabel } from "../modules/registry";

export function ModulHubPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        eyebrow="Modul Expert System"
        title="Pilih Modul"
        description="Setiap task berdiri sendiri. Pilih modul yang ingin dipakai; input berupa pilihan yang sudah disediakan."
        actions={
          <Link to="/knowledge-base" className="btn-secondary">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Eksplorasi Penyakit
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {APP_MODULES.map((appModule) => {
          const Icon = appModule.icon;
          return (
            <article key={appModule.id} className="card flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="badge-neutral">Task {appModule.taskNo}</span>
                <Badge
                  tone={
                    !appModule.available
                      ? "neutral"
                      : appModule.status === "ready"
                        ? "success"
                        : "warning"
                  }
                >
                  {moduleStatusLabel(appModule)}
                </Badge>
              </div>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-low text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="space-y-2">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  {appModule.label}
                </h2>
                <p className="text-sm leading-6 text-muted">
                  {appModule.description}
                </p>
                {appModule.statusNote !== undefined && (
                  <p className="text-[11px] text-muted">
                    {appModule.statusNote}
                  </p>
                )}
              </div>

              {appModule.available ? (
                <Link
                  to={appModule.path}
                  className="btn-primary mt-auto w-fit"
                >
                  Buka modul
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className="btn mt-auto w-fit cursor-not-allowed border border-border bg-surface-low text-muted opacity-70">
                  Segera
                </span>
              )}
            </article>
          );
        })}
      </div>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Referensi
          </h2>
          <span className="text-xs text-muted">Eksplorasi pengetahuan</span>
        </div>
        <article className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-low text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-base font-bold text-foreground">
                Eksplorasi Penyakit
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted">
                Telusuri katalog penyakit, patogen penyebab, tanaman inang,
                gejala, pengendalian, dan referensi.
              </p>
            </div>
          </div>
          <Link to="/knowledge-base" className="btn-secondary w-fit">
            Buka eksplorasi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </article>
      </section>
    </div>
  );
}
