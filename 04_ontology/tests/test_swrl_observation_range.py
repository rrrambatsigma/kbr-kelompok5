"""Observasi rentang (nilaiMin/nilaiMaks) harus menghasilkan kelas klasifikasi."""

from __future__ import annotations

import unittest
from pathlib import Path

from rdflib import Graph, Namespace, RDF

ONTO_DIR = Path(__file__).resolve().parent.parent
ASSERTED = ONTO_DIR / "ontology_md.ttl"
INFERRED = ONTO_DIR / "ontology_md_inferred.ttl"
K = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")

FACTOR_CLASSES = {
    "Suhu": ["SuhuRendah", "SuhuSedang", "SuhuTinggi"],
    "KelembapanUdara": [
        "KelembapanUdaraRendah",
        "KelembapanUdaraSedang",
        "KelembapanUdaraTinggi",
    ],
    "KelembapanTanah": [
        "KelembapanTanahRendah",
        "KelembapanTanahSedang",
        "KelembapanTanahTinggi",
    ],
    "CurahHujan": ["CurahHujanRendah", "CurahHujanSedang", "CurahHujanTinggi"],
    "DerajatKeasamanTanah": ["pHMasam", "pHNetral", "pHBasa"],
    "StatusHara": [
        "HaraNRendah", "HaraNSedang", "HaraNTinggi",
        "HaraPRendah", "HaraPSedang", "HaraPTinggi",
        "HaraKRendah", "HaraKSedang", "HaraKTinggi",
    ],
}

# Faktor yang sudah punya observasi dan karenanya wajib punya kelas terisi.
FACTORS_WITH_DATA = {
    "Suhu",
    "KelembapanUdara",
    "KelembapanTanah",
    "CurahHujan",
}


class TestSwrlObservationRange(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.asserted = Graph()
        cls.asserted.parse(ASSERTED, format="turtle")
        cls.inferred = Graph()
        cls.inferred.parse(INFERRED, format="turtle")

    def expected_average(self, observation) -> float | None:
        single = self.asserted.value(observation, K.nilaiTunggal)
        if single is not None:
            return float(single)
        low = self.asserted.value(observation, K.nilaiMin)
        high = self.asserted.value(observation, K.nilaiMaks)
        if low is not None and high is not None:
            return (float(low) + float(high)) / 2
        if low is not None:
            return float(low)
        if high is not None:
            return float(high)
        return None

    def test_every_observation_with_range_has_average(self) -> None:
        checked = 0
        for observation in self.asserted.subjects(RDF.type, K.ObservasiLingkungan):
            expected = self.expected_average(observation)
            if expected is None:
                continue
            checked += 1
            actual = self.asserted.value(observation, K.nilaiRataRata)
            self.assertIsNotNone(
                actual, f"observasi tanpa nilaiRataRata: {observation}"
            )
            self.assertAlmostEqual(float(actual), expected, places=6)
        self.assertGreater(checked, 0, "tidak ada observasi rentang untuk diuji")

    def test_observations_with_data_are_classified(self) -> None:
        for factor in FACTORS_WITH_DATA:
            observations = list(
                self.asserted.subjects(RDF.type, K[factor])
            )
            if not observations:
                continue
            total = sum(
                len(list(self.inferred.subjects(RDF.type, K[cls])))
                for cls in FACTOR_CLASSES[factor]
            )
            self.assertGreater(
                total,
                0,
                f"faktor {factor} punya {len(observations)} observasi "
                "tetapi tidak ada kelas klasifikasi yang terisi",
            )

    def test_factors_without_observations_are_documented_empty(self) -> None:
        for factor in ("DerajatKeasamanTanah", "StatusHara"):
            observations = list(self.asserted.subjects(RDF.type, K[factor]))
            if observations:
                self.fail(
                    f"{factor} sekarang punya observasi; tambahkan rule/uji klasifikasi"
                )

    def test_curah_hujan_qualitative_rule(self) -> None:
        count = len(list(self.inferred.subjects(RDF.type, K.CurahHujanTinggi)))
        self.assertGreater(count, 0, "CurahHujanTinggi kosong")
        risks = len(
            list(self.inferred.subjects(RDF.type, K.PenyakitRisikoCurahHujanTinggi))
        )
        self.assertGreater(risks, 0, "PenyakitRisikoCurahHujanTinggi kosong")

    def test_risk_class_for_suhu_tinggi(self) -> None:
        count = len(list(self.inferred.subjects(RDF.type, K.PenyakitRisikoSuhuTinggi)))
        self.assertGreater(count, 0, "PenyakitRisikoSuhuTinggi kosong")


if __name__ == "__main__":
    unittest.main()
