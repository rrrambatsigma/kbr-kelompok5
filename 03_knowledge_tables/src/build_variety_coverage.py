"""Laporan cakupan data ketahanan varietas untuk M3.

Membaca ontology hasil inference dan menulis laporan per tanaman:
- jumlah varietas;
- penyakit risiko lingkungan;
- penyakit risiko yang sudah punya data tahan/rentan;
- penyakit dan varietas yang masih menjadi gap.

Jalankan setelah ``04_ontology/materialize_inferred.py``::

    python 03_knowledge_tables/src/build_variety_coverage.py
"""

from __future__ import annotations

import json
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import RDF, RDFS

ROOT = Path(__file__).resolve().parents[2]
ONTOLOGY = ROOT / "04_ontology" / "ontology_md_inferred.ttl"
REPORT_DIR = ROOT / "03_knowledge_tables" / "reports"
REPORT_MD = REPORT_DIR / "VARIETY_COVERAGE.md"
REPORT_JSON = REPORT_DIR / "VARIETY_COVERAGE.json"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
def label(graph: Graph, node) -> str:
    return str(graph.value(node, RDFS.label) or str(node).rsplit("#", 1)[-1])


def main() -> int:
    graph = Graph()
    graph.parse(ONTOLOGY, format="turtle")

    report: dict[str, object] = {
        "ontology": str(ONTOLOGY.relative_to(ROOT)).replace("\\", "/"),
        "plants": [],
    }

    plants = sorted(
        graph.subjects(RDF.type, KBR.TanamanPangan),
        key=lambda item: label(graph, item),
    )
    for plant_iri in plants:
        plant = str(plant_iri).rsplit("#", 1)[-1]
        varieties = list(graph.objects(plant_iri, KBR.memilikiVarietas))
        risk_diseases = [
            disease
            for disease in set(graph.objects(plant_iri, KBR.diserangPenyakit))
            if any(graph.objects(disease, KBR.dipengaruhiOleh))
        ]
        risk_diseases.sort(key=lambda item: label(graph, item))

        diseases = []
        for disease in risk_diseases:
            resistant = [
                variety
                for variety in varieties
                if disease in set(graph.objects(variety, KBR.tahanTerhadap))
            ]
            susceptible = [
                variety
                for variety in varieties
                if disease in set(graph.objects(variety, KBR.rentanTerhadap))
            ]
            diseases.append(
                {
                    "id": str(disease).rsplit("#", 1)[-1],
                    "label": label(graph, disease),
                    "varieties_with_data": len(resistant) + len(susceptible),
                    "resistant": len(resistant),
                    "susceptible": len(susceptible),
                    "total_varieties": len(varieties),
                    "resistant_labels": [label(graph, item) for item in resistant],
                    "susceptible_labels": [label(graph, item) for item in susceptible],
                }
            )

        covered = [item for item in diseases if item["varieties_with_data"] > 0]
        missing = [item for item in diseases if item["varieties_with_data"] == 0]
        report["plants"].append(
            {
                "id": plant,
                "label": label(graph, plant_iri),
                "varieties": len(varieties),
                "risk_diseases": len(diseases),
                "diseases_with_data": len(covered),
                "missing_diseases": [item["label"] for item in missing],
                "gap_status": "sumber belum ditemukan" if missing else "lengkap",
                "diseases": diseases,
            }
        )

    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_JSON.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    lines = [
        "# Cakupan Data Ketahanan Varietas",
        "",
        "> Dibuat otomatis oleh `03_knowledge_tables/src/build_variety_coverage.py`.",
        "",
        "| Tanaman | Varietas | Penyakit risiko | Punya data | Gap |",
        "|---|---:|---:|---:|---:|",
    ]
    for plant in report["plants"]:
        lines.append(
            f"| {plant['label']} | {plant['varieties']} | {plant['risk_diseases']} | "
            f"{plant['diseases_with_data']} | {len(plant['missing_diseases'])} |"
        )

    for plant in report["plants"]:
        lines.extend(
            [
                "",
                f"## {plant['label']}",
                "",
                "| Penyakit risiko | Tahan | Rentan | Total varietas | Status |",
                "|---|---:|---:|---:|---|",
            ]
        )
        for disease in plant["diseases"]:
            status = "ada data" if disease["varieties_with_data"] > 0 else "belum ada data"
            lines.append(
                f"| {disease['label']} | {disease['resistant']} | "
                f"{disease['susceptible']} | {disease['total_varieties']} | {status} |"
            )
        if plant["missing_diseases"]:
            lines.extend(
                [
                    "",
                    "Gap: " + ", ".join(plant["missing_diseases"]) + ".",
                    "",
                    "Status gap: sumber belum ditemukan untuk "
                    + str(len(plant["missing_diseases"]))
                    + " penyakit risiko.",
                ]
            )

    REPORT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"laporan -> {REPORT_MD}")
    print(f"laporan -> {REPORT_JSON}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
