"""Audit kelengkapan detail lingkungan, praktik budidaya, dan faktor risiko.

Membaca artefak ontology enrichment runtime (04_ontology/ontology_md_inferred.ttl)
lalu menghitung cakupan detail per tanaman, penyakit, dan varietas. Output berupa
markdown + JSON di reports/ agar gap "belum diekstrak" vs "tidak ada di sumber"
bisa ditinjau. Gunakan ``--asserted`` untuk audit authoring.
"""

from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import RDF

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
ONTO_DIR = PROJECT_ROOT / "04_ontology"
sys.path.insert(0, str(ONTO_DIR))
import knowledge  # noqa: E402
import runtime_audit  # noqa: E402

ONTOLOGY_TTL = runtime_audit.INFERRED_TTL
REPORT_MD = TABLE_DIR / "reports" / "ENV_PRACTICE_GAP_AUDIT.md"
REPORT_JSON = TABLE_DIR / "reports" / "ENV_PRACTICE_GAP_AUDIT.json"

K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")

ENV_CLASSES = (
    "Suhu",
    "KelembapanUdara",
    "KelembapanTanah",
    "CurahHujan",
    "Musim",
    "Iklim",
    "IntensitasCahaya",
    "KetinggianTempat",
    "Angin",
)

SOIL_CLASSES = (
    "KeradaanTanah",
    "KondisiTanah",
    "KondisiDrainase",
    "TeksturTanah",
    "DerajatKeasamanTanah",
    "StatusHara",
    "BahanOrganik",
    "JenisTanah",
)

PRACTICE_CLASSES = (
    "FaktorBudidaya",
    "PraktikPemupukanBerimbang",
    "PemupukanNitrogenBerlebih",
    "PemupukanOrganik",
    "PemupukanPresisi",
    "PupukHayati",
    "PraktikRotasiTanaman",
    "JarakTanam",
    "Pengairan",
    "Mulsa",
    "Sanitasi",
    "PengolahanTanah",
    "PraktikPenggunaanBenihSehat",
    "Pupuk",
    "Kompos",
    "PupukUrea",
    "PupukNPK",
    "PupukKCl",
    "PupukSP36",
    "PupukOrganikCair",
    "PupukKandang",
)

RISK_CLASSES = (
    "PenyakitRisikoTanahLembap",
    "PenyakitRisikoDrainaseBuruk",
    "PenyakitRisikoCurahHujanTinggi",
    "PenyakitRisikoPemupukanNBerlebih",
    "PenyakitRisikoTanahMasam",
    "PenyakitRisikoMusimHujan",
)

PLANTS = tuple(knowledge.PLANT_ORDER)


def local(uri) -> str:
    return str(uri).split("#")[-1]


def load_graph() -> Graph:
    graph = Graph()
    graph.parse(ONTOLOGY_TTL, format="turtle")
    return graph


def classes_of(graph: Graph, subject) -> set[str]:
    return {local(obj) for obj in graph.objects(subject, RDF.type)}


def has_any_type(graph: Graph, subject, candidates: tuple[str, ...]) -> bool:
    types = classes_of(graph, subject)
    return any(item in types for item in candidates)


