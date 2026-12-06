"""Audit runtime: bandingkan ontology asserted dan inferred.

Laporan ini memastikan audit kelengkapan memakai artefak yang sama dengan
runtime (``ontology_md_inferred.ttl``). Metrik dihitung generik dari TBox,
tanpa daftar kelas/properti domain di Python.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import OWL, RDF, RDFS

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
ONTO_DIR = PROJECT_ROOT / "04_ontology"
sys.path.insert(0, str(ONTO_DIR))
sys.path.insert(0, str(TABLE_DIR / "src"))

import runtime_audit  # noqa: E402

K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
OUTPUT_MD = TABLE_DIR / "reports" / "RUNTIME_AUDIT.md"
OUTPUT_JSON = TABLE_DIR / "reports" / "RUNTIME_AUDIT.json"


def load(path: Path) -> Graph:
    graph = Graph()
    graph.parse(path, format="turtle")
    return graph


def subclasses(graph: Graph, root) -> set:
    result = {root}
    changed = True
    while changed:
        changed = False
        for child, _predicate, parent in graph.triples((None, RDFS.subClassOf, None)):
            if parent in result and child not in result:
                result.add(child)
                changed = True
    return result


def transitive_missing(graph: Graph, prop) -> int:
    edges = set(graph.subject_objects(prop))
    adjacency: dict = {}
    for left, right in edges:
        adjacency.setdefault(left, set()).add(right)
    missing = 0
    for start in adjacency:
        reachable: set = set()
        stack = list(adjacency[start])
        while stack:
            node = stack.pop()
            if node in reachable:
                continue
            reachable.add(node)
            stack.extend(adjacency.get(node, ()))
        missing += len(reachable - adjacency[start] - {start})
    return missing


def metrics(graph: Graph) -> dict[str, int]:
    classes = set(graph.subjects(RDF.type, OWL.Class))
    object_properties = set(graph.subjects(RDF.type, OWL.ObjectProperty))
    named_individuals = set(graph.subjects(RDF.type, OWL.NamedIndividual))

    empty_classes = 0
    for cls in classes:
        if not any(True for _ in graph.subjects(RDF.type, cls)):
            empty_classes += 1

    unused_object_properties = sum(
        1 for prop in object_properties if not any(graph.subject_objects(prop))
    )

    evidence_classes = subclasses(graph, K.BuktiSumber)
    evidence = set(graph.subjects(RDF.type, K.BuktiSumber))
    evidence_all = {
        subject
        for cls in evidence_classes
        for subject in graph.subjects(RDF.type, cls)
    }

    def without_page(nodes: set) -> int:
        return sum(
            1
            for node in nodes
            if not any(graph.objects(node, K.halamanSumber))
            and not any(graph.objects(node, K.locatorSumber))
        )

    evidence_without_page = without_page(evidence)
    evidence_all_without_page = without_page(evidence_all)

    practices = set(graph.objects(None, K.memilikiPraktikAnjuran))
    practices_without_evidence = sum(
        1 for node in practices if not any(graph.objects(node, K.didukungOleh))
    )

    inverse_missing = 0
    for left, _predicate, right in graph.triples((None, OWL.inverseOf, None)):
        for subject, obj in graph.subject_objects(left):
            if (obj, right, subject) not in graph:
                inverse_missing += 1

    transitive_closure_missing = sum(
        transitive_missing(graph, prop)
        for prop in graph.subjects(RDF.type, OWL.TransitiveProperty)
    )

    return {
        "triples": len(graph),
        "named_individuals": len(named_individuals),
        "classes": len(classes),
        "object_properties": len(object_properties),
        "data_properties": len(set(graph.subjects(RDF.type, OWL.DatatypeProperty))),
        "empty_classes": empty_classes,
        "unused_object_properties": unused_object_properties,
        "evidence": len(evidence),
        "evidence_without_page_or_locator": evidence_without_page,
        "evidence_all": len(evidence_all),
        "evidence_all_without_page_or_locator": evidence_all_without_page,
        "practices": len(practices),
        "practices_without_evidence": practices_without_evidence,
        "menyerang_bagian": len(set(graph.subject_objects(K.menyerangBagian))),
        "inverse_missing": inverse_missing,
        "transitive_closure_missing": transitive_closure_missing,
    }


def render(report: dict) -> str:
    asserted = report["asserted"]
    inferred = report["inferred"]
    rows = [
        ("Triple", "triples"),
        ("Named individual", "named_individuals"),
        ("Kelas", "classes"),
        ("Object property", "object_properties"),
        ("Data property", "data_properties"),
        ("Kelas kosong", "empty_classes"),
        ("Object property tidak terpakai", "unused_object_properties"),
        ("BuktiSumber", "evidence"),
        ("BuktiSumber tanpa halaman/locator", "evidence_without_page_or_locator"),
        ("Evidence turunan", "evidence_all"),
        ("Evidence turunan tanpa halaman/locator", "evidence_all_without_page_or_locator"),
        ("Praktik", "practices"),
        ("Praktik tanpa `didukungOleh`", "practices_without_evidence"),
        ("`menyerangBagian`", "menyerang_bagian"),
        ("Inverse tidak lengkap", "inverse_missing"),
        ("Transitive closure kurang", "transitive_closure_missing"),
    ]
    lines = [
        "# Audit Runtime Ontology",
        "",
        "Dihitung dari artefak asserted dan inferred. Audit kelengkapan default",
        "memakai inferred; asserted hanya untuk audit authoring.",
        "",
        "| Metrik | Asserted | Inferred |",
        "|---|---:|---:|",
    ]
    for label, key in rows:
        lines.append(f"| {label} | {asserted[key]} | {inferred[key]} |")
    lines.extend(
        [
            "",
            "## Kesimpulan",
            "",
            "- Artefak runtime adalah `04_ontology/ontology_md_inferred.ttl`.",
            "- Semua skrip audit memakai inferred secara default.",
            "- Gunakan opsi `--asserted` hanya untuk memeriksa hasil authoring.",
            "",
        ]
    )
    return "\n".join(lines)


def build() -> dict:
    asserted = metrics(load(runtime_audit.ASSERTED_TTL))
    inferred = metrics(load(runtime_audit.INFERRED_TTL))
    return {"asserted": asserted, "inferred": inferred}


def main() -> int:
    report = build()
    OUTPUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_MD.write_text(render(report), encoding="utf-8", newline="")
    OUTPUT_JSON.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="",
    )
    print(f"output: {OUTPUT_MD}")
    print(f"output: {OUTPUT_JSON}")
    print(json.dumps(report["inferred"], ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
