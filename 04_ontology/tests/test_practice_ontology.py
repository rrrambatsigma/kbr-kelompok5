"""Gate praktik budidaya di ontology_md: 7 tanaman terhubung dan berlabel."""

from __future__ import annotations

import unittest
from pathlib import Path

from rdflib import Graph, Literal, Namespace, OWL, RDF, RDFS, URIRef

ONTOLOGY_DIR = Path(__file__).resolve().parents[1]
ONTOLOGY_TTL = ONTOLOGY_DIR / "ontology_md.ttl"
KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
PLANTS = ["Padi", "Kedelai", "Jagung", "UbiJalar", "UbiKayu", "KacangTanah", "KacangHijau"]


class TestPracticeOntology(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.graph = Graph()
        cls.graph.parse(ONTOLOGY_TTL, format="turtle")

    def practices(self, plant: str) -> set[URIRef]:
        return set(self.graph.objects(KBR[plant], KBR.memilikiPraktikAnjuran)) | set(
            self.graph.objects(KBR[plant], KBR.memilikiPupuk)
        )

    def test_every_plant_has_practice(self) -> None:
        for plant in PLANTS:
            with self.subTest(plant=plant):
                self.assertTrue(self.practices(plant), plant)

    def test_practice_individuals_are_named_and_labelled(self) -> None:
        for plant in PLANTS:
            for node in self.practices(plant):
                with self.subTest(plant=plant, node=str(node).split("#")[-1]):
                    self.assertIn((node, RDF.type, OWL.NamedIndividual), self.graph)
                    self.assertTrue(self.graph.value(node, RDFS.label))

    def test_practice_details_are_recorded(self) -> None:
        self.assertTrue(list(self.graph.subject_objects(KBR.dosis)))
        self.assertTrue(list(self.graph.subject_objects(KBR.keterangan)))
        for subject, literal in self.graph.subject_objects(KBR.dosis):
            self.assertIsInstance(literal, Literal)

    def test_practice_scope_is_seven_plants(self) -> None:
        self.assertEqual(
            {str(node).split("#")[-1] for node in self.graph.subjects(RDF.type, KBR.TanamanPangan)},
            set(PLANTS),
        )


if __name__ == "__main__":
    unittest.main()
