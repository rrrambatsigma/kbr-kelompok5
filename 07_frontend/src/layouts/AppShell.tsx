import {
  BookOpen,
  Home,
  Info,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { AuthMenu } from "../components/auth/AuthMenu";
import { Footer } from "../components/layout/Footer";
import { Logo } from "../components/common/Logo";
import {
  APP_MODULES,
  moduleStatusLabel,
  type AppModule,
} from "../modules/registry";

interface SidebarItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const referenceItems: SidebarItem[] = [
  { to: "/knowledge-base", label: "Eksplorasi Penyakit", icon: BookOpen },
  { to: "/#tentang", label: "Tentang Kami", icon: Info },
];

function ModuleNavItem({ appModule }: { appModule: AppModule }) {
  const Icon = appModule.icon;
  const label = moduleStatusLabel(appModule);

  if (!appModule.available) {
    return (
      <span
        aria-disabled="true"
        title="Modul belum tersedia"
        className="sidebar-link cursor-not-allowed opacity-55"
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{appModule.label}</span>
        <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted">
          {label}
        </span>
      </span>
    );
  }

  return (
    <NavLink
      to={appModule.path}
      className={({ isActive }) =>
        `sidebar-link ${isActive ? "is-active" : ""}`
      }
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{appModule.label}</span>
      <span className="rounded-full bg-secondary-container px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#0b4a2b]">
        {label}
      </span>
    </NavLink>
  );
}

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="no-print border-b border-border bg-surface-low lg:min-h-screen lg:w-[17rem] lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-4 px-4 py-4 lg:flex-col lg:items-start lg:px-6 lg:py-7">
            <Logo />
            <nav
              className="hidden flex-col gap-1 lg:flex lg:w-full"
              aria-label="Navigasi aplikasi"
            >
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "is-active" : ""}`
                }
              >
                <Home className="h-5 w-5" aria-hidden="true" />
                Beranda
              </NavLink>

              <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Modul
              </p>
              <NavLink
                to="/modul"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "is-active" : ""}`
                }
              >
                <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                Semua Modul
              </NavLink>
              {APP_MODULES.map((appModule) => (
                <ModuleNavItem key={appModule.id} appModule={appModule} />
              ))}

              <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Referensi
              </p>
              {referenceItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? "is-active" : ""}`
                    }
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.label}
                  </NavLink>
                );
              })}
              <div className="mt-4">
                <AuthMenu stacked />
              </div>
            </nav>
          </div>

          <nav
            className="hide-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden"
            aria-label="Navigasi aplikasi mobile"
          >
            <NavLink
              to="/"
              end
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-muted"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Beranda
            </NavLink>
            <NavLink
              to="/modul"
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-muted"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Modul
            </NavLink>
            {APP_MODULES.map((appModule) => {
              const Icon = appModule.icon;
              if (!appModule.available) {
                return (
                  <span
                    key={appModule.id}
                    aria-disabled="true"
                    title="Modul belum tersedia"
                    className="flex min-h-11 shrink-0 cursor-not-allowed items-center gap-2 rounded-xl border border-border bg-surface-low px-3 text-xs font-semibold text-muted opacity-60"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {appModule.shortLabel}
                  </span>
                );
              }
              return (
                <NavLink
                  key={appModule.id}
                  to={appModule.path}
                  className={({ isActive }) =>
                    `flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
                      isActive
                        ? "border-primary-container bg-surface-low text-primary"
                        : "border-border bg-white text-muted"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {appModule.shortLabel}
                </NavLink>
              );
            })}
            <NavLink
              to="/knowledge-base"
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-muted"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Eksplorasi Penyakit
            </NavLink>
          </nav>
          <div className="px-4 pb-3 lg:hidden">
            <AuthMenu stacked />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