def build_report(graph: Graph) -> dict:
    plants = [node for node in graph.subjects(RDF.type, K.TanamanPangan)]
    diseases = [node for node in graph.subjects(RDF.type, K.Penyakit)]
    varieties = [node for node in graph.subjects(RDF.type, K.Varietas)]

    plant_rows = []
    for plant in sorted(plants, key=local):
        name = local(plant)
        conditions = list(graph.objects(plant, K.memilikiKondisiTumbuh))
        env = [c for c in conditions if has_any_type(graph, c, ENV_CLASSES)]
        soil = [c for c in conditions if has_any_type(graph, c, SOIL_CLASSES)]
        practices = [
            c
            for c in list(graph.objects(plant, K.memilikiPraktikAnjuran))
            + list(graph.objects(plant, K.memilikiPupuk))
            if has_any_type(graph, c, PRACTICE_CLASSES)
        ]
        plant_rows.append(
            {
                "plant": name,
                "conditions": len(conditions),
                "environment": len(env),
                "soil": len(soil),
                "practices": len(practices),
                "status": (
                    "lengkap"
                    if env and soil and practices
                    else "partial"
                    if conditions
                    else "kosong"
                ),
            }
        )

    disease_rows = []
    risk_counter = Counter()
    for disease in sorted(diseases, key=local):
        factors = list(graph.objects(disease, K.dipengaruhiOleh))
        factor_types = sorted({local(t) for f in factors for t in graph.objects(f, RDF.type)})
        risk_types = [t for t in factor_types if t in RISK_CLASSES]
        for item in risk_types:
            risk_counter[item] += 1
        detail_types = {
            "TanahKering",
            "TanahLembap",
            "TanahJenuhAir",
            "DrainaseBuruk",
            "PemupukanNBerlebih",
            "pHMasam",
            "CurahHujanTinggi",
        }
        observations = list(graph.subjects(K.memengaruhiPenyakit, disease))
        detailed = bool(observations) or any(
            local(type_uri) in detail_types
            for factor in factors
            for type_uri in graph.objects(factor, RDF.type)
        )
        disease_rows.append(
            {
                "disease": local(disease),
                "factor_count": len(factors),
                "factor_types": factor_types,
                "risk_types": risk_types,
                "observations": len(observations),
                "detailed": detailed,
            }
        )

    variety_rows = []
    for variety in sorted(varieties, key=local):
        env = list(graph.objects(variety, K.sesuaiLingkungan))
        practice = list(graph.objects(variety, K.sesuaiBudidaya))
        variety_rows.append(
            {
                "variety": local(variety),
                "environment_links": len(env),
                "practice_links": len(practice),
                "status": "lengkap" if env or practice else "gap",
            }
        )

    return {
        "plants": plant_rows,
        "diseases": disease_rows,
        "varieties": variety_rows,
        "risk_counts": dict(sorted(risk_counter.items())),
        "summary": {
            "plants": len(plants),
            "plants_full": sum(1 for row in plant_rows if row["status"] == "lengkap"),
            "diseases": len(diseases),
            "diseases_detailed": sum(1 for row in disease_rows if row["detailed"]),
            "varieties": len(varieties),
            "varieties_with_suitability": sum(
                1 for row in variety_rows if row["status"] == "lengkap"
            ),
        },
    }


def render_markdown(report: dict) -> str:
    lines = [
        "# Audit Gap Lingkungan, Praktik Budidaya, dan Faktor Risiko",
        "",
        f"Dihitung dari `{ONTOLOGY_TTL.relative_to(PROJECT_ROOT).as_posix()}`.",
        "",
        "## Ringkasan",
        "",
        "| Dimensi | Jumlah |",
        "|---|---:|",
        f"| Tanaman | {report['summary']['plants']} |",
        f"| Tanaman dengan detail lengkap | {report['summary']['plants_full']} |",
        f"| Penyakit | {report['summary']['diseases']} |",
        f"| Penyakit dengan faktor risiko detail | {report['summary']['diseases_detailed']} |",
        f"| Varietas | {report['summary']['varieties']} |",
        f"| Varietas dengan kesesuaian | {report['summary']['varieties_with_suitability']} |",
        "",
        "## Per tanaman",
        "",
        "| Tanaman | Kondisi | Lingkungan | Tanah | Praktik | Status |",
        "|---|---:|---:|---:|---:|---|",
    ]
    for row in report["plants"]:
        lines.append(
            f"| {row['plant']} | {row['conditions']} | {row['environment']} | "
            f"{row['soil']} | {row['practices']} | {row['status']} |"
        )

    lines += [
        "",
        "## Per penyakit (faktor risiko)",
        "",
        "| Penyakit | Faktor | Tipe faktor | Risiko detail |",
        "|---|---:|---|---|",
    ]
    for row in report["diseases"]:
        factors = ", ".join(row["factor_types"]) or "-"
        risks = ", ".join(row["risk_types"]) or "-"
        lines.append(
            f"| {row['disease']} | {row['factor_count']} | {factors} | {risks} |"
        )

    lines += [
        "",
        "## Per varietas (kesesuaian)",
        "",
        "| Varietas | Lingkungan | Budidaya | Status |",
        "|---|---:|---:|---|",
    ]
    for row in report["varieties"]:
        lines.append(
            f"| {row['variety']} | {row['environment_links']} | "
            f"{row['practice_links']} | {row['status']} |"
        )

    lines += [
        "",
        "## Catatan",
        "",
        "- `gap` berarti belum ada relasi kesesuaian; perlu dicek apakah sumber",
        "  benar-benar tidak menyebutkan atau baru belum diekstrak.",
        "- Audit ini tidak mengarang data; angka mengikuti isi ontology.",
    ]
    return "\n".join(lines) + "\n"


def main() -> int:
    global ONTOLOGY_TTL
    ONTOLOGY_TTL = runtime_audit.ontology_path(runtime_audit.parse_ontology_argument())
    graph = load_graph()
    report = build_report(graph)
    REPORT_MD.write_text(render_markdown(report), encoding="utf-8", newline="\n")
    REPORT_JSON.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"output: {REPORT_MD}")
    print(f"output: {REPORT_JSON}")
    print(json.dumps(report["summary"], ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
