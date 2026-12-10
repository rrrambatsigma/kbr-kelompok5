"""Daftar kerja kandidat metadata penyakit dari audit gap sumber.

Tidak menulis ke ``curated/metadata.csv``. Tujuannya memisahkan:
- kandidat yang benar-benar eksplisit di sumber,
- kandidat yang perlu verifikasi,
- gap yang memang tidak ada di sumber.
"""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
REPORTS_DIR = TABLE_DIR / "reports"
SOURCE_GAP_JSON = REPORTS_DIR / "SOURCE_GAP_AUDIT.json"
METADATA_CSV = TABLE_DIR / "curated" / "metadata.csv"
OUT_CSV = REPORTS_DIR / "METADATA_CANDIDATES.csv"
OUT_MD = REPORTS_DIR / "METADATA_CANDIDATES.md"

COLUMNS = [
    "candidate_id",
    "disease",
    "plant",
    "label",
    "gap",
    "status",
    "reason",
    "candidate_text",
    "document",
    "source_id",
    "page",
    "section",
    "candidate_count",
    "has_number",
    "has_variety_keyword",
    "has_resistance_relation",
    "has_english_hint",
    "already_in_metadata",
    "review_status",
    "review_note",
]

# Angka keparahan/kehilangan hasil harus eksplisit, bukan tahun sitasi.
METRIC_RE = re.compile(r"\d+(?:[.,]\d+)?\s*%")
# Nama varietas harus konkret; "varietas tahan" tanpa nama tidak cukup.
NAMED_VARIETY_RE = re.compile(r"\b(?:varietas|kultivar)\s+([A-Z][A-Za-z0-9-]+(?:\s+\d+)?)")
VARIETY_NAME_STOPWORDS = {
    "tahan", "rentan", "toleran", "yang", "unggul", "tanaman", "jagung",
    "kacang", "kedelai", "ubi", "padi", "hijau", "tanah", "dengan",
    "terhadap", "dari", "dan", "bersari", "hibrida", "manis",
}
MIXED_RESPONSE_MARKERS = ("agak rentan hingga tahan", "respons yang beragam")

GAP_ORDER = {"severity": 0, "variety": 1, "english": 2}
STATUS_ORDER = {"available": 0, "partial": 1, "absent": 2}


