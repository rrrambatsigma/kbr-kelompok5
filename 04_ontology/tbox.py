"""TBox ontologi "Penyakit Tanaman Pangan Indonesia".

Sumber kebenaran TBox ada di ``kb/tbox.ttl`` (dan ``kb/tbox_md.ttl`` untuk
properti enrichment). Modul ini hanya memuat graph TTL tersebut dan menurunkan
kembali struktur Python (``CLASSES``, ``OBJECT_PROPERTIES``, dst.) untuk
kompatibilitas validator/tes lama. Tidak ada definisi kelas/properti domain di
Python lagi.
"""

from __future__ import annotations

from pathlib import Path

from rdflib import Graph, Literal, Namespace, URIRef
from rdflib.collection import Collection
from rdflib.namespace import DCTERMS, OWL, RDF, RDFS, SKOS, XSD

PTP = "http://kbr.kelompok5.org/penyakit-tanaman-pangan#"
KBR = Namespace(PTP)
PROV = Namespace("http://www.w3.org/ns/prov#")
ONTOLOGY_IRI = URIRef("http://kbr.kelompok5.org/penyakit-tanaman-pangan")

ONTO_DIR = Path(__file__).resolve().parent
TBOX_TTL = ONTO_DIR / "kb" / "tbox.ttl"
TBOX_MD_TTL = ONTO_DIR / "kb" / "tbox_md.ttl"


def _cls(name: str) -> URIRef:
    return URIRef(PTP + name)


def _local(value: object) -> str:
    text = str(value)
    for separator in ("#", "/"):
        if separator in text:
            text = text.rsplit(separator, 1)[-1]
    return text


def _load(path: Path) -> Graph:
    graph = Graph()
    graph.parse(path, format="turtle")
    return graph


def _literal(graph: Graph, subject, predicate, lang: str | None = None) -> str:
    for obj in graph.objects(subject, predicate):
        if lang is None or (isinstance(obj, Literal) and obj.language == lang):
            return str(obj)
    return ""


_TBOX = _load(TBOX_TTL)
_TBOX_MD = _load(TBOX_MD_TTL)


def _derive_classes(graph: Graph) -> dict[str, tuple[str, str | None, str]]:
    result: dict[str, tuple[str, str | None, str]] = {}
    for cls in sorted(graph.subjects(RDF.type, OWL.Class), key=str):
        if not isinstance(cls, URIRef) or not str(cls).startswith(PTP):
            continue
        name = _local(cls)
        parent: str | None = None
        for sup in graph.objects(cls, RDFS.subClassOf):
            if isinstance(sup, URIRef) and str(sup).startswith(PTP):
                parent = _local(sup)
                break
        label = _literal(graph, cls, RDFS.label, "id") or name
        comment = _literal(graph, cls, RDFS.comment, "id")
        result[name] = (label, parent, comment)
    return result


def _derive_object_properties(graph: Graph) -> dict[str, dict]:
    result: dict[str, dict] = {}
    for prop in sorted(graph.subjects(RDF.type, OWL.ObjectProperty), key=str):
        if not isinstance(prop, URIRef) or not str(prop).startswith(PTP):
            continue
        spec: dict = {
            "label": _literal(graph, prop, RDFS.label, "id"),
            "comment": _literal(graph, prop, RDFS.comment, "id"),
        }
        domain = graph.value(prop, RDFS.domain)
        range_ = graph.value(prop, RDFS.range)
        inverse = graph.value(prop, OWL.inverseOf)
        if domain is not None:
            spec["domain"] = _local(domain)
        if range_ is not None:
            spec["range"] = _local(range_)
        if inverse is not None:
            spec["inverse"] = _local(inverse)
        if (prop, RDF.type, OWL.FunctionalProperty) in graph:
            spec["functional"] = True
        if (prop, RDF.type, OWL.TransitiveProperty) in graph:
            spec["transitive"] = True
        result[_local(prop)] = spec
    return result


