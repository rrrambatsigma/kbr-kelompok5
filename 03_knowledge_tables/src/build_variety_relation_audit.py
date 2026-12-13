"""Audit relasi ketahanan varietas terhadap kutipan sumbernya.

Untuk setiap relasi ``tahanTerhadap``/``rentanTerhadap``, periksa:
- apakah nama varietas muncul di kutipan;
- apakah kutipan punya penanda tahan/toleran atau rentan/peka;
- apakah node bukti tersedia.

Laporan ini tidak mengubah ontology. Jalankan setelah materialisasi.
"""

from __future__ import annotations

import json
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import RDF, RDFS

ROOT = Path(__file__).resolve().parents[2]
INFERRED = ROOT / "04_ontology" / "ontology_md_inferred.ttl"
OUT_MD = ROOT / "03_knowledge_tables" / "reports" / "VARIETY_RELATION_AUDIT.md"
OUT_JSON = ROOT / "03_knowledge_tables" / "reports" / "VARIETY_RELATION_AUDIT.json"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
def label(graph: Graph, node) -> str:
    return str(graph.value(node, RDFS.label) or str(node).rsplit("#", 1)[-1])


def audit_relation(graph: Graph, variety, disease, relation: str) -> dict[str, object]:
    variety_label = label(graph, variety)
    quotes = [
        str(value)
        for evidence in graph.objects(variety, KBR.didukungOleh)
        for value in graph.objects(evidence, KBR.kutipanSumber)
        if value is not None
    ]
    quote = " ".join(quotes).strip()
    lower = quote.lower()
    name_ok = variety_label.lower() in lower
    marker_ok = (
        any(marker in lower for marker in ("tahan", "toleran"))
        if relation == "tahan"
        else any(marker in lower for marker in ("rentan", "peka"))
    )
    if not quote:
        status = "missing-evidence"
        note = "Tidak ada kutipan pada node bukti varietas."
    elif name_ok and marker_ok:
        status = "ok"
        note = "Nama varietas dan penanda relasi ada di kutipan."
    elif marker_ok and not name_ok:
        stem = variety_label.split("-")[0].split()[0].lower()
        number = "".join(ch for ch in variety_label if ch.isdigit())
        list_ok = stem in lower and (number == "" or number in lower)
        status = "ok-list" if list_ok else "review-format"
        note = (
            "Nama varietas ditulis sebagai deret/daftar angka pada kutipan."
            if list_ok
            else "Penanda relasi ada, tetapi nama varietas belum jelas di kutipan."
        )
    elif name_ok and not marker_ok:
        status = "review-relation"
        note = "Nama varietas ada, tetapi penanda relasi tidak eksplisit."
    else:
        status = "review"
        note = "Kutipan belum mendukung nama dan relasi secara eksplisit."
    return {
        "variety": variety_label,
        "disease": label(graph, disease),
        "relation": relation,
        "status": status,
        "note": note,
        "quote": quote,
    }


def main() -> int:
    graph = Graph()
    graph.parse(INFERRED, format="turtle")

    rows: list[dict[str, object]] = []
    plants = sorted(
        graph.subjects(RDF.type, KBR.TanamanPangan),
        key=lambda item: label(graph, item),
    )
    for plant_iri in plants:
        for variety in graph.objects(plant_iri, KBR.memilikiVarietas):
            for relation, predicate in (
                ("tahan", KBR.tahanTerhadap),
                ("rentan", KBR.rentanTerhadap),
            ):
                for disease in graph.objects(variety, predicate):
                    item = audit_relation(graph, variety, disease, relation)
                    item["plant"] = label(graph, plant_iri)
                    rows.append(item)

    status_counts: dict[str, int] = {}
    for row in rows:
        status = str(row["status"])
        status_counts[status] = status_counts.get(status, 0) + 1

    report = {
        "total_relations": len(rows),
        "status_counts": status_counts,
        "relations": rows,
    }
    OUT_JSON.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    lines = [
        "# Audit Relasi Ketahanan Varietas",
        "",
        "> Dibuat otomatis oleh `03_knowledge_tables/src/build_variety_relation_audit.py`.",
        "",
        f"Total relasi: **{len(rows)}**.",
        "",
        "| Status | Jumlah |",
        "|---|---:|",
    ]
    for status, count in sorted(status_counts.items()):
        lines.append(f"| {status} | {count} |")

    for status in ("missing-evidence", "review-relation", "review", "review-format", "ok-list", "ok"):
        selected = [row for row in rows if row["status"] == status]
        if not selected:
            continue
        lines.extend(
            [
                "",
                f"## {status}",
                "",
                "| Tanaman | Varietas | Relasi | Penyakit | Catatan |",
                "|---|---|---|---|---|",
            ]
        )
        for row in selected:
            lines.append(
                f"| {row['plant']} | {row['variety']} | {row['relation']} | "
                f"{row['disease']} | {row['note']} |"
            )

    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"laporan -> {OUT_MD}")
    print(f"laporan -> {OUT_JSON}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
