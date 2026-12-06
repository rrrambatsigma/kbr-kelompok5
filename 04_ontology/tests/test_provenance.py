"""Gate provenance praktik dan locator bukti pada ontology runtime."""

from __future__ import annotations

import unittest
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import OWL, RDF, RDFS

ONTO_DIR = Path(__file__).resolve().parent.parent
INFERRED = ONTO_DIR / "ontology_md_inferred.ttl"
K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
PROV = Namespace("http://www.w3.org/ns/prov#")


class TestProvenance(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.graph = Graph()
        cls.graph.parse(INFERRED, format="turtle")
        cls.evidence_classes = {K.BuktiSumber}
        changed = True
        while changed:
            changed = False
            for child, _predicate, parent in cls.graph.triples(
                (None, RDFS.subClassOf, None)
            ):
                if parent in cls.evidence_classes and child not in cls.evidence_classes:
                    cls.evidence_classes.add(child)
                    changed = True
        cls.evidence = {
            node
            for klass in cls.evidence_classes
            for node in cls.graph.subjects(RDF.type, klass)
        }

    def test_bukti_praktik_class_and_locator_property(self) -> None:
        self.assertIn((K.BuktiPraktik, RDFS.subClassOf, K.BuktiSumber), self.graph)
        self.assertIn((K.locatorSumber, RDF.type, OWL.DatatypeProperty), self.graph)

    def test_every_practice_has_evidence(self) -> None:
        practices = set(self.graph.objects(None, K.memilikiPraktikAnjuran))
        self.assertEqual(len(practices), 249)
        missing = sorted(
            str(practice).rsplit("#", 1)[-1]
            for practice in practices
            if not any(self.graph.objects(practice, K.didukungOleh))
        )
        self.assertFalse(missing, f"praktik tanpa bukti: {missing}")

    def test_practice_evidence_has_required_fields(self) -> None:
        for evidence in self.graph.subjects(RDF.type, K.BuktiPraktik):
            for prop in ("kutipanSumber", "dokumenSumber", "identifierSumber"):
                self.assertTrue(
                    list(self.graph.objects(evidence, K[prop])),
                    f"{evidence} tanpa {prop}",
                )
            self.assertTrue(
                list(self.graph.objects(evidence, K.halamanSumber))
                or list(self.graph.objects(evidence, K.locatorSumber)),
                f"{evidence} tanpa halaman/locator",
            )

    def test_every_evidence_has_page_or_locator(self) -> None:
        missing = sorted(
            str(evidence).rsplit("#", 1)[-1]
            for evidence in self.evidence
            if not any(self.graph.objects(evidence, K.halamanSumber))
            and not any(self.graph.objects(evidence, K.locatorSumber))
        )
        self.assertFalse(missing, f"bukti tanpa halaman/locator: {missing}")

    def test_buku_doc004_is_linked(self) -> None:
        linked = set(self.graph.subjects(PROV.wasDerivedFrom, K.BukuDOC004))
        self.assertTrue(linked, "BukuDOC004 tidak punya bukti turunan")

    def test_buku_doc003_stays_excluded(self) -> None:
        self.assertFalse(list(self.graph.subjects(PROV.wasDerivedFrom, K.BukuDOC003)))


if __name__ == "__main__":
    unittest.main()
