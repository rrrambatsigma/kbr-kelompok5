"""Audit anotasi TBox, praktik, dan bukti pada ontology runtime."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from rdflib import Graph, Literal, Namespace
from rdflib.namespace import DCTERMS, OWL, RDF, RDFS, SKOS

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
ONTO_DIR = PROJECT_ROOT / "04_ontology"
sys.path.insert(0, str(ONTO_DIR))
sys.path.insert(0, str(TABLE_DIR / "src"))

import runtime_audit  # noqa: E402

K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
SWRL = Namespace("http://www.w3.org/2003/11/swrl#")
OUTPUT_MD = TABLE_DIR / "reports" / "ANNOTATION_AUDIT.md"
OUTPUT_JSON = TABLE_DIR / "reports" / "ANNOTATION_AUDIT.json"

ANONYMOUS_CLASS_PREDICATES = (
    OWL.intersectionOf,
    OWL.unionOf,
    OWL.oneOf,
    OWL.complementOf,
    OWL.onProperty,
    OWL.someValuesFrom,
    OWL.allValuesFrom,
    OWL.hasValue,
)

CLASS_FIELDS = {
    "label": RDFS.label,
    "prefLabel": SKOS.prefLabel,
    "definition": SKOS.definition,
    "comment": RDFS.comment,
    "source": DCTERMS.source,
}
PROPERTY_FIELDS = CLASS_FIELDS
PRACTICE_FIELDS = {
    "prefLabel": SKOS.prefLabel,
    "definition": SKOS.definition,
    "source": DCTERMS.source,
    "didukungOleh": K.didukungOleh,
}
EVIDENCE_FIELDS = {
    "kutipanSumber": K.kutipanSumber,
    "dokumenSumber": K.dokumenSumber,
    "identifierSumber": K.identifierSumber,
}


def load() -> Graph:
    graph = Graph()
    graph.parse(runtime_audit.INFERRED_TTL, format="turtle")
    return graph


def evidence_classes(graph: Graph) -> set:
    result = {K.BuktiSumber}
    changed = True
    while changed:
        changed = False
        for child, _predicate, parent in graph.triples((None, RDFS.subClassOf, None)):
            if parent in result and child not in result:
                result.add(child)
                changed = True
    return result


def is_anonymous_class(graph: Graph, node) -> bool:
    """Class expression anonim (SWRL/OWL) bukan target anotasi authoring."""
    return any((node, predicate, None) in graph for predicate in ANONYMOUS_CLASS_PREDICATES)


def named_classes(graph: Graph) -> set:
    return {
        node
        for node in graph.subjects(RDF.type, OWL.Class)
        if not is_anonymous_class(graph, node)
    }


def field_status(graph: Graph, nodes: set, fields: dict) -> dict[str, int]:
    return {
        name: sum(1 for node in nodes if not any(graph.objects(node, prop)))
        for name, prop in fields.items()
    }


def annotation_without_lang(graph: Graph) -> int:
    predicates = set(CLASS_FIELDS.values()) | {K.kutipanSumber}
    count = 0
    for subject, predicate, obj in graph.triples((None, None, None)):
        if predicate not in predicates:
            continue
        if not isinstance(obj, Literal) or obj.language:
            continue
        # Label rule SWRL adalah nama rule, bukan teks alami domain.
        if (subject, RDF.type, SWRL.Imp) in graph:
            continue
        count += 1
    return count


def definition_equals_comment(graph: Graph) -> int:
    count = 0
    for cls in named_classes(graph):
        definitions = {str(value) for value in graph.objects(cls, SKOS.definition)}
        comments = {str(value) for value in graph.objects(cls, RDFS.comment)}
        if definitions and definitions == comments:
            count += 1
    return count


def build() -> dict:
    graph = load()
    classes = named_classes(graph)
    object_properties = set(graph.subjects(RDF.type, OWL.ObjectProperty))
    data_properties = set(graph.subjects(RDF.type, OWL.DatatypeProperty))
    practices = set(graph.objects(None, K.memilikiPraktikAnjuran))
    evidence = {
        node
        for cls in evidence_classes(graph)
        for node in graph.subjects(RDF.type, cls)
    }

    generic_source = sum(
        1
        for value in graph.objects(None, DCTERMS.source)
        if str(value) == "Dokumentasi TBox"
    )

    return {
        "source": runtime_audit.INFERRED_TTL.relative_to(PROJECT_ROOT).as_posix(),
        "classes": {
            "total": len(classes),
            "missing": field_status(graph, classes, CLASS_FIELDS),
        },
        "object_properties": {
            "total": len(object_properties),
            "missing": field_status(graph, object_properties, PROPERTY_FIELDS),
        },
        "data_properties": {
            "total": len(data_properties),
            "missing": field_status(graph, data_properties, PROPERTY_FIELDS),
        },
        "practices": {
            "total": len(practices),
            "missing": field_status(graph, practices, PRACTICE_FIELDS),
        },
        "evidence": {
            "total": len(evidence),
            "missing": field_status(graph, evidence, EVIDENCE_FIELDS),
            "without_page_or_locator": sum(
                1
                for node in evidence
                if not any(graph.objects(node, K.halamanSumber))
                and not any(graph.objects(node, K.locatorSumber))
            ),
        },
        "definition_equals_comment": definition_equals_comment(graph),
        "generic_source": generic_source,
        "annotation_without_language": annotation_without_lang(graph),
    }


def render(report: dict) -> str:
    lines = [
        "# Audit Anotasi Ontology",
        "",
        f"Sumber: `{report['source']}` (runtime).",
        "",
        "| Kelompok | Jumlah | Field belum lengkap |",
        "|---|---:|---|",
    ]
    for key, label in (
        ("classes", "Kelas"),
        ("object_properties", "Object property"),
        ("data_properties", "Data property"),
        ("practices", "Praktik"),
        ("evidence", "Bukti"),
    ):
        section = report[key]
        missing = ", ".join(
            f"{name}: {count}" for name, count in section["missing"].items() if count
        )
        lines.append(
            f"| {label} | {section['total']} | {missing or 'lengkap'} |"
        )
    lines.extend(
        [
            "",
            "## Temuan",
            "",
            f"- Bukti tanpa halaman/locator: {report['evidence']['without_page_or_locator']}.",
            f"- `dcterms:source \"Dokumentasi TBox\"`: {report['generic_source']}.",
            f"- Anotasi tanpa tag bahasa: {report['annotation_without_language']}.",
            f"- Kelas dengan `definition` sama dengan `comment`: "
            f"{report['definition_equals_comment']}.",
            "",
            "## Catatan",
            "",
            "Duplikasi `skos:definition` dan `rdfs:comment` pada kelas yang belum",
            "punya definisi formal terpisah didokumentasikan sebagai gap authoring;",
            "komentar tersebut sudah berupa definisi deskriptif dari TBox, bukan",
            "kutipan sumber baru.",
            "",
        ]
    )
    return "\n".join(lines)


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
    print(json.dumps(report, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
