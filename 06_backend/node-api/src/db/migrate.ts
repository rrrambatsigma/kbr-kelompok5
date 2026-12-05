import "dotenv/config";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { PoolClient } from "pg";

import { closePool, getPool, isDatabaseConfigured } from "./pool.js";

const MIGRATIONS_DIR = fileURLToPath(
  new URL("../../db/migrations", import.meta.url)
);
const MIGRATION_LOCK_ID = 72800331;
const STATUS_ONLY = process.argv.includes("--status");

interface AppliedMigration {
  version: string;
  checksum: string;
}

function checksumOf(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

async function ensureMigrationTable(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function main(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL belum diisi.");
  }

  const files = (await readdir(MIGRATIONS_DIR))
    .filter((file) => /^\d{3}_[A-Za-z0-9_-]+\.sql$/.test(file))
    .sort();

  if (files.length === 0) {
    console.log("Tidak ada file migrasi.");
    return;
  }

  const client = await getPool().connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [MIGRATION_LOCK_ID]);
    await ensureMigrationTable(client);

    const appliedResult = await client.query<AppliedMigration>(
      "SELECT version, checksum FROM schema_migrations"
    );
    const applied = new Map(
      appliedResult.rows.map((row) => [row.version, row.checksum])
    );

    for (const file of files) {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      const checksum = checksumOf(sql);
      const previous = applied.get(file);

      if (previous !== undefined) {
        if (previous !== checksum) {
          throw new Error(
            `Migrasi ${file} sudah diterapkan tetapi checksum berubah. ` +
              "Jangan mengubah file migrasi yang sudah masuk production."
          );
        }
        if (STATUS_ONLY) {
          console.log(`applied ${file}`);
        }
        continue;
      }

      if (STATUS_ONLY) {
        console.log(`pending ${file}`);
        continue;
      }

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          `INSERT INTO schema_migrations (version, checksum)
           VALUES ($1, $2)`,
          [file, checksum]
        );
        await client.query("COMMIT");
        console.log(`applied ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Migrasi ${file} gagal: ${message}`);
      }
    }

    if (STATUS_ONLY) {
      console.log("Status migrasi selesai.");
    } else {
      console.log(`Selesai. ${files.length} file migrasi diperiksa.`);
    }
  } finally {
    await client
      .query("SELECT pg_advisory_unlock($1)", [MIGRATION_LOCK_ID])
      .catch(() => undefined);
    client.release();
  }
}

main()
  .catch((error) => {
    console.error(
      "Migrasi gagal:",
      error instanceof Error ? error.message : String(error)
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
