import { LogIn, LogOut, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../auth/AuthContext";

export function AuthMenu({ stacked = false }: { stacked?: boolean }) {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <span className="text-xs text-muted">Memuat akun...</span>;
  }

  if (user === null) {
    return (
      <Link
        to="/masuk"
        className={
          stacked
            ? "btn-secondary min-h-10 justify-center px-3 text-xs"
            : "btn-ghost min-h-10 px-3 text-xs"
        }
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Masuk
      </Link>
    );
  }

  return (
    <div
      className={
        stacked
          ? "flex flex-col gap-2 rounded-xl bg-surface-low p-3"
          : "flex items-center gap-2"
      }
    >
      <Link
        to="/akun"
        className="flex min-w-0 items-center gap-2 text-xs text-muted hover:text-foreground"
      >
        <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate font-semibold text-foreground">
          {user.name}
        </span>
      </Link>
      <button
        type="button"
        onClick={() => void logout()}
        className={
          stacked
            ? "btn-ghost min-h-9 justify-start px-2 text-xs"
            : "btn-ghost min-h-9 px-2 text-xs"
        }
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        Keluar
      </button>
    </div>
  );
}
