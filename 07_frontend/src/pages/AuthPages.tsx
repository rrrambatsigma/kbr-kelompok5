import { ArrowRight, KeyRound, Leaf, LogIn, UserPlus } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import { friendlyApiError } from "../utils/apiError";

function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-container text-[#c4e19c]">
            <Leaf className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-primary">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/", { replace: true });
    } catch (caught) {
      setError(friendlyApiError(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Akun TaniCare"
      title="Masuk"
      description="Masuk untuk menyimpan aktivitas dan memakai fitur akun."
    >
      <form onSubmit={onSubmit} className="card space-y-4 p-6">
        <label className="block">
          <span className="text-xs font-semibold text-foreground">Email</span>
          <input
            type="email"
            className="input mt-1"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-foreground">
            Kata sandi
          </span>
          <input
            type="password"
            className="input mt-1"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn-primary w-full"
          disabled={submitting}
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Memproses..." : "Masuk"}
        </button>
        <p className="text-center text-xs text-muted">
          Belum punya akun?{" "}
          <Link to="/daftar" className="font-semibold text-secondary">
            Daftar
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate("/", { replace: true });
    } catch (caught) {
      setError(friendlyApiError(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Akun TaniCare"
      title="Daftar"
      description="Buat akun untuk menyimpan aktivitas dan memakai fitur akun."
    >
      <form onSubmit={onSubmit} className="card space-y-4 p-6">
        <label className="block">
          <span className="text-xs font-semibold text-foreground">Nama</span>
          <input
            type="text"
            className="input mt-1"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-foreground">Email</span>
          <input
            type="email"
            className="input mt-1"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-foreground">
            Kata sandi
          </span>
          <input
            type="password"
            className="input mt-1"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
          />
          <span className="mt-1 block text-[11px] text-muted">
            Minimal 8 karakter.
          </span>
        </label>
        {error && (
          <p className="rounded-xl border border-warning/25 bg-warning/5 p-3 text-xs text-warning">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn-primary w-full"
          disabled={submitting}
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Memproses..." : "Daftar"}
        </button>
        <p className="text-center text-xs text-muted">
          Sudah punya akun?{" "}
          <Link to="/masuk" className="font-semibold text-secondary">
            Masuk
          </Link>
        </p>
      </form>
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
        Kata sandi disimpan dalam bentuk hash.
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </div>
    </AuthShell>
  );
}