def _derive_data_properties(graph: Graph) -> dict[str, dict]:
    result: dict[str, dict] = {}
    for prop in sorted(graph.subjects(RDF.type, OWL.DatatypeProperty), key=str):
        if not isinstance(prop, URIRef) or not str(prop).startswith(PTP):
            continue
        spec: dict = {
            "label": _literal(graph, prop, RDFS.label, "id"),
            "comment": _literal(graph, prop, RDFS.comment, "id"),
        }
        domain = graph.value(prop, RDFS.domain)
        range_ = graph.value(prop, RDFS.range)
        if domain is not None:
            spec["domain"] = _local(domain)
        if range_ is not None:
            spec["range"] = range_
        if (prop, RDF.type, OWL.FunctionalProperty) in graph:
            spec["functional"] = True
        result[_local(prop)] = spec
    return result


def _derive_external_object_properties(graph: Graph) -> dict[str, dict]:
    result: dict[str, dict] = {}
    for prop in sorted(graph.subjects(RDF.type, OWL.ObjectProperty), key=str):
        if not isinstance(prop, URIRef) or str(prop).startswith(PTP):
            continue
        result[str(prop)] = {
            "label": _literal(graph, prop, RDFS.label, "id"),
            "comment": _literal(graph, prop, RDFS.comment, "id"),
        }
    return result


def _derive_nominals(graph: Graph) -> dict[str, list[str]]:
    result: dict[str, list[str]] = {}
    for cls in sorted(graph.subjects(OWL.equivalentClass, None), key=str):
        if not isinstance(cls, URIRef) or not str(cls).startswith(PTP):
            continue
        for eq in graph.objects(cls, OWL.equivalentClass):
            for coll in graph.objects(eq, OWL.oneOf):
                result[_local(cls)] = [_local(member) for member in Collection(graph, coll)]
    return result


def _derive_disjoint_groups(graph: Graph) -> list[list[str]]:
    groups: list[list[str]] = []
    for node in graph.subjects(RDF.type, OWL.AllDisjointClasses):
        members = graph.value(node, OWL.members)
        if members is not None:
            groups.append([_local(member) for member in Collection(graph, members)])
    return groups


def _derive_equivalent_classes(graph: Graph) -> list[tuple[str, str]]:
    result: list[tuple[str, str]] = []
    for cls in graph.subjects(OWL.equivalentClass, None):
        if not isinstance(cls, URIRef) or not str(cls).startswith(PTP):
            continue
        for eq in graph.objects(cls, OWL.equivalentClass):
            for coll in graph.objects(eq, OWL.intersectionOf):
                chain = list(Collection(graph, coll))
                if len(chain) != 2 or chain[0] != _cls("Penyakit"):
                    continue
                for patogen in graph.objects(chain[1], OWL.someValuesFrom):
                    result.append((_local(cls), _local(patogen)))
    return sorted(set(result))


def _derive_restrictions(graph: Graph) -> list[tuple[str, str, str, str]]:
    result: set[tuple[str, str, str, str]] = set()
    for sub, _, restr in graph.triples((None, RDFS.subClassOf, None)):
        if (restr, RDF.type, OWL.Restriction) not in graph:
            continue
        prop = graph.value(restr, OWL.onProperty)
        if prop is None:
            continue
        prop_name = (
            "prov:wasDerivedFrom" if str(prop) == str(PROV.wasDerivedFrom) else _local(prop)
        )
        for quantifier, predicate in (
            ("some", OWL.someValuesFrom),
            ("only", OWL.allValuesFrom),
        ):
            target = graph.value(restr, predicate)
            if target is not None:
                result.add((_local(sub), prop_name, _local(target), quantifier))
        min_cardinality = graph.value(restr, OWL.minCardinality)
        on_class = graph.value(restr, OWL.onClass)
        if min_cardinality is not None and on_class is not None and int(min_cardinality) == 1:
            result.add((_local(sub), prop_name, _local(on_class), "min1"))
    return sorted(result)


