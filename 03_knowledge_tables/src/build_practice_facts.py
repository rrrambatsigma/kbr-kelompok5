"""Bangun tabel praktik tanaman dari knowledge table DOC004.

Sumber: ``curated/DOC004/practices.csv``, ``fertilizers.csv``, ``compost.csv``.
Setiap baris mewarisi kutipan verbatim dan locator DOC004. Praktik yang
dinyatakan umum ditandai ``berlaku_umum=true`` dan boleh dipetakan ke 7 tanaman;
klaim spesifik tanaman hanya dipakai bila sumber menyebut tanaman itu.
"""

from __future__ import annotations

import csv
import re
import sys
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
ONTO_DIR = PROJECT_ROOT / "04_ontology"
sys.path.insert(0, str(ONTO_DIR))

import knowledge  # noqa: E402

DOC004_DIR = TABLE_DIR / "curated" / "DOC004"
OUT_CSV = TABLE_DIR / "curated" / "EXTERNAL_ENV" / "plant_practices.csv"
FACTOR_CSV = TABLE_DIR / "curated" / "EXTERNAL_ENV" / "disease_factor_details.csv"
VARIETY_CSV = TABLE_DIR / "curated" / "EXTERNAL_ENV" / "variety_suitability.csv"

FACTOR_COLUMNS = [
    "factor_id",
    "plant",
    "disease_local",
    "factor_local",
    "factor_class",
    "min_value",
    "max_value",
    "unit",
    "condition",
    "relation_type",
    "source_id",
    "locator",
    "quote",
    "confidence",
    "review_status",
    "notes",
]

ENV_DIR = TABLE_DIR / "curated" / "EXTERNAL_ENV"

COLUMNS = [
    "practice_id",
    "plant",
    "practice_local",
    "practice_label",
    "practice_class",
    "detail_type",
    "value",
    "unit",
    "timing",
    "method",
    "source_id",
    "source_document",
    "disease_local",
    "locator",
    "quote",
    "confidence",
    "review_status",
    "notes",
    "berlaku_umum",
]

VARIETY_COLUMNS = [
    "suitability_id",
    "plant",
    "variety_local",
    "variety_label",
    "target_local",
    "target_class",
    "relation",
    "source_id",
    "locator",
    "quote",
    "confidence",
    "review_status",
    "notes",
]