def review_row(row: dict[str, str]) -> tuple[str, str]:
    """Keputusan deterministik untuk setiap kandidat; tidak mengubah metadata."""
    text = row["candidate_text"]
    if row["already_in_metadata"] == "true":
        return "applied", "Sudah masuk metadata.csv dan sudah diverifikasi."
    if row["status"] == "absent":
        return "rejected_absent", "Tidak ada nilai eksplisit di sumber."

    if row["gap"] == "severity":
        if row["disease"] == "PenyakitRebahKecambahKedelai":
            return (
                "rejected_wrong_disease",
                "Kutipan merujuk S. rolfsii (Rebah Semai), bukan Rhizoctonia (Rebah Kecambah).",
            )
        if not METRIC_RE.search(text):
            return (
                "rejected_no_metric",
                "Tidak ada angka keparahan atau kehilangan hasil yang eksplisit.",
            )
        return "needs_expert", "Ada angka; konteks dan satuan perlu verifikasi pakar."

    lowered = text.lower()
    if not re.search(r"\b(tahan|rentan|toleran)\b", text, re.I):
        return "rejected_no_relation", "Sumber tidak menyatakan hubungan tahan/rentan."
    if any(marker in lowered for marker in MIXED_RESPONSE_MARKERS):
        return (
            "rejected_mixed_response",
            "Respons varietas campuran (agak rentan hingga tahan), tidak bisa dipetakan satu arah.",
        )
    match = NAMED_VARIETY_RE.search(text)
    if not match or match.group(1).lower() in VARIETY_NAME_STOPWORDS:
        return (
            "rejected_no_variety_name",
            "Hanya menyebut 'varietas tahan/rentan' tanpa nama varietas konkret.",
        )
    return "needs_expert", "Ada nama varietas; relasi dan konteks perlu verifikasi pakar."


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with open(path, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def candidate_rows() -> list[dict[str, str]]:
    audit = json.loads(SOURCE_GAP_JSON.read_text(encoding="utf-8"))
    existing = {
        ((row.get("disease") or "").strip(), (row.get("gap") or "").strip().lower())
        for row in read_csv(METADATA_CSV)
    }
    rows: list[dict[str, str]] = []
    for item in audit.get("metadata", []):
        disease = (item.get("disease") or "").strip()
        gap = (item.get("gap") or "").strip().lower()
        candidate = item.get("candidate") or {}
        text = (candidate.get("text") or "").strip()
        source_id = (candidate.get("source_id") or "").strip()
        row = {
            "candidate_id": f"{disease}-{gap}-{source_id or 'tanpa-sumber'}",
            "disease": disease,
            "plant": (item.get("plant") or "").strip(),
            "label": (item.get("label") or "").strip(),
            "gap": gap,
            "status": (item.get("status") or "").strip().lower(),
            "reason": (item.get("reason") or "").strip(),
            "candidate_text": text,
            "document": (candidate.get("document") or "").strip(),
            "source_id": source_id,
            "page": (candidate.get("page") or "").strip(),
            "section": (candidate.get("section") or "").strip(),
            "candidate_count": (item.get("candidate_count") or "").strip(),
            "has_number": "true" if re.search(r"\d", text) else "false",
            "has_variety_keyword": "true"
            if re.search(r"\b(varietas|kultivar)\b", text, re.I)
            else "false",
            "has_resistance_relation": "true"
            if re.search(r"\b(tahan|rentan|toleran)\b", text, re.I)
            else "false",
            "has_english_hint": "true"
            if re.search(r"\([A-Za-z][^)]{2,}\)", text)
            else "false",
            "already_in_metadata": "true" if (disease, gap) in existing else "false",
        }
        row["review_status"], row["review_note"] = review_row(row)
        rows.append(row)
    rows.sort(
        key=lambda row: (
            GAP_ORDER.get(row["gap"], 9),
            STATUS_ORDER.get(row["status"], 9),
            row["disease"],
        )
    )
    return rows


def write_csv(rows: list[dict[str, str]]) -> None:
    with open(OUT_CSV, "w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS)
        writer.writeheader()
        writer.writerows(rows)


def write_markdown(rows: list[dict[str, str]]) -> None:
    totals = {
        status: sum(1 for row in rows if row["status"] == status)
        for status in ("available", "partial", "absent")
    }
    review_totals: dict[str, int] = {}
    for row in rows:
        review_totals[row["review_status"]] = review_totals.get(row["review_status"], 0) + 1
    review_labels = {
        "applied": "Sudah masuk metadata dan terverifikasi",
        "rejected_absent": "Tidak ada di sumber",
        "rejected_no_metric": "Tidak ada angka eksplisit",
        "rejected_wrong_disease": "Kutipan milik penyakit lain",
        "rejected_no_relation": "Tidak ada kata tahan/rentan",
        "rejected_mixed_response": "Respons varietas campuran",
        "rejected_no_variety_name": "Tanpa nama varietas konkret",
        "needs_expert": "Perlu verifikasi pakar",
    }
    lines = [
        "# Kandidat Metadata Penyakit",
        "",
        "Dibuat otomatis oleh `03_knowledge_tables/src/build_metadata_candidates.py`.",
        "**Tidak ada baris yang otomatis masuk `curated/metadata.csv`.**",
        "",
        "## Ringkasan",
        "",
        "| Status | Jumlah | Arti |",
        "|---|---:|---|",
        f"| `available` | {totals['available']} | sumber tampak memuat nilai; tetap verifikasi manual |",
        f"| `partial` | {totals['partial']} | sumber menyebut topik, nilai belum jelas |",
        f"| `absent` | {totals['absent']} | tidak ada di sumber; biarkan gap |",
        "",
        "## Status Review",
        "",
        "| Keputusan | Jumlah | Arti |",
        "|---|---:|---|",
    ]
    for status in sorted(review_totals, key=lambda key: (-review_totals[key], key)):
        lines.append(
            f"| `{status}` | {review_totals[status]} | {review_labels.get(status, '')} |"
        )
    lines += [
        "",
        "Semua baris sudah ditinjau. Yang berstatus `rejected_*` tidak dipaksakan "
        "masuk ontology; gap-nya tetap dicatat di `KB_COMPLETENESS.md`.",
        "",
        "## Daftar Kerja",
        "",
        "| # | Penyakit | Gap | Status | Review | Kandidat | Sumber | Halaman |",
        "|---:|---|---|---|---|---|---|---:|",
    ]
    for index, row in enumerate(rows, 1):
        text = row["candidate_text"].replace("|", "\\|")
        if len(text) > 160:
            text = text[:157] + "..."
        lines.append(
            f"| {index} | {row['disease']} | `{row['gap']}` | `{row['status']}` | "
            f"`{row['review_status']}` | {text or '-'} | "
            f"{row['source_id'] or '-'} | {row['page'] or '-'} |"
        )
    lines.append("")
    OUT_MD.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    rows = candidate_rows()
    write_csv(rows)
    write_markdown(rows)
    print(f"kandidat: {len(rows)} -> {OUT_CSV.relative_to(PROJECT_ROOT)}")
    print(f"daftar   -> {OUT_MD.relative_to(PROJECT_ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