def _derive_datatype_restrictions(graph: Graph) -> list[tuple[str, str, str, str]]:
    result: set[tuple[str, str, str, str]] = set()
    for sub, _, restr in graph.triples((None, RDFS.subClassOf, None)):
        if (restr, RDF.type, OWL.Restriction) not in graph:
            continue
        prop = graph.value(restr, OWL.onProperty)
        datatype = graph.value(restr, OWL.onDatatype)
        cardinality = graph.value(restr, OWL.cardinality)
        if prop is None or datatype is None or cardinality is None:
            continue
        if int(cardinality) != 1:
            continue
        datatype_name = "integer" if datatype == XSD.integer else _local(datatype)
        result.add((_local(sub), _local(prop), datatype_name, "exactly1"))
    return sorted(result)


def _derive_subproperty_of(graph: Graph) -> list[tuple[str, str]]:
    return sorted(
        (_local(sub), _local(sup))
        for sub, sup in graph.subject_objects(RDFS.subPropertyOf)
    )


def _derive_property_chains(graph: Graph) -> list[tuple[list[str], str]]:
    result: list[tuple[list[str], str]] = []
    for super_prop, coll in graph.subject_objects(OWL.propertyChainAxiom):
        result.append(([_local(item) for item in Collection(graph, coll)], _local(super_prop)))
    return result


def _derive_disjoint_pairs(graph: Graph) -> list[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for left, right in graph.subject_objects(OWL.disjointWith):
        if not isinstance(left, URIRef) or not isinstance(right, URIRef):
            continue
        a, b = _local(left), _local(right)
        if (b, a) not in pairs:
            pairs.add((a, b))
    return sorted(pairs)


CLASSES = _derive_classes(_TBOX)
_UNION_HELPER_CLASSES = {
    name
    for name in CLASSES
    if any(
        (eq, OWL.unionOf, None) in _TBOX
        for eq in _TBOX.objects(KBR[name], OWL.equivalentClass)
    )
}
TOP_DOMAINS = sorted(
    name
    for name, (_label, parent, _comment) in CLASSES.items()
    if parent is None and name not in _UNION_HELPER_CLASSES
)
HELPER_CLASSES = set(_UNION_HELPER_CLASSES)
NOMINAL_CLASSES = _derive_nominals(_TBOX)
ALL_DISJOINT_GROUPS = _derive_disjoint_groups(_TBOX)
OBJECT_PROPERTIES = _derive_object_properties(_TBOX)
EXTERNAL_OBJECT_PROPERTIES = _derive_external_object_properties(_TBOX)
EQUIVALENT_CLASSES = _derive_equivalent_classes(_TBOX)
RESTRICTIONS = _derive_restrictions(_TBOX)
DATATYPE_RESTRICTIONS = _derive_datatype_restrictions(_TBOX)
SUBPROPERTY_OF = _derive_subproperty_of(_TBOX)
PROPERTY_CHAINS = _derive_property_chains(_TBOX)
DISJOINT_PAIRS = _derive_disjoint_pairs(_TBOX)
DATA_PROPERTIES = _derive_data_properties(_TBOX)
MD_OBJECT_PROPERTIES = _derive_object_properties(_TBOX_MD)


def build_tbox(graph: Graph) -> None:
    """Tambahkan TBox dari ``kb/tbox.ttl`` ke graph."""
    for triple in _TBOX:
        graph.add(triple)
    graph.bind("ptp", KBR)
    graph.bind("owl", OWL)
    graph.bind("rdfs", RDFS)
    graph.bind("skos", SKOS)
    graph.bind("dcterms", DCTERMS)
    graph.bind("prov", PROV)
    graph.bind("xsd", XSD)


def build_md_tbox(graph: Graph) -> None:
    """Tambahkan properti enrichment dari ``kb/tbox_md.ttl`` ke graph."""
    for triple in _TBOX_MD:
        graph.add(triple)
