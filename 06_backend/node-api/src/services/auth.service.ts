import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

import { env } from "../config/env.js";
import { query } from "../db/pool.js";
import {
  ConflictError,
  UnauthorizedError,
} from "../lib/errors.js";

export type AuthRole = "user" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  createdAt: string;
}

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  password_hash: string;
  created_at: Date;
}

interface SessionUserRow {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  created_at: Date;
}

const PASSWORD_KEY_LENGTH = 64;
const SESSION_TTL_MS = env.sessionTtlDays * 24 * 60 * 60 * 1000;

const loginAttempts = new Map<
  string,
  { count: number; resetAt: number }
>();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Kata sandi minimal 8 karakter.";
  }
  if (password.length > 128) {
    return "Kata sandi maksimal 128 karakter.";
  }
  return null;
}

function toAuthUser(row: UserRow | SessionUserRow): AuthUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    createdAt: row.created_at.toISOString(),
  };
}

function scryptAsync(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_KEY_LENGTH, (error, derivedKey) => {
      if (error !== null) {
        reject(error);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await scryptAsync(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [algorithm, saltHex, hashHex] = storedHash.split("$");
  if (algorithm !== "scrypt" || saltHex === undefined || hashHex === undefined) {
    return false;
  }

  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(saltHex, "hex");
    expected = Buffer.from(hashHex, "hex");
  } catch {
    return false;
  }

  const actual = await scryptAsync(password, salt);
  return (
    actual.length === expected.length &&
    timingSafeEqual(actual, expected)
  );
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
}): Promise<AuthUser> {
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);
  const id = randomUUID();

  try {
    const result = await query<UserRow>(
      `INSERT INTO users (id, email, name, password_hash, role)
       VALUES ($1, $2, $3, $4, 'user')
       RETURNING id, email, name, role, password_hash, created_at`,
      [id, email, input.name.trim(), passwordHash]
    );

    const row = result.rows[0];
    if (row === undefined) {
      throw new Error("Pengguna tidak berhasil dibuat.");
    }
    return toAuthUser(row);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ConflictError("Email sudah terdaftar.");
    }
    throw error;
  }
}

export async function authenticate(
  emailInput: string,
  password: string
): Promise<AuthUser> {
  const email = normalizeEmail(emailInput);
  const result = await query<UserRow>(
    `SELECT id, email, name, role, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  const row = result.rows[0];
  if (row === undefined) {
    throw new UnauthorizedError("Email atau kata sandi salah.");
  }

  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) {
    throw new UnauthorizedError("Email atau kata sandi salah.");
  }

  return toAuthUser(row);
}

export async function createSession(userId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await query(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [randomUUID(), userId, tokenHash, expiresAt]
  );

  return { token, expiresAt };
}

export async function getUserBySessionToken(
  token: string
): Promise<AuthUser | null> {
  const tokenHash = hashSessionToken(token);
  const result = await query<SessionUserRow>(
    `SELECT u.id, u.email, u.name, u.role, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [tokenHash]
  );

  const row = result.rows[0];
  return row === undefined ? null : toAuthUser(row);
}

export async function deleteSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  await query(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
}

export function isLoginAllowed(key: string): boolean {
  const entry = loginAttempts.get(key);
  if (entry === undefined) {
    return true;
  }
  if (entry.resetAt <= Date.now()) {
    loginAttempts.delete(key);
    return true;
  }
  return entry.count < LOGIN_MAX_ATTEMPTS;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (entry === undefined || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(key: string): void {
  loginAttempts.delete(key);
}

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export function sessionMaxAgeMs(): number {
  return SESSION_TTL_MS;
}
