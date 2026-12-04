import { Menu, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Link, NavLink } from "react-router-dom";

import { AuthMenu } from "../auth/AuthMenu";
import { Logo } from "../common/Logo";
import {
  APP_MODULES,
  moduleStatusLabel,
  type AppModule,
} from "../../modules/registry";

function linkClass({ isActive }: { isActive: boolean }): string {
  return `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive
      ? "bg-surface-low text-primary"
      : "text-muted hover:bg-surface-low hover:text-foreground"
  }`;
}

function closeDetails(event: MouseEvent<HTMLElement>) {
  event.currentTarget.closest("details")?.removeAttribute("open");
}

function ModuleMenuItem({ appModule }: { appModule: AppModule }) {
  const Icon = appModule.icon;
  const status = moduleStatusLabel(appModule);

  if (!appModule.available) {
    return (
      <span
        aria-disabled="true"
        title="Modul belum tersedia"
        className="flex cursor-not-allowed items-start gap-3 rounded-xl px-3 py-2 opacity-55"
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">
            {appModule.label}
          </span>
        </span>
        <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted">
          {status}
        </span>
      </span>
    );
  }

  return (
    <Link
      to={appModule.path}
      onClick={closeDetails}
      className="flex items-start gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-surface-low"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">
          {appModule.label}
        </span>
        <span className="block text-[11px] text-muted">
          {appModule.description}
        </span>
      </span>
      <span className="rounded-full bg-secondary-container px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#0b4a2b]">
        {status}
      </span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-xl">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          <NavLink to="/" end className={linkClass}>
            Beranda
          </NavLink>

          <details className="relative">
            <summary className="cursor-pointer list-none rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-low hover:text-foreground">
              Modul
            </summary>
            <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-2xl border border-border bg-surface p-2 shadow-float">
              <Link
                to="/modul"
                onClick={closeDetails}
                className="mb-1 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-secondary hover:bg-surface-low"
              >
                Semua modul
                <span aria-hidden="true">→</span>
              </Link>
              {APP_MODULES.map((appModule) => (
                <ModuleMenuItem key={appModule.id} appModule={appModule} />
              ))}
            </div>
          </details>

          <NavLink to="/knowledge-base" className={linkClass}>
            Eksplorasi Penyakit
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <AuthMenu />
          </div>
          <Link to="/diagnosis" className="btn-primary hidden sm:inline-flex">
            Mulai Diagnosis
          </Link>
          <button
            type="button"
            className="btn-ghost h-11 w-11 p-0 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-border bg-surface px-4 pb-4 pt-2 md:hidden"
          aria-label="Navigasi mobile"
        >
          <div className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              Beranda
            </NavLink>

            <p className="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Modul
            </p>
            <Link
              to="/modul"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-secondary hover:bg-surface-low"
              onClick={() => setOpen(false)}
            >
              Semua modul
            </Link>
            {APP_MODULES.map((appModule) =>
              appModule.available ? (
                <Link
                  key={appModule.id}
                  to={appModule.path}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-surface-low"
                  onClick={() => setOpen(false)}
                >
                  {appModule.taskNo}. {appModule.label}
                </Link>
              ) : (
                <span
                  key={appModule.id}
                  aria-disabled="true"
                  className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-muted opacity-60"
                >
                  {appModule.taskNo}. {appModule.label}
                  <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[9px] uppercase tracking-wide">
                    Segera
                  </span>
                </span>
              )
            )}

            <NavLink
              to="/knowledge-base"
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              Eksplorasi Penyakit
            </NavLink>
            <Link
              to="/diagnosis"
              className="btn-primary mt-2"
              onClick={() => setOpen(false)}
            >
              Mulai Diagnosis
            </Link>
            <div className="mt-2">
              <AuthMenu stacked />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
