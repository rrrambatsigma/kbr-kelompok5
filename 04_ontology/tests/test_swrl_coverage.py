"""Cakupan rule: setiap relasi non-numerik wajib punya rule dan hasil."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

from rdflib import Graph, Namespace, RDF
from rdflib.namespace import RDFS

ONTO_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from swrl_utils import SW, rule_atoms  # noqa: E402

SWRL = ONTO_DIR / "swrl_rules.ttl"
INFERRED = ONTO_DIR / "ontology_md_inferred.ttl"
K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")

# label rule -> (jenis, nama kelas/relasi)
EXPECTED_OUTPUT = {
    "Rekomendasi praktik budidaya tanaman": ("relation", "merekomendasikanPraktik"),
    "Risiko penyakit musim hujan": ("class", "PenyakitRisikoMusimHujan"),
    "Risiko penyakit suhu tinggi": ("class", "PenyakitRisikoSuhuTinggi"),
    "Risiko penyakit kelembapan tinggi": ("class", "PenyakitRisikoKelembapanTinggi"),
    "Risiko penyakit curah hujan tinggi": ("class", "PenyakitRisikoCurahHujanTinggi"),
    "Kandidat penyakit dari gejala kanonik": ("relation", "menghasilkanPenyakit"),
    "Kandidat penyakit dari faktor lingkungan": ("relation", "menghasilkanPenyakit"),
    "Kandidat kuat dari dua gejala kanonik berbeda": ("relation", "kandidatKuat"),
    "Patogen kandidat dari penyakit hasil diagnosis": ("relation", "mengidentifikasiPatogen"),
    "Rekomendasi pengendalian spesifik penyakit": (
        "relation",
        "merekomendasikanPengendalian",
    ),
    "Rekomendasi pengendalian umum tanaman": (
        "relation",
        "merekomendasikanPengendalian",
    ),
    "Rekomendasi varietas tahan": ("relation", "merekomendasikanVarietas"),
    "Varietas rentan terhadap penyakit kandidat": ("relation", "menandaiVarietasRentan"),
    "Risiko lingkungan": ("relation", "menandaiRisikoLingkungan"),
    "Penyakit pada fase pertumbuhan terpilih": ("relation", "penyakitPadaFase"),
    "Penyakit rentan pada fase pertumbuhan terpilih": ("relation", "rentanPadaFase"),
}

# Rule risiko yang prerequisite-nya belum punya instance (gap data, bukan gap rule).
KNOWN_EMPTY_PREREQUISITE = {
    "Risiko penyakit drainase buruk",
    "Risiko penyakit tanah lembap",
    "Risiko penyakit tanah masam",
    "Risiko penyakit pemupukan nitrogen berlebih",
}


class TestSwrlCoverage(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rules = Graph()
        cls.rules.parse(SWRL, format="turtle")
        cls.inferred = Graph()
        cls.inferred.parse(INFERRED, format="turtle")
        cls.labels = {
            str(label): rule for rule in cls.rules.subjects(RDF.type, SW.Imp)
            for label in [cls.rules.value(rule, RDFS.label)]
            if label is not None
        }

    def count_output(self, kind: str, name: str) -> int:
        if kind == "relation":
            return len(list(self.inferred.triples((None, K[name], None))))
        return len(list(self.inferred.subjects(RDF.type, K[name])))

    def test_expected_outputs_present(self) -> None:
        missing = set(EXPECTED_OUTPUT) - set(self.labels)
        self.assertEqual(missing, set(), f"rule non-numerik hilang: {sorted(missing)}")

    def test_expected_outputs_produce_instances(self) -> None:
        for label, (kind, name) in EXPECTED_OUTPUT.items():
            count = self.count_output(kind, name)
            self.assertGreater(
                count,
                0,
                f"rule '{label}' tidak menghasilkan instance {name}",
            )

    def test_known_empty_prerequisite_rules_exist(self) -> None:
        for label in KNOWN_EMPTY_PREREQUISITE:
            self.assertIn(label, self.labels)
            self.assertEqual(
                self.count_output(
                    "class",
                    {
                        "Risiko penyakit drainase buruk": "PenyakitRisikoDrainaseBuruk",
                        "Risiko penyakit tanah lembap": "PenyakitRisikoTanahLembap",
                        "Risiko penyakit tanah masam": "PenyakitRisikoTanahMasam",
                        "Risiko penyakit pemupukan nitrogen berlebih": (
                            "PenyakitRisikoPemupukanNBerlebih"
                        ),
                    }[label],
                ),
                0,
                f"{label} tiba-tiba berisi; perbarui dokumentasi gap",
            )

    def test_every_rule_has_head_output(self) -> None:
        for label, rule in self.labels.items():
            _body, head = rule_atoms(self.rules, rule)
            self.assertTrue(head, f"rule tanpa head: {label}")
            for atom in head:
                kinds = {str(kind).split("#")[-1] for kind in self.rules.objects(atom, RDF.type)}
                self.assertTrue(
                    kinds & {"ClassAtom", "IndividualPropertyAtom", "DatavaluedPropertyAtom"},
                    f"head rule tidak dikenal: {label} {kinds}",
                )


if __name__ == "__main__":
    unittest.main()
