import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const raw = process.env.VITE_API_BASE_URL?.trim();

if (!raw) {
  throw new Error(
    "VITE_API_BASE_URL wajib diisi untuk menyiapkan staticwebapp.config.json."
  );
}

const apiOrigin = new URL(raw).origin;
const configPath = resolve("dist", "staticwebapp.config.json");

let config;
try {
  config = await readFile(configPath, "utf8");
} catch {
  throw new Error(
    `File ${configPath} tidak ditemukan. Pastikan staticwebapp.config.json ada di public/.`
  );
}

if (!config.includes("__API_ORIGIN__")) {
  throw new Error(
    `Placeholder __API_ORIGIN__ tidak ditemukan di ${configPath}.`
  );
}

await writeFile(configPath, config.replaceAll("__API_ORIGIN__", apiOrigin));
console.log(`CSP connect-src diarahkan ke ${apiOrigin}`);
