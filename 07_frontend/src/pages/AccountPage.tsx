import { CalendarDays, LogOut, Mail, Shield, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import { EmptyState } from "../components/common/EmptyState";
import { Spinner } from "../components/common/Spinner";

export function AccountPage() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <Spinner label="Memuat akun" />;
  }

  if (user === null) {
    return (
      <div className="container-page py-12">
        <EmptyState
          title="Belum masuk"
          description="Masuk terlebih dahulu untuk melihat informasi akun."
          action={
            <Link to="/masuk" className="btn-primary">
              Masuk
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page max-w-2xl space-y-5 py-12">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
          Akun TaniCare
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-primary">
          Profil Saya
        </h1>
      </div>

      <section className="card space-y-4 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-low text-primary">
            <UserRound className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-lg font-bold text-foreground">
              {user.name}
            </p>
            <p className="text-xs text-muted">Akun pengguna</p>
          </div>
        </div>

        <dl className="space-y-3 border-t border-border pt-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-[11px] text-muted">Email</dt>
              <dd className="font-medium text-foreground">{user.email}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-4 w-4 text-muted" aria-hidden="true" />
            <div>
              <dt className="text-[11px] text-muted">Peran</dt>
              <dd className="font-medium text-foreground">
                {user.role === "admin" ? "Admin" : "Pengguna"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDays
              className="mt-0.5 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <div>
              <dt className="text-[11px] text-muted">Terdaftar</dt>
              <dd className="font-medium text-foreground">
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "long",
                }).format(new Date(user.createdAt))}
              </dd>
            </div>
          </div>
        </dl>

        <button
          type="button"
          className="btn-secondary w-fit"
          onClick={() => void logout()}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar
        </button>
      </section>
    </div>
  );
}
