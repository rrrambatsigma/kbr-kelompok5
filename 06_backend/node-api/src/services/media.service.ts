import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export interface EntityImage {
  url: string;
  alt: string;
  caption: string | null;
  credit: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
}

type MediaRecord = {
  entity_kind: string;
  entity_local: string;
  label: string;
  file_path: string;
  alt_text: string;
  caption: string;
  credit: string;
  license: string;
  license_url: string;
  source_name: string;
  source_page: string;
  retrieved_at: string;
  review_status: string;
  notes: string;
};

const MEDIA_CSV = fileURLToPath(
  new URL(
    "../../../../03_knowledge_tables/curated/media/entity_images.csv",
    import.meta.url
  )
);

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (character === '"') {
      if (quoted && next === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }

    if (character === "," && !quoted) {
      row.push(value);
      value = "";
      continue;
    }

    if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") {
        index += 1;
      }
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      value = "";
      continue;
    }

    value += character;
  }

  if (value !== "" || row.length > 0) {
    row.push(value);
    rows.push(row);
  }

  return rows;
}

function loadMedia(): Map<string, EntityImage> {
  const text = readFileSync(MEDIA_CSV, "utf8");
  const [header, ...rows] = parseCsv(text);
  if (header === undefined) {
    return new Map();
  }

  const index = new Map(header.map((name, position) => [name, position]));
  const media = new Map<string, EntityImage>();

  for (const row of rows) {
    const record: MediaRecord = {
      entity_kind: row[index.get("entity_kind") ?? -1] ?? "",
      entity_local: row[index.get("entity_local") ?? -1] ?? "",
      label: row[index.get("label") ?? -1] ?? "",
      file_path: row[index.get("file_path") ?? -1] ?? "",
      alt_text: row[index.get("alt_text") ?? -1] ?? "",
      caption: row[index.get("caption") ?? -1] ?? "",
      credit: row[index.get("credit") ?? -1] ?? "",
      license: row[index.get("license") ?? -1] ?? "",
      license_url: row[index.get("license_url") ?? -1] ?? "",
      source_name: row[index.get("source_name") ?? -1] ?? "",
      source_page: row[index.get("source_page") ?? -1] ?? "",
      retrieved_at: row[index.get("retrieved_at") ?? -1] ?? "",
      review_status: row[index.get("review_status") ?? -1] ?? "",
      notes: row[index.get("notes") ?? -1] ?? "",
    };

    if (!record.entity_kind || !record.entity_local || !record.file_path) {
      continue;
    }

    media.set(`${record.entity_kind}:${record.entity_local}`, {
      url: record.file_path,
      alt: record.alt_text || record.label || record.entity_local,
      caption: record.caption || null,
      credit: record.credit || record.source_name || "Wikimedia Commons",
      license: record.license || "Lihat halaman sumber",
      licenseUrl: record.license_url || null,
      sourceUrl: record.source_page || record.file_path,
    });
  }

  return media;
}

const MEDIA = loadMedia();

export function imageFor(kind: "plant" | "symptom", local: string): EntityImage | null {
  return MEDIA.get(`${kind}:${local}`) ?? null;
}

export function listMedia(): EntityImage[] {
  return [...MEDIA.values()];
}