FERTILIZER_SOURCES = ("fertilizers.csv", "compost.csv")


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with open(path, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def pascal(text: str) -> str:
    return "".join(
        part[:1].upper() + part[1:]
        for part in re.split(r"[^0-9A-Za-z]+", text or "")
        if part
    )


def locator(row: dict[str, str]) -> str:
    parts = []
    page = (row.get("page") or "").strip()
    if page:
        parts.append(f"hal. {page}")
    for key in ("chunk_id", "source_block_id"):
        value = (row.get("source_block_id") or row.get("chunk_id") or "").strip()
        if value:
            parts.append(value)
            break
    return "; ".join(parts)


def base_row(row: dict[str, str]) -> dict[str, str]:
    return {
        "detail_type": (row.get("attribute") or "").strip(),
        "value": (row.get("value") or "").strip(),
        "unit": (row.get("unit") or "").strip(),
        "timing": "",
        "method": "",
        "source_id": "DOC004",
        "source_document": "DOC004",
        "disease_local": "",
        "locator": locator(row),
        "quote": (row.get("verbatim_text") or "").strip(),
        "confidence": "high",
        "review_status": (row.get("review_status") or "verified").strip(),
        "notes": (row.get("notes") or "").strip(),
    }


def practice_rows() -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    counter = 0

    for row in read_csv(DOC004_DIR / "practices.csv"):
        subject = (row.get("subject") or "").strip()
        practice_class = knowledge.PRACTICE_MAP.get(subject.lower())
        if not practice_class:
            continue
        for plant in knowledge.PLANT_ORDER:
            counter += 1
            rows.append(
                {
                    "practice_id": f"PPR_{counter:04d}",
                    "plant": plant,
                    "practice_local": f"Praktik{plant}{pascal(subject)}{pascal(row.get('attribute') or '')}",
                    "practice_label": subject,
                    "practice_class": practice_class,
                    **base_row(row),
                    "berlaku_umum": "true",
                }
            )

    for filename in FERTILIZER_SOURCES:
        for row in read_csv(DOC004_DIR / filename):
            subject = (row.get("subject") or "").strip()
            practice_class = knowledge.PRACTICE_MAP.get(subject.lower())
            if not practice_class:
                continue
            scope = [
                item.strip()
                for item in (row.get("plant_scope") or "").split(";")
                if item.strip()
            ]
            plants = scope or knowledge.PLANT_ORDER
            for plant in plants:
                counter += 1
                prefix = "Pupuk" if practice_class.startswith(("Pupuk", "Kompos")) else "Praktik"
                rows.append(
                    {
                        "practice_id": f"PPR_{counter:04d}",
                        "plant": plant,
                        "practice_local": f"{prefix}{plant}{pascal(subject)}{pascal(row.get('attribute') or '')}",
                        "practice_label": subject,
                        "practice_class": practice_class,
                        **base_row(row),
                        "berlaku_umum": "false" if scope else "true",
                    }
                )

    return rows


def control_rows(start: int) -> list[dict[str, str]]:
    """Praktik spesifik tanaman dari pengendalian DOC002/DOC005."""
    rows: list[dict[str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    counter = start - 1
    for doc in ("DOC005", "DOC002"):
        for row in read_csv(TABLE_DIR / "curated" / doc / "controls.csv"):
            plant = knowledge.PLANT_LOCAL.get((row.get("plant_id") or "").strip())
            if not plant or plant not in knowledge.PLANT_ORDER:
                continue
            quote = (row.get("verbatim_text") or "").strip()
            if not quote:
                continue
            category = (row.get("control_category") or "").strip()
            haystack = f"{category} {quote}".lower()
            classes = sorted(
                {
                    practice_class
                    for keyword, practice_class in knowledge.PRACTICE_MAP.items()
                    if keyword and keyword in haystack
                }
            )
            for practice_class in classes:
                key = (plant, practice_class, quote.lower())
                if key in seen:
                    continue
                seen.add(key)
                counter += 1
                page = (row.get("page_start") or "").strip()
                chunk = (row.get("chunk_id") or "").strip()
                locator = "; ".join(
                    part for part in (f"hal. {page}" if page else "", chunk) if part
                )
                rows.append(
                    {
                        "practice_id": f"PPR_{counter:04d}",
                        "plant": plant,
                        "practice_local": f"Praktik{plant}{pascal(practice_class)}{counter}",
                        "practice_label": category or practice_class,
                        "practice_class": practice_class,
                        "detail_type": "pengendalian",
                        "value": "",
                        "unit": "",
                        "timing": "",
                        "method": "",
                        "source_id": doc,
                        "source_document": doc,
                        "disease_local": "",
                        "locator": locator,
                        "quote": quote,
                        "confidence": "medium",
                        "review_status": (row.get("review_status") or "verified").strip(),
                        "notes": (row.get("control_id") or "").strip(),
                        "berlaku_umum": "false",
                    }
                )
    return rows


def factor_rows() -> list[dict[str, str]]:
    cards = {
        (row.get("card_id") or "").strip(): row
        for row in read_csv(ENV_DIR / "evidence_cards.csv")
    }
    rows: list[dict[str, str]] = []
    for row in read_csv(ENV_DIR / "environment_observations.csv"):
        source_id = (row.get("source_id") or "").strip()
        quote = (row.get("quote") or "").strip()
        disease = (row.get("disease_local") or "").strip()
        factor = (row.get("factor_local") or "").strip()
        if not (source_id and quote and disease and factor):
            continue
        card = cards.get((row.get("card_id") or "").strip(), {})
        rows.append(
            {
                "factor_id": (row.get("obs_id") or "").strip(),
                "plant": (row.get("plant") or "").strip(),
                "disease_local": disease,
                "factor_local": factor,
                "factor_class": (row.get("factor_class") or "").strip(),
                "min_value": (row.get("min_value") or "").strip(),
                "max_value": (row.get("max_value") or "").strip(),
                "unit": (row.get("unit") or "").strip(),
                "condition": (row.get("condition") or "").strip(),
                "relation_type": "environment",
                "source_id": source_id,
                "locator": (card.get("locator") or "").strip(),
                "quote": quote,
                "confidence": (row.get("confidence") or "medium").strip(),
                "review_status": (row.get("review_status") or "verified").strip(),
                "notes": (row.get("note") or "").strip(),
            }
        )
    return rows


def write_csv(path: Path, columns: list[str], rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)


def main() -> int:
    rows = practice_rows()
    rows.extend(control_rows(len(rows) + 1))
    write_csv(OUT_CSV, COLUMNS, rows)
    factors = factor_rows()
    write_csv(FACTOR_CSV, FACTOR_COLUMNS, factors)
    if not VARIETY_CSV.exists():
        write_csv(VARIETY_CSV, VARIETY_COLUMNS, [])
    print(f"praktik: {len(rows)} baris -> {OUT_CSV.relative_to(PROJECT_ROOT)}")
    print(f"faktor risiko: {len(factors)} baris -> {FACTOR_CSV.relative_to(PROJECT_ROOT)}")
    print(f"kelas: {len({row['practice_class'] for row in rows})}")
    print(f"tanaman: {len({row['plant'] for row in rows})}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
