function readInt(
  name: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = process.env[name];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(
      `Konfigurasi ${name} tidak valid: "${raw}". Nilai harus integer ${min}-${max}.`
    );
  }

  return value;
}

function readSameSite(
  name: string,
  fallback: "lax" | "strict" | "none"
): "lax" | "strict" | "none" {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const value = raw.trim().toLowerCase();
  if (value === "lax" || value === "strict" || value === "none") {
    return value;
  }

  throw new Error(
    `Konfigurasi ${name} tidak valid: "${raw}". Nilai harus lax/strict/none.`
  );
}

function readBool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const value = raw.trim().toLowerCase();
  if (value === "true" || value === "1") {
    return true;
  }
  if (value === "false" || value === "0") {
    return false;
  }

  throw new Error(
    `Konfigurasi ${name} tidak valid: "${raw}". Nilai harus true/false.`
  );
}

function readDatabaseUrl(name: string): string {
  const raw = process.env[name]?.trim() || "";
  if (raw === "") {
    return "";
  }

  try {
    const url = new URL(raw);
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
      throw new Error("protokol harus postgres atau postgresql");
    }
    if (url.hostname === "") {
      throw new Error("hostname kosong");
    }
    return raw;
  } catch {
    throw new Error(
      `Konfigurasi ${name} tidak valid. Gunakan URL postgres/postgresql.`
    );
  }
}

function readUrl(name: string, fallback: string): string {
  const raw = process.env[name];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("protokol harus http atau https");
    }
    return url.toString().replace(/\/$/, "");
  } catch {
    throw new Error(
      `Konfigurasi ${name} tidak valid: "${raw}". Nilai harus URL http(s).`
    );
  }
}

const nodeEnv = process.env.NODE_ENV?.trim() || "development";

export const env = {
  nodeEnv,
  host: process.env.HOST?.trim() || "127.0.0.1",
  port: readInt("PORT", 3000, 1, 65535),
  trustProxy: readBool("TRUST_PROXY", false),

  databaseUrl: readDatabaseUrl("DATABASE_URL"),
  databaseSsl: readBool("DATABASE_SSL", nodeEnv === "production"),
  databaseSslRejectUnauthorized: readBool(
    "DATABASE_SSL_REJECT_UNAUTHORIZED",
    true
  ),
  databaseSslCaPath:
    process.env.DATABASE_SSL_CA_PATH?.trim() || "",
  databasePoolMax: readInt("DATABASE_POOL_MAX", 10, 1, 50),
  databaseConnectionTimeoutMs: readInt(
    "DATABASE_CONNECTION_TIMEOUT_MS",
    5000,
    100,
    60000
  ),
  sessionCookieName:
    process.env.SESSION_COOKIE_NAME?.trim() || "tanicare_session",
  sessionCookieDomain:
    process.env.SESSION_COOKIE_DOMAIN?.trim() || "",
  sessionCookieSecure: readBool(
    "SESSION_COOKIE_SECURE",
    nodeEnv === "production"
  ),
  sessionCookieSameSite: readSameSite("SESSION_COOKIE_SAME_SITE", "lax"),
  sessionTtlDays: readInt("SESSION_TTL_DAYS", 7, 1, 90),

  fusekiBaseUrl: readUrl("FUSEKI_BASE_URL", "http://localhost:3030"),
  fusekiDataset: process.env.FUSEKI_DATASET?.trim() || "plant-kb",
  fusekiTimeoutMs: readInt("FUSEKI_TIMEOUT_MS", 5000, 100, 120000),

  reasoningApiUrl: readUrl("REASONING_API_URL", "http://localhost:8082"),
  reasoningTimeoutMs: readInt("REASONING_TIMEOUT_MS", 15000, 100, 300000),

  /**
   * Opsional. Dipakai health check untuk membandingkan SHA-256 file ontology
   * dengan checksum yang dilaporkan Java. Kosong = status UNKNOWN.
   */
  ontologyFilePath: process.env.ONTOLOGY_FILE_PATH?.trim() || "",

  frontendUrl: readUrl("FRONTEND_URL", "http://localhost:5173"),
} as const;
