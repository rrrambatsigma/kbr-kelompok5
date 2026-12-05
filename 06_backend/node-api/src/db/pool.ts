import { readFileSync } from "node:fs";

import pg from "pg";
import type { Pool, QueryResult, QueryResultRow } from "pg";

import { env } from "../config/env.js";
import { AuthUnavailableError } from "../lib/errors.js";

let pool: Pool | null = null;

export function isDatabaseConfigured(): boolean {
  return env.databaseUrl !== "";
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new AuthUnavailableError(
      "Fitur akun belum dikonfigurasi. Hubungi administrator."
    );
  }

  if (pool === null) {
    const ssl = env.databaseSsl
      ? {
          rejectUnauthorized: env.databaseSslRejectUnauthorized,
          ...(env.databaseSslCaPath === ""
            ? {}
            : { ca: readFileSync(env.databaseSslCaPath, "utf8") }),
        }
      : undefined;

    pool = new pg.Pool({
      connectionString: env.databaseUrl,
      max: env.databasePoolMax,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: env.databaseConnectionTimeoutMs,
      ...(ssl === undefined ? {} : { ssl }),
    });

    pool.on("error", (error) => {
      const code =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof (error as { code?: unknown }).code === "string"
          ? (error as { code: string }).code
          : "UNKNOWN";
      console.error(`PostgreSQL pool error (${code}).`);
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<QueryResult<T>> {
  try {
    return await getPool().query<T>(text, values);
  } catch (error) {
    if (isDatabaseAvailabilityError(error)) {
      throw new AuthUnavailableError(
        "Database akun sedang tidak dapat dihubungi."
      );
    }
    throw error;
  }
}

function isDatabaseAvailabilityError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const code =
    "code" in error && typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "";

  return [
    "ECONNREFUSED",
    "ENOTFOUND",
    "ETIMEDOUT",
    "08001",
    "08004",
    "08006",
    "57P01",
    "57P03",
    "53300",
  ].includes(code);
}

export async function closePool(): Promise<void> {
  if (pool === null) {
    return;
  }

  const current = pool;
  pool = null;
  await current.end();
}
