const raw = process.env.VITE_API_BASE_URL?.trim();

if (!raw) {
  throw new Error(
    "VITE_API_BASE_URL wajib diisi untuk build production. Contoh: https://api.<domain>"
  );
}

let url;
try {
  url = new URL(raw);
} catch {
  throw new Error(`VITE_API_BASE_URL tidak valid: "${raw}"`);
}

if (url.protocol !== "https:") {
  throw new Error(
    `VITE_API_BASE_URL harus memakai HTTPS untuk production: "${raw}"`
  );
}

if (url.pathname !== "/" || url.search !== "" || url.hash !== "") {
  throw new Error(
    `VITE_API_BASE_URL harus berupa origin tanpa path/query/hash: "${raw}"`
  );
}

console.log(`Production API origin: ${url.origin}`);
