import { Router } from "express";

import { isDatabaseConfigured } from "../db/pool.js";
import {
  clearSessionCookie,
  readSessionToken,
  setSessionCookie,
} from "../lib/auth-cookie.js";
import {
  AppError,
  AuthUnavailableError,
  InvalidRequestError,
} from "../lib/errors.js";
import { ok } from "../lib/response.js";
import { requireAuth } from "../middleware/auth.js";
import {
  authenticate,
  clearLoginFailures,
  createSession,
  createUser,
  deleteSession,
  isLoginAllowed,
  normalizeEmail,
  recordLoginFailure,
  validateEmail,
  validatePassword,
} from "../services/auth.service.js";

const router = Router();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  body: Record<string, unknown>,
  field: string,
  label: string
): string {
  const value = body[field];
  if (typeof value !== "string" || value.trim() === "") {
    throw new InvalidRequestError(`${label} wajib diisi.`, [
      { field, message: `${label} wajib diisi.` },
    ]);
  }
  return value.trim();
}

function authKey(req: { ip?: string | undefined }, email: string): string {
  return `${req.ip ?? "unknown"}:${normalizeEmail(email)}`;
}

router.post("/register", async (req, res) => {
  if (!isDatabaseConfigured()) {
    throw new AuthUnavailableError(
      "Fitur akun belum dikonfigurasi. Hubungi administrator."
    );
  }
  if (!isRecord(req.body)) {
    throw new InvalidRequestError("Body request harus berupa objek JSON.");
  }

  const name = requiredString(req.body, "name", "Nama");
  const email = normalizeEmail(requiredString(req.body, "email", "Email"));
  const password = requiredString(req.body, "password", "Kata sandi");

  if (name.length < 2 || name.length > 80) {
    throw new InvalidRequestError("Nama harus 2-80 karakter.", [
      { field: "name", message: "Nama harus 2-80 karakter." },
    ]);
  }
  if (!validateEmail(email)) {
    throw new InvalidRequestError("Format email tidak valid.", [
      { field: "email", message: "Format email tidak valid." },
    ]);
  }
  const passwordError = validatePassword(password);
  if (passwordError !== null) {
    throw new InvalidRequestError(passwordError, [
      { field: "password", message: passwordError },
    ]);
  }

  const user = await createUser({ name, email, password });
  const session = await createSession(user.id);
  setSessionCookie(res, session.token);

  res.status(201).json(ok(res, { user }));
});

router.post("/login", async (req, res) => {
  if (!isDatabaseConfigured()) {
    throw new AuthUnavailableError(
      "Fitur akun belum dikonfigurasi. Hubungi administrator."
    );
  }
  if (!isRecord(req.body)) {
    throw new InvalidRequestError("Body request harus berupa objek JSON.");
  }

  const email = normalizeEmail(requiredString(req.body, "email", "Email"));
  const password = requiredString(req.body, "password", "Kata sandi");
  const key = authKey(req, email);

  if (!isLoginAllowed(key)) {
    throw new AppError(
      "TOO_MANY_REQUESTS",
      429,
      "Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi."
    );
  }

  try {
    const user = await authenticate(email, password);
    clearLoginFailures(key);

    const session = await createSession(user.id);
    setSessionCookie(res, session.token);
    res.json(ok(res, { user }));
  } catch (error) {
    recordLoginFailure(key);
    throw error;
  }
});

router.get("/me", requireAuth, (_req, res) => {
  res.json(ok(res, { user: res.locals.authUser }));
});

router.post("/logout", async (req, res) => {
  const token = readSessionToken(req);
  if (token !== null && isDatabaseConfigured()) {
    await deleteSession(token).catch(() => {
      // Logout tetap berhasil walau sesi sudah tidak ada.
    });
  }
  clearSessionCookie(res);
  res.json(ok(res, { loggedOut: true }));
});

export default router;
