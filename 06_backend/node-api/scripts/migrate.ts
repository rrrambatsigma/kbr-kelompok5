import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { closePool, getPool, isDatabaseConfigured } from "../src/db/pool.js";

async function main(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL belum diisi.");
  }

  const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    for (const file of files) {
      const sql = await readFile(path.join(migrationsDir, file), "utf8");
      await client.query(sql);
      console.log(`applied ${file}`);
    }
    await client.query("COMMIT");
    console.log(`Selesai. ${files.length} migrasi diterapkan.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((error) => {
    console.error("Migrasi gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
