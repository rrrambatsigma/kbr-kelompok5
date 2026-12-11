"""Utilitas bersama untuk audit SWRL (test saja, bukan builder)."""

from __future__ import annotations

from rdflib import Graph, Literal, Namespace, RDF
from rdflib.namespace import RDFS

SW = Namespace("http://www.w3.org/2003/11/swrl#")
SWRLB = Namespace("http://www.w3.org/2003/11/swrlb#")
K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")

NUMERIC_OPERATORS = {
    "lessThan",
    "lessThanOrEqual",
    "greaterThan",
    "greaterThanOrEqual",
}


def local(node) -> str:
    return str(node).split("#")[-1].split("/")[-1]


def rdf_list(graph: Graph, node) -> list:
    items: list = []
    seen = set()
    while node and node != RDF.nil and node not in seen:
        seen.add(node)
        items.append(graph.value(node, RDF.first))
        node = graph.value(node, RDF.rest)
    return items


def atom_kind(graph: Graph, atom) -> str | None:
    for kind in graph.objects(atom, RDF.type):
        return local(kind)
    return None


def rule_atoms(graph: Graph, rule) -> tuple[list, list]:
    body = rdf_list(graph, graph.value(rule, SW.body))
    head = rdf_list(graph, graph.value(rule, SW.head))
    return body, head


def class_atoms(graph: Graph, rule, body: bool = True) -> list:
    atoms = rule_atoms(graph, rule)[0 if body else 1]
    return [
        graph.value(atom, SW.classPredicate)
        for atom in atoms
        if atom_kind(graph, atom) == "ClassAtom"
    ]


def property_atoms(graph: Graph, rule) -> list[tuple]:
    body, _ = rule_atoms(graph, rule)
    result = []
    for atom in body:
        if atom_kind(graph, atom) in {"IndividualPropertyAtom", "DatavaluedPropertyAtom"}:
            result.append(
                (
                    graph.value(atom, SW.propertyPredicate),
                    graph.value(atom, SW.argument1),
                    graph.value(atom, SW.argument2),
                )
            )
    return result


def builtin_atoms(graph: Graph, rule) -> list[tuple[str, list]]:
    body, _ = rule_atoms(graph, rule)
    result = []
    for atom in body:
        if atom_kind(graph, atom) != "BuiltinAtom":
            continue
        builtin = graph.value(atom, SW.builtin)
        arguments = rdf_list(graph, graph.value(atom, SW.arguments))
        result.append((local(builtin), arguments))
    return result


def numeric_thresholds(graph: Graph) -> dict[str, set[tuple[str, float]]]:
    """Peta kelas faktor numerik -> himpunan (operator, nilai) dari SWRL."""
    result: dict[str, set[tuple[str, float]]] = {}
    for rule in graph.subjects(RDF.type, SW.Imp):
        factors = {
            local(cls)
            for cls in class_atoms(graph, rule)
            if local(cls)
            in {
                "Suhu",
                "CurahHujan",
                "KelembapanUdara",
                "KelembapanTanah",
                "DerajatKeasamanTanah",
            }
        }
        if not factors:
            continue
        for operator, arguments in builtin_atoms(graph, rule):
            if operator not in NUMERIC_OPERATORS:
                continue
            numbers = [arg for arg in arguments if isinstance(arg, Literal)]
            if not numbers:
                continue
            for factor in factors:
                result.setdefault(factor, set()).add(
                    (operator, float(numbers[0]))
                )
    return result


def rule_labels(graph: Graph) -> dict[str, object]:
    """Peta label rule -> node rule (label harus unik)."""
    result: dict[str, object] = {}
    for rule in graph.subjects(RDF.type, SW.Imp):
        label = graph.value(rule, RDFS.label)
        if label is None:
            continue
        result[str(label)] = rule
    return result
