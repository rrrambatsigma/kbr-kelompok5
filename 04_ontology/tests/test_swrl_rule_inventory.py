"""Inventaris rule SWRL: jumlah, label wajib, dan kelengkapan struktur."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import OWL, RDF, RDFS

ONTO_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from swrl_utils import SW, class_atoms, property_atoms, rule_atoms  # noqa: E402

SWRL = ONTO_DIR / "swrl_rules.ttl"
TBOX = ONTO_DIR / "kb" / "tbox.ttl"

REQUIRED_RULES = {
    "Kandidat kuat dari dua gejala kanonik berbeda",
    "Kandidat penyakit dari faktor lingkungan",
    "Kandidat penyakit dari gejala kanonik",
    "Inang patogen dari penyakit yang disebabkan",
    "Klasifikasi curah hujan rendah",
    "Klasifikasi curah hujan sedang",
    "Klasifikasi curah hujan tinggi",
    "Klasifikasi curah hujan tinggi dari kondisi kualitatif",
    "Klasifikasi kelembapan tanah rendah",
    "Klasifikasi kelembapan tanah sedang",
    "Klasifikasi kelembapan tanah tinggi",
    "Klasifikasi kelembapan udara rendah",
    "Klasifikasi kelembapan udara sedang",
    "Klasifikasi kelembapan udara tinggi",
    "Klasifikasi pH tanah basa",
    "Klasifikasi pH tanah masam",
    "Klasifikasi pH tanah netral",
    "Klasifikasi suhu rendah",
    "Klasifikasi suhu sedang",
    "Klasifikasi suhu tinggi",
    "Patogen kandidat dari penyakit hasil diagnosis",
    "Penyakit pada fase pertumbuhan terpilih",
    "Penyakit rentan pada fase pertumbuhan terpilih",
    "Rekomendasi pengendalian spesifik penyakit",
    "Rekomendasi pengendalian umum tanaman",
    "Rekomendasi praktik budidaya tanaman",
    "Rekomendasi varietas tahan",
    "Risiko lingkungan",
    "Risiko penyakit curah hujan tinggi",
    "Risiko penyakit drainase buruk",
    "Risiko penyakit kelembapan tinggi",
    "Risiko penyakit musim hujan",
    "Risiko penyakit pemupukan nitrogen berlebih",
    "Risiko penyakit suhu tinggi",
    "Risiko penyakit tanah lembap",
    "Risiko penyakit tanah masam",
    "Varietas rentan terhadap penyakit kandidat",
}


class TestSwrlRuleInventory(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.graph = Graph()
        cls.graph.parse(SWRL, format="turtle")
        cls.tbox = Graph()
        cls.tbox.parse(TBOX, format="turtle")
        cls.tbox.parse(ONTO_DIR / "kb" / "tbox_md.ttl", format="turtle")

    def test_required_rules_present(self) -> None:
        labels = {
            str(label)
            for label in self.graph.objects(None, RDFS.label)
            if label is not None
        }
        missing = REQUIRED_RULES - labels
        self.assertEqual(missing, set(), f"rule hilang: {sorted(missing)}")

    def test_rule_count(self) -> None:
        rules = list(self.graph.subjects(RDF.type, SW.Imp))
        self.assertEqual(len(rules), 37)
        self.assertEqual(len(REQUIRED_RULES), 37)

    def test_every_rule_has_label_body_and_head(self) -> None:
        for rule in self.graph.subjects(RDF.type, SW.Imp):
            label = self.graph.value(rule, RDFS.label)
            self.assertIsNotNone(label, f"rule tanpa label: {rule}")
            body, head = rule_atoms(self.graph, rule)
            self.assertTrue(body, f"body kosong: {label}")
            self.assertTrue(head, f"head kosong: {label}")

    def test_labels_are_unique(self) -> None:
        labels = [
            str(label)
            for label in self.graph.objects(None, RDFS.label)
            if label is not None
        ]
        duplicates = {label for label in labels if labels.count(label) > 1}
        self.assertEqual(duplicates, set(), f"label duplikat: {duplicates}")

    def test_class_predicates_exist_in_tbox(self) -> None:
        tbox_classes = {str(cls) for cls in self.tbox.subjects(RDF.type, OWL.Class)}
        for rule in self.graph.subjects(RDF.type, SW.Imp):
            label = self.graph.value(rule, RDFS.label)
            for predicate in class_atoms(self.graph, rule) + class_atoms(
                self.graph, rule, body=False
            ):
                self.assertIn(
                    str(predicate),
                    tbox_classes,
                    f"kelas {predicate} di rule {label} tidak ada di TBox",
                )

    def test_object_property_predicates_exist_in_tbox(self) -> None:
        tbox_objects = {
            str(prop)
            for kind in (OWL.ObjectProperty, OWL.DatatypeProperty)
            for prop in self.tbox.subjects(RDF.type, kind)
        }
        for rule in self.graph.subjects(RDF.type, SW.Imp):
            label = self.graph.value(rule, RDFS.label)
            for predicate, _left, _right in property_atoms(self.graph, rule):
                if str(predicate).startswith(
                    "http://kbr.kelompok5.org/penyakit-tanaman-pangan#"
                ):
                    self.assertIn(
                        str(predicate),
                        tbox_objects,
                        f"properti {predicate} di rule {label} tidak ada di TBox",
                    )


if __name__ == "__main__":
    unittest.main()
