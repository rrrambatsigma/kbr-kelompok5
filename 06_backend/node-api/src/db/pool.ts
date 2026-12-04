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
    pool = new pg.Pool({
      connectionString: env.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ...(env.databaseSsl
        ? { ssl: { rejectUnauthorized: false } }
        : {}),
    });

    pool.on("error", (error) => {
      console.error("PostgreSQL pool error:", error);
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, values);
}

export async function closePool(): Promise<void> {
  if (pool === null) {
    return;
  }

  const current = pool;
  pool = null;
  await current.end();
}
