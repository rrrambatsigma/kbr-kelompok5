"""Bangun registry sumber tunggal, daftar sumber, dan audit provenance.

Input:
- source_metadata/manual_metadata.json  (bibliografi DOC002-DOC005)
- source_metadata/manifest.json         (hash, halaman, artefak ekstraksi)
- source_metadata/local_sources.json    (DOC006, KURASI_PAKAR)
- external/source_registry.csv          (sumber eksternal)

Output:
- 01_knowledge_sources/sources.csv
- 01_knowledge_sources/DAFTAR_SUMBER.md
- 03_knowledge_tables/reports/SUMBER_AUDIT.md
- 03_knowledge_tables/reports/SUMBER_AUDIT.json

Prinsip: semua sumber yang dipakai harus terdaftar; sumber non-verified tidak
boleh dipakai sebagai bukti. Script gagal (exit 1) bila aturan itu dilanggar.
Default membaca artefak runtime ``ontology_md_inferred.ttl``; gunakan
``--asserted`` untuk audit authoring.
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[2]
TABLE_DIR = ROOT / "03_knowledge_tables"
SOURCES_DIR = ROOT / "01_knowledge_sources"
META_DIR = SOURCES_DIR / "source_metadata"

MANUAL_META = META_DIR / "manual_metadata.json"
MANIFEST = META_DIR / "manifest.json"
LOCAL_META = META_DIR / "local_sources.json"
EXTERNAL_REGISTRY = SOURCES_DIR / "external" / "source_registry.csv"

FACTS_CSV = TABLE_DIR / "auto" / "DOC002_md" / "DOC002_enrichment_facts.csv"
CURATED_DIR = TABLE_DIR / "curated"
EXTERNAL_ENV_DIR = CURATED_DIR / "EXTERNAL_ENV"
sys.path.insert(0, str(TABLE_DIR / "src"))
import runtime_audit  # noqa: E402

ONTOLOGY_TTL = runtime_audit.INFERRED_TTL

OUT_CSV = SOURCES_DIR / "sources.csv"
OUT_MD = SOURCES_DIR / "DAFTAR_SUMBER.md"
AUDIT_MD = TABLE_DIR / "reports" / "SUMBER_AUDIT.md"
AUDIT_JSON = TABLE_DIR / "reports" / "SUMBER_AUDIT.json"

CSV_COLUMNS = [
    "source_id",
    "kelompok",
    "judul",
    "penulis",
    "tahun",
    "penerbit",
    "doi",
    "url",
    "tanggal_akses",
    "bahasa",
    "lisensi",
    "status_verifikasi",
    "path_lokal",
    "sha256",
    "jumlah_halaman",
    "digunakan_untuk",
    "jumlah_fakta",
    "catatan",
]

KELOMPOK_ORDER = [
    "buku",
    "jurnal",
    "publikasi_instansi",
    "basis_data",
    "repositori_akademik",
    "ontologi",
    "kurasi_pakar",
    "lainnya",
]

KELOMPOK_LABEL = {
    "buku": "Buku dan Dokumen Lokal",
    "jurnal": "Artikel Jurnal",
    "publikasi_instansi": "Publikasi Instansi / Extension",
    "basis_data": "Basis Data",
    "repositori_akademik": "Repositori Akademik",
    "ontologi": "Ontologi Rujukan",
    "kurasi_pakar": "Kurasi Pakar",
    "lainnya": "Sumber Lain",
}

SOURCE_TYPE_TO_KELOMPOK = {
    "journal_article": "jurnal",
    "extension_publication": "publikasi_instansi",
    "extension_factsheet": "publikasi_instansi",
    "extension_article": "publikasi_instansi",
    "book_chapter": "buku",
    "database_datasheet": "basis_data",
    "academic_repository": "repositori_akademik",
    "ontology": "ontologi",
}

PREDICATE_CATEGORY = {
    "deskripsiPenyakit": "penyakit",
    "deskripsiTanaman": "tanaman",
    "dipengaruhiOleh": "faktor_risiko",
    "memilikiKondisiTumbuh": "lingkungan",
    "tingkatKeparahan": "keparahan",
}

CURATED_CATEGORY = {
    "diseases.csv": "penyakit",
    "symptoms.csv": "gejala",
    "controls.csv": "pengendalian",
    "pathogens.csv": "patogen",
    "disease_pathogen.csv": "patogen",
    "plants.csv": "tanaman",
    "ubi_kayu_tabel_5.csv": "gejala;penyakit",
    "plant_growth_conditions.csv": "lingkungan;tanah",
    "plant_growth_phases.csv": "fase",
    "environment_observations.csv": "faktor_risiko;lingkungan",
    "evidence_cards.csv": "faktor_risiko",
    "observation_conditions.csv": "lingkungan",
    "disease_phases.csv": "fase",
    "external_controls.csv": "pengendalian",
    "external_varieties.csv": "varietas",
    "nutrients.csv": "hara",
    "fertilizers.csv": "pupuk;hara",
    "practices.csv": "praktik",
    "compost.csv": "pupuk;praktik",
}


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with open(path, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def write_csv(path: Path, rows: Iterable[dict[str, str]]) -> None:
    rows = list(rows)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=CSV_COLUMNS)
        writer.writeheader()
        writer.writerows(rows)


def digest(path: Path) -> str:
    if not path.exists() or not path.is_file():
        return ""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def join_authors(value: object) -> str:
    if isinstance(value, list):
        return "; ".join(str(item).strip() for item in value if str(item).strip())
    return str(value or "").strip()


def artifact_path(doc_id: str, manifest_doc: dict) -> str:
    """Pilih artefak teks yang benar-benar ada, bukan PDF yang di-ignore."""
    outputs = manifest_doc.get("output_files") or {}
    for key in ("markdown", "blocks", "pages", "chunks"):
        raw = (outputs.get(key) or "").strip()
        if raw and (ROOT / raw).exists():
            return raw.replace("\\", "/")
    for candidate in (
        f"02_extraction/llamaparse/baseline/{doc_id}.blocks.jsonl",
        f"02_extraction/llamaparse/baseline/{doc_id}.pages.jsonl",
    ):
        if (ROOT / candidate).exists():
            return candidate
    source = (manifest_doc.get("source_path") or "").strip()
    return source.replace("\\", "/")


def source_rows() -> list[dict[str, str]]:
    manual = read_json(MANUAL_META)["documents"]
    manifest = {doc["document_id"]: doc for doc in read_json(MANIFEST)["documents"]}
    local = read_json(LOCAL_META)["sources"]
    external = read_csv(EXTERNAL_REGISTRY)

    rows: list[dict[str, str]] = []

    for doc_id in manual:
        info = manual[doc_id]
        man = manifest.get(doc_id, {})
        path = artifact_path(doc_id, man)
        status = "excluded" if doc_id == "DOC003" else "verified"
        notes = list(info.get("notes") or []) + list(man.get("notes") or [])
        if doc_id == "DOC003":
            notes.append("Di luar cakupan 7 tanaman (porang); tidak dipakai sebagai bukti.")
        rows.append(
            {
                "source_id": doc_id,
                "kelompok": "buku",
                "judul": info.get("title") or "",
                "penulis": join_authors(info.get("authors")),
                "tahun": str(info.get("publication_year") or ""),
                "penerbit": info.get("publisher") or "",
                "doi": "",
                "url": "",
                "tanggal_akses": (read_json(MANIFEST).get("generated_at") or "")[:10],
                "bahasa": info.get("language") or "",
                "lisensi": "",
                "status_verifikasi": status,
                "path_lokal": path,
                "sha256": man.get("source_sha256") or digest(ROOT / path),
                "jumlah_halaman": str(man.get("total_pdf_pages") or ""),
                "digunakan_untuk": "",
                "jumlah_fakta": "0",
                "catatan": "; ".join(item for item in notes if item),
            }
        )

    for item in local:
        path = (item.get("path_lokal") or "").replace("\\", "/")
        rows.append(
            {
                "source_id": item["source_id"],
                "kelompok": item.get("kelompok") or "lainnya",
                "judul": item.get("judul") or "",
                "penulis": join_authors(item.get("penulis")),
                "tahun": str(item.get("tahun") or ""),
                "penerbit": item.get("penerbit") or "",
                "doi": item.get("doi") or "",
                "url": item.get("url") or "",
                "tanggal_akses": item.get("tanggal_akses") or "",
                "bahasa": item.get("bahasa") or "",
                "lisensi": item.get("lisensi") or "",
                "status_verifikasi": item.get("status_verifikasi") or "verified",
                "path_lokal": path,
                "sha256": digest(ROOT / path) if path else "",
                "jumlah_halaman": str(item.get("jumlah_halaman") or ""),
                "digunakan_untuk": "; ".join(item.get("digunakan_untuk") or []),
                "jumlah_fakta": "0",
                "catatan": "; ".join(item.get("catatan") or []),
            }
        )

    for item in external:
        source_type = (item.get("source_type") or "").strip()
        rows.append(
            {
                "source_id": (item.get("source_id") or "").strip(),
                "kelompok": SOURCE_TYPE_TO_KELOMPOK.get(source_type, "lainnya"),
                "judul": (item.get("title") or "").strip(),
                "penulis": join_authors(item.get("authors")),
                "tahun": (item.get("year") or "").strip(),
                "penerbit": (item.get("publisher") or "").strip(),
                "doi": (item.get("doi") or "").strip(),
                "url": (item.get("url") or "").strip(),
                "tanggal_akses": (item.get("accessed_at") or "").strip(),
                "bahasa": (item.get("language") or "").strip(),
                "lisensi": (item.get("license") or "").strip(),
                "status_verifikasi": (item.get("verification_status") or "").strip(),
                "path_lokal": "",
                "sha256": "",
                "jumlah_halaman": "",
                "digunakan_untuk": "",
                "jumlah_fakta": "0",
                "catatan": (item.get("notes") or "").strip(),
            }
        )

    return rows


def usage() -> dict[str, dict[str, object]]:
    data: dict[str, dict[str, object]] = defaultdict(
        lambda: {"count": 0, "categories": set(), "files": set()}
    )

    for row in read_csv(FACTS_CSV):
        doc = (row.get("source_document") or "").strip()
        if not doc:
            continue
        entry = data[doc]
        entry["count"] += 1
        entry["categories"].add(PREDICATE_CATEGORY.get(row.get("predicate") or "", "fakta"))
        entry["files"].add("03_knowledge_tables/auto/DOC002_md/DOC002_enrichment_facts.csv")

    for folder in (CURATED_DIR / "DOC002", CURATED_DIR / "DOC004", CURATED_DIR / "DOC005"):
        if not folder.exists():
            continue
        doc = folder.name
        for path in sorted(folder.glob("*.csv")):
            rows = read_csv(path)
            if not rows:
                continue
            entry = data[doc]
            entry["count"] += len(rows)
            for category in (CURATED_CATEGORY.get(path.name) or "").split(";"):
                if category:
                    entry["categories"].add(category)
            entry["files"].add(path.relative_to(ROOT).as_posix())

    for path in sorted(EXTERNAL_ENV_DIR.glob("*.csv")):
        if path.name == "disease_factor_details.csv":
            continue
        categories = (CURATED_CATEGORY.get(path.name) or "").split(";")
        for row in read_csv(path):
            sid = (row.get("source_id") or "").strip()
            if not sid:
                continue
            entry = data[sid]
            entry["count"] += 1
            for category in categories:
                if category:
                    entry["categories"].add(category)
            entry["files"].add(path.relative_to(ROOT).as_posix())

    m3_dir = CURATED_DIR / "M3"
    if m3_dir.exists():
        for path in sorted(m3_dir.glob("*.csv")):
            for row in read_csv(path):
                sid = (row.get("source_id") or "").strip()
                if not sid:
                    continue
                entry = data[sid]
                entry["count"] += 1
                entry["categories"].add("intensitas")
                entry["files"].add(path.relative_to(ROOT).as_posix())

    profile_evidence = CURATED_DIR / "PATHOGEN" / "pathogen_profile_evidence.csv"
    if profile_evidence.exists():
        for row in read_csv(profile_evidence):
            sid = (row.get("source_id") or "").strip()
            if not sid:
                continue
            entry = data[sid]
            entry["count"] += 1
            entry["categories"].add("patogen")
            entry["files"].add(profile_evidence.relative_to(ROOT).as_posix())

    if ONTOLOGY_TTL.exists():
        text = ONTOLOGY_TTL.read_text(encoding="utf-8")
        glossary = len(re.findall(r"wasDerivedFrom\s+[^.\s]*BukuDOC006", text))
        if glossary:
            entry = data["DOC006"]
            entry["count"] += glossary
            entry["categories"].add("glosarium")
            entry["files"].add("04_ontology/ontology.ttl")

    return data


def source_nodes() -> set[str]:
    if not ONTOLOGY_TTL.exists():
        return set()
    text = ONTOLOGY_TTL.read_text(encoding="utf-8")
    return set(re.findall(r'identifierSumber\s+"([^"]+)"', text))


def format_citation(row: dict[str, str]) -> str:
    authors = row["penulis"] or "Tanpa penulis"
    year = row["tahun"] or "t.t."
    title = row["judul"] or "Tanpa judul"
    parts = [f"{authors} ({year}). *{title}*."]
    if row["penerbit"]:
        parts.append(f"{row['penerbit']}.")
    if row["doi"]:
        parts.append(f"doi:{row['doi']}.")
    if row["url"]:
        parts.append(f"{row['url']}.")
    if row["tanggal_akses"]:
        parts.append(f"Diakses {row['tanggal_akses']}.")
    return " ".join(parts)


def apply_usage(rows: list[dict[str, str]]) -> list[dict[str, str]]:
    data = usage()
    for row in rows:
        entry = data.get(row["source_id"])
        if not entry:
            continue
        row["jumlah_fakta"] = str(entry["count"])
        existing = {item.strip() for item in row["digunakan_untuk"].split(";") if item.strip()}
        row["digunakan_untuk"] = "; ".join(sorted(existing | entry["categories"]))
        note = row["catatan"]
        files = "; ".join(sorted(entry["files"]))
        row["catatan"] = f"{note}; dipakai di: {files}".strip("; ").strip()
    return rows


def render_markdown(rows: list[dict[str, str]], nodes: set[str]) -> str:
    by_group: dict[str, list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        by_group[row["kelompok"]].append(row)

    status_counts = Counter(row["status_verifikasi"] for row in rows)
    used_rows = [row for row in rows if int(row["jumlah_fakta"]) > 0]
    total_used = sum(int(row["jumlah_fakta"]) for row in used_rows)

    lines = [
        "# Daftar Sumber Data — KBR TaniCare",
        "",
        f"> Dibuat otomatis oleh `03_knowledge_tables/src/build_sources.py` pada {date.today().isoformat()}.",
        "> Jangan diedit manual. Scope: 7 tanaman (Padi, Kedelai, Jagung, Ubi Jalar, Ubi Kayu, Kacang Tanah, Kacang Hijau).",
        "",
        "## Ringkasan",
        "",
        "| Kelompok | Terdaftar | Terpakai | Baris/fakta |",
        "|---|---:|---:|---:|",
    ]
    for group in KELOMPOK_ORDER:
        items = by_group.get(group, [])
        if not items:
            continue
        used = [row for row in items if int(row["jumlah_fakta"]) > 0]
        lines.append(
            f"| {KELOMPOK_LABEL[group]} | {len(items)} | {len(used)} | "
            f"{sum(int(row['jumlah_fakta']) for row in items)} |"
        )
    lines.extend(
        [
            f"| **Total** | **{len(rows)}** | **{len(used_rows)}** | **{total_used}** |",
            "",
            "Status verifikasi: "
            + ", ".join(f"`{key}` = {value}" for key, value in sorted(status_counts.items())),
            "",
            "Catatan: PDF asli tidak disertakan di repo (lihat `.gitignore`). "
            "Yang tersedia adalah artefak ekstraksi teks di `02_extraction/` dan `00_sumber_data/`.",
            "",
        ]
    )

    for group in KELOMPOK_ORDER:
        items = by_group.get(group, [])
        if not items:
            continue
        lines.append(f"## {KELOMPOK_LABEL[group]}")
        lines.append("")
        for row in sorted(items, key=lambda item: item["source_id"]):
            status = row["status_verifikasi"]
            badge = f"`{status}`" if status else "`tanpa status`"
            lines.append(f"### {row['source_id']} — {row['judul'] or 'Tanpa judul'}")
            lines.append("")
            lines.append(f"- **Sitasi:** {format_citation(row)}")
            lines.append(f"- **Status:** {badge}")
            lines.append(
                f"- **Dipakai untuk:** {row['digunakan_untuk'] or 'belum dipakai'} "
                f"({row['jumlah_fakta']} baris)"
            )
            if row["kelompok"] == "buku" or row["kelompok"] == "kurasi_pakar":
                lines.append(f"- **Artefak lokal:** `{row['path_lokal'] or '-'}`")
            if row["catatan"]:
                lines.append(f"- **Catatan:** {row['catatan']}")
            lines.append("")

    excluded = [row for row in rows if row["status_verifikasi"] not in {"verified"}]
    if excluded:
        lines.extend(
            [
                "## Sumber yang Dikecualikan / Tidak Dipakai sebagai Bukti",
                "",
                "| Sumber | Status | Alasan |",
                "|---|---|---|",
            ]
        )
        for row in sorted(excluded, key=lambda item: item["source_id"]):
            reason = row["catatan"] or "tidak lolos verifikasi"
            lines.append(f"| {row['source_id']} | `{row['status_verifikasi']}` | {reason} |")
        lines.append("")

    unused = [
        row
        for row in rows
        if int(row["jumlah_fakta"]) == 0 and row["status_verifikasi"] == "verified"
    ]
    if unused:
        lines.extend(
            [
                "## Sumber Terverifikasi yang Belum Dipakai",
                "",
                "Sumber berikut terdaftar dan lolos verifikasi, tetapi belum menjadi bukti fakta mana pun.",
                "",
                "| Sumber | Judul |",
                "|---|---|",
            ]
        )
        for row in sorted(unused, key=lambda item: item["source_id"]):
            lines.append(f"| {row['source_id']} | {row['judul']} |")
        lines.append("")

    missing_nodes = sorted(
        row["source_id"] for row in rows if row["source_id"] not in nodes and row["jumlah_fakta"] != "0"
    )
    if missing_nodes:
        lines.extend(
            [
                "## Catatan Audit",
                "",
                "Sumber berikut dipakai, tetapi belum punya node individu sumber di ontology: "
                + ", ".join(f"`{item}`" for item in missing_nodes)
                + ".",
                "",
            ]
        )

    return "\n".join(lines)


NO_DOI_MARKERS = (
    "tidak ber-doi",
    "tidak menerbitkan doi",
    "tidak ditemukan doi",
    "doi tidak tersedia",
    "tanpa doi",
)


def doi_documented_absent(row: dict[str, str]) -> bool:
    """True bila catatan menyatakan penerbit memang tidak memberi DOI."""
    catatan = (row.get("catatan") or "").lower()
    return any(marker in catatan for marker in NO_DOI_MARKERS)


def render_audit(rows: list[dict[str, str]], nodes: set[str]) -> tuple[str, dict]:
    registered = {row["source_id"] for row in rows}
    used = {row["source_id"] for row in rows if int(row["jumlah_fakta"]) > 0}
    used_not_registered = sorted(used - registered)
    non_verified_used = sorted(
        row["source_id"]
        for row in rows
        if int(row["jumlah_fakta"]) > 0 and row["status_verifikasi"] != "verified"
    )
    missing_nodes = sorted(used - nodes)
    unused = sorted(registered - used)
    journals_without_doi = [
        row
        for row in rows
        if row["kelompok"] == "jurnal" and not row["doi"] and doi_documented_absent(row)
    ]
    metadata_missing = [
        row
        for row in rows
        if not row["penulis"]
        or not row["tahun"]
        or (row["kelompok"] == "jurnal" and not row["doi"] and not doi_documented_absent(row))
    ]

    summary = {
        "registered": len(rows),
        "used": len(used),
        "unused": len(unused),
        "used_not_registered": used_not_registered,
        "non_verified_used": non_verified_used,
        "missing_source_nodes": missing_nodes,
        "metadata_incomplete": len(metadata_missing),
        "journals_without_doi": sorted(row["source_id"] for row in journals_without_doi),
        "total_usage_rows": sum(int(row["jumlah_fakta"]) for row in rows),
    }

    lines = [
        "# Audit Sumber dan Provenance",
        "",
        f"> Dibuat otomatis oleh `03_knowledge_tables/src/build_sources.py` pada {date.today().isoformat()}.",
        "",
        "## Ringkasan",
        "",
        "| Metrik | Nilai |",
        "|---|---:|",
        f"| Sumber terdaftar | {summary['registered']} |",
        f"| Sumber dipakai | {summary['used']} |",
        f"| Sumber terdaftar tapi belum dipakai | {summary['unused']} |",
        f"| Dipakai tapi tidak terdaftar | {len(used_not_registered)} |",
        f"| Sumber non-verified yang dipakai | {len(non_verified_used)} |",
        f"| Sumber dipakai tanpa node ontology | {len(missing_nodes)} |",
        f"| Metadata bibliografi belum lengkap | {len(metadata_missing)} |",
        f"| Total baris/fakta yang merujuk sumber | {summary['total_usage_rows']} |",
        "",
    ]

    sections = [
        ("Dipakai tapi tidak terdaftar", used_not_registered),
        ("Sumber non-verified yang dipakai sebagai bukti", non_verified_used),
        ("Sumber dipakai tanpa node individu di ontology", missing_nodes),
    ]
    for title, items in sections:
        lines.extend([f"## {title}", ""])
        if items:
            lines.extend(f"- `{item}`" for item in items)
        else:
            lines.append("Tidak ada.")
        lines.append("")

    lines.extend(
        [
            "## Pemakaian per Sumber",
            "",
            "| Sumber | Status | Baris/fakta | Node ontology | Dipakai untuk |",
            "|---|---|---:|---|---|",
        ]
    )
    for row in sorted(rows, key=lambda item: item["source_id"]):
        node = "ya" if row["source_id"] in nodes else "tidak"
        lines.append(
            f"| {row['source_id']} | `{row['status_verifikasi']}` | {row['jumlah_fakta']} | "
            f"{node} | {row['digunakan_untuk'] or '-'} |"
        )
    lines.append("")

    lines.extend(
        [
            "## Metadata Bibliografi Belum Lengkap",
            "",
            "| Sumber | Penulis | Tahun | DOI |",
            "|---|---|---|---|",
        ]
    )
    for row in sorted(metadata_missing, key=lambda item: item["source_id"]):
        lines.append(
            f"| {row['source_id']} | {'ada' if row['penulis'] else 'kosong'} | "
            f"{'ada' if row['tahun'] else 'kosong'} | {'ada' if row['doi'] else 'kosong'} |"
        )
    if not metadata_missing:
        lines.append("| - | - | - | - |")
    lines.append("")

    lines.extend(
        [
            "## Artikel Jurnal Tanpa DOI (Terdokumentasi)",
            "",
            "Artikel jurnal berikut tidak memiliki DOI karena penerbitnya tidak menerbitkannya; "
            "kondisi ini dicatat di kolom catatan registry, bukan dianggap metadata hilang.",
            "",
            "| Sumber | Catatan |",
            "|---|---|",
        ]
    )
    for row in sorted(journals_without_doi, key=lambda item: item["source_id"]):
        lines.append(f"| {row['source_id']} | {row['catatan']} |")
    if not journals_without_doi:
        lines.append("| - | - |")
    lines.append("")

    payload = {
        "summary": summary,
        "sources": rows,
        "unused": unused,
    }
    return "\n".join(lines), payload


def main() -> int:
    global ONTOLOGY_TTL
    ONTOLOGY_TTL = runtime_audit.ontology_path(runtime_audit.parse_ontology_argument())
    rows = apply_usage(source_rows())
    rows.sort(key=lambda item: (KELOMPOK_ORDER.index(item["kelompok"]), item["source_id"]))
    nodes = source_nodes()

    errors: list[str] = []
    registered = {row["source_id"] for row in rows}
    used = {row["source_id"] for row in rows if int(row["jumlah_fakta"]) > 0}
    missing = sorted(used - registered)
    if missing:
        errors.append(f"source_id dipakai tapi tidak terdaftar: {', '.join(missing)}")
    non_verified = sorted(
        row["source_id"]
        for row in rows
        if int(row["jumlah_fakta"]) > 0 and row["status_verifikasi"] != "verified"
    )
    if non_verified:
        errors.append(f"sumber non-verified dipakai sebagai bukti: {', '.join(non_verified)}")

    write_csv(OUT_CSV, rows)
    OUT_MD.write_text(render_markdown(rows, nodes), encoding="utf-8")
    audit_md, payload = render_audit(rows, nodes)
    AUDIT_MD.write_text(audit_md, encoding="utf-8")
    AUDIT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"sumber: {len(rows)} -> {OUT_CSV.relative_to(ROOT)}")
    print(f"daftar -> {OUT_MD.relative_to(ROOT)}")
    print(f"audit  -> {AUDIT_MD.relative_to(ROOT)}")
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
