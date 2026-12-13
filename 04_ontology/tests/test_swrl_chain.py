"""Audit chain, inverse, dan karakteristik properti relasi."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import OWL, RDF, RDFS

ONTO_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from swrl_utils import local  # noqa: E402

TBOX = ONTO_DIR / "kb" / "tbox.ttl"
ASSERTED = ONTO_DIR / "ontology_md.ttl"
INFERRED = ONTO_DIR / "ontology_md_inferred.ttl"
K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")


def has_type(graph: Graph, prop, kind) -> bool:
    return (prop, RDF.type, kind) in graph


class TestSwrlChain(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.tbox = Graph()
        cls.tbox.parse(TBOX, format="turtle")
        cls.asserted = Graph()
        cls.asserted.parse(ASSERTED, format="turtle")
        cls.inferred = Graph()
        cls.inferred.parse(INFERRED, format="turtle")

    def test_bagian_dari_characteristics(self) -> None:
        prop = K.bagianDari
        self.assertTrue(has_type(self.tbox, prop, OWL.TransitiveProperty))
        self.assertTrue(has_type(self.tbox, prop, OWL.IrreflexiveProperty))
        self.assertTrue(has_type(self.tbox, prop, OWL.AsymmetricProperty))

    def test_phase_order_transitive_and_asymmetric(self) -> None:
        for name in ("didahuluiOleh", "diikutiOleh"):
            prop = K[name]
            self.assertTrue(
                has_type(self.tbox, prop, OWL.TransitiveProperty), name
            )
            self.assertTrue(
                has_type(self.tbox, prop, OWL.AsymmetricProperty), name
            )

    def test_phase_order_inverse_pair(self) -> None:
        self.assertIn(
            (K.didahuluiOleh, OWL.inverseOf, K.diikutiOleh), self.tbox
        )
        self.assertIn(
            (K.diikutiOleh, OWL.inverseOf, K.didahuluiOleh), self.tbox
        )

    def test_functional_diagnosis_properties(self) -> None:
        for name in ("memilikiTanaman", "memilikiFase"):
            self.assertTrue(
                has_type(self.tbox, K[name], OWL.FunctionalProperty), name
            )

    def test_memiliki_observasi_range_union(self) -> None:
        self.assertIn((K.memilikiObservasi, RDFS.range, K.ObjekObservasi), self.tbox)
        expressions = list(self.tbox.objects(K.ObjekObservasi, OWL.equivalentClass))
        self.assertTrue(expressions, "ObjekObservasi tanpa equivalentClass union")
        union_lists = list(self.tbox.objects(expressions[0], OWL.unionOf))
        self.assertTrue(union_lists, "ObjekObservasi tanpa owl:unionOf")
        members = {local(item) for item in self.tbox.items(union_lists[0])}
        self.assertEqual(members, {"Gejala", "ObservasiLingkungan"})

    def test_menyerang_bagian_chain(self) -> None:
        axioms = list(self.tbox.objects(K.menyerangBagian, OWL.propertyChainAxiom))
        self.assertEqual(len(axioms), 1)
        chain = [local(item) for item in self.tbox.items(axioms[0])]
        self.assertEqual(chain, ["memilikiGejala", "terdapatPada"])

    def test_all_inverse_pairs_are_symmetric(self) -> None:
        for left, _predicate, right in self.tbox.triples((None, OWL.inverseOf, None)):
            self.assertIn(
                (right, OWL.inverseOf, left),
                self.tbox,
                f"inverse {local(left)} -> {local(right)} tidak timbal balik",
            )

    def test_asymmetric_not_also_symmetric_or_reflexive(self) -> None:
        asymmetric = set(self.tbox.subjects(RDF.type, OWL.AsymmetricProperty))
        for prop in asymmetric:
            self.assertNotIn((prop, RDF.type, OWL.SymmetricProperty), self.tbox)
            self.assertNotIn((prop, RDF.type, OWL.ReflexiveProperty), self.tbox)

    def test_phase_order_has_no_cycle(self) -> None:
        for name in ("didahuluiOleh", "diikutiOleh"):
            edges = {
                (local(left), local(right))
                for left, right in self.asserted.subject_objects(K[name])
            }
            graph = {}
            for left, right in edges:
                graph.setdefault(left, set()).add(right)
            visiting: set[str] = set()
            visited: set[str] = set()

            def walk(node: str) -> bool:
                if node in visiting:
                    return True
                if node in visited:
                    return False
                visiting.add(node)
                for neighbour in graph.get(node, set()):
                    if walk(neighbour):
                        return True
                visiting.discard(node)
                visited.add(node)
                return False

            for node in list(graph):
                self.assertFalse(walk(node), f"siklus pada {name} di {node}")

    def test_bagian_dari_transitive_closure_complete(self) -> None:
        direct = set(self.asserted.subject_objects(K.bagianDari))
        inferred = set(self.inferred.subject_objects(K.bagianDari))
        for left, middle in direct:
            for middle2, right in direct:
                if middle == middle2:
                    self.assertIn(
                        (left, right),
                        inferred,
                        f"closure bagianDari hilang: {local(left)} -> {local(right)}",
                    )

    def test_menyerang_bagian_chain_materialized(self) -> None:
        asserted = set(self.asserted.subject_objects(K.menyerangBagian))
        inferred = set(self.inferred.subject_objects(K.menyerangBagian))
        self.assertGreaterEqual(len(inferred), len(asserted))
        self.assertTrue(inferred - asserted, "chain menyerangBagian tidak menambah triple")


if __name__ == "__main__":
    unittest.main()
