"""Laporan penggunaan 37 aturan SWRL.

Laporan ini memisahkan tiga hal:
- aturan yang menghasilkan inferred fact pada data saat ini;
- aturan yang dipakai langsung oleh modul aplikasi;
- aturan yang hanya menjadi lapisan ontology / belum punya konsumen runtime.

Jalankan setelah ``materialize_inferred.py``::

    python 03_knowledge_tables/src/build_swrl_usage_report.py
"""

from __future__ import annotations

import json
from pathlib import Path

from rdflib import Graph, Namespace, RDF, URIRef
from rdflib.collection import Collection
from rdflib.namespace import RDFS

ROOT = Path(__file__).resolve().parents[2]
RULES = ROOT / "04_ontology" / "swrl_rules.ttl"
ASSERTED = ROOT / "04_ontology" / "ontology_md.ttl"
INFERRED = ROOT / "04_ontology" / "ontology_md_inferred.ttl"
OUT_MD = ROOT / "03_knowledge_tables" / "reports" / "SWRL_USAGE.md"
OUT_JSON = ROOT / "03_knowledge_tables" / "reports" / "SWRL_USAGE.json"

SWRL = Namespace("http://www.w3.org/2003/11/swrl#")

# Status runtime saat ini. ``M3-mapped`` berarti kategori M3 punya jembatan
# eksplisit ke kelas SWRL, tetapi aturan tetap dijalankan saat build.
USAGE: dict[str, tuple[str, str]] = {
    "Inang patogen dari penyakit yang disebabkan": (
        "M2",
        "Dipakai M2 untuk daftar tanaman inang patogen.",
    ),
    "Rekomendasi pengendalian spesifik penyakit": (
        "API-only",
        "Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya.",
    ),
    "Rekomendasi pengendalian umum tanaman": (
        "API-only",
        "Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya.",
    ),
    "Rekomendasi varietas tahan": (
        "API-only",
        "Dibaca endpoint /api/diseases/:id/recommendations; M3 memakai relasi tahanTerhadap mentah.",
    ),
    "Risiko lingkungan": (
        "API-only",
        "Dibaca endpoint /api/diseases/:id/recommendations; M3 menghitung risiko dari dipengaruhiOleh.",
    ),
    "Klasifikasi suhu rendah": (
        "M3-mapped",
        "Kategori M3 Suhu dingin dipetakan ke kelas SuhuRendah.",
    ),
    "Klasifikasi curah hujan rendah": (
        "M3-mapped",
        "Kategori M3 Curah hujan rendah dipetakan ke kelas CurahHujanRendah.",
    ),
    "Klasifikasi curah hujan sedang": (
        "M3-mapped",
        "Kategori M3 Curah hujan sedang dipetakan ke kelas CurahHujanSedang.",
    ),
    "Klasifikasi pH tanah masam": (
        "M3-mapped",
        "Kategori M3 Tanah asam dipetakan ke kelas pHMasam.",
    ),
    "Klasifikasi pH tanah netral": (
        "M3-mapped",
        "Kategori M3 Tanah netral dipetakan ke kelas pHNetral.",
    ),
    "Klasifikasi pH tanah basa": (
        "M3-mapped",
        "Kategori M3 Tanah basa dipetakan ke kelas pHBasa.",
    ),
}

DEFAULT_USAGE = (
    "accepted-ontology-only",
    "Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime.",
)


def head_signature(graph: Graph, rule) -> tuple[str, str]:
    head = graph.value(rule, SWRL.head)
    if head is None:
        return "", "?"
    atoms: list[str] = []
    for atom in Collection(graph, head):
        prop = graph.value(atom, SWRL.propertyPredicate)
        cls = graph.value(atom, SWRL.classPredicate)
        if prop is not None:
            atoms.append(f"property:{prop}")
        elif cls is not None:
            atoms.append(f"class:{cls}")
    return atoms[0] if atoms else "", " + ".join(atoms)


def count_output(graph: Graph, signature: str) -> int:
    if signature.startswith("property:"):
        prop = URIRef(signature.removeprefix("property:"))
        return len(set(graph.subject_objects(prop)))
    if signature.startswith("class:"):
        cls = URIRef(signature.removeprefix("class:"))
        return len(set(graph.subjects(RDF.type, cls)))
    return 0


def main() -> int:
    rules = Graph()
    rules.parse(RULES, format="turtle")
    asserted = Graph()
    asserted.parse(ASSERTED, format="turtle")
    inferred = Graph()
    inferred.parse(INFERRED, format="turtle")

    rows = []
    for rule in rules.subjects(RDF.type, SWRL.Imp):
        label = str(rules.value(rule, RDFS.label) or rule)
        signature, output = head_signature(rules, rule)
        before = count_output(asserted, signature)
        after = count_output(inferred, signature)
        fired = max(0, after - before)
        status, note = USAGE.get(label, DEFAULT_USAGE)
        firing_status = "fired" if fired > 0 else "inactive-no-data"
        rows.append(
            {
                "rule": label,
                "output": output,
                "fired": fired,
                "firing_status": firing_status,
                "status": status,
                "note": note,
            }
        )

    rows.sort(key=lambda item: (item["status"], item["rule"]))
    total = len(rows)
    fired_count = sum(1 for item in rows if item["fired"] > 0)
    zero_count = total - fired_count

    report = {
        "decision": "Opsi B: SWRL tetap lapisan ontology; modul memakai query mentah kecuali output yang sudah dibaca langsung.",
        "total_rules": total,
        "rules_with_inferred_facts": fired_count,
        "rules_without_inferred_facts": zero_count,
        "status_counts": {
            status: sum(1 for item in rows if item["status"] == status)
            for status in (
                "M2",
                "API-only",
                "M3-mapped",
                "accepted-ontology-only",
            )
        },
        "firing_counts": {
            status: sum(1 for item in rows if item["firing_status"] == status)
            for status in ("fired", "inactive-no-data")
        },
        "rules": rows,
    }
    OUT_JSON.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    lines = [
        "# Penggunaan Aturan SWRL",
        "",
        "> Dibuat otomatis oleh `03_knowledge_tables/src/build_swrl_usage_report.py`.",
        "",
        "**Keputusan arsitektur:** Opsi B ? SWRL tetap lapisan ontology. "
        "Modul memakai query mentah kecuali output yang sudah dibaca langsung.",
        "",
        f"- Total aturan: **{total}**.",
        f"- Menghasilkan inferred fact: **{fired_count}**.",
        f"- Belum menghasilkan inferred fact: **{zero_count}**.",
        "",
        "| Aturan | Output | Fired | Firing | Status | Catatan |",
        "|---|---|---:|---|---|---|",
    ]
    for item in rows:
        lines.append(
            f"| {item['rule']} | {item['output']} | {item['fired']} | "
            f"{item['firing_status']} | {item['status']} | {item['note']} |"
        )

    lines.extend(
        [
            "",
            "## Arti status",
            "",
            "- **M2**: output aturan dibaca langsung oleh modul M2.",
            "- **API-only**: output tersedia lewat endpoint rekomendasi penyakit, "
            "tetapi belum dipanggil halaman utama.",
            "- **M3-mapped**: kategori M3 punya jembatan eksplisit ke kelas SWRL.",
            "- **accepted-ontology-only**: diterima sebagai lapisan ontology, "
            "bukan konsumen runtime.",
            "- **fired**: menghasilkan minimal satu inferred fact.",
            "- **inactive-no-data**: belum menghasilkan fact karena data/input belum tersedia.",
        ]
    )
    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"laporan -> {OUT_MD}")
    print(f"laporan -> {OUT_JSON}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
