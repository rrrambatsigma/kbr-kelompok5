"""Konsistensi ambang numerik SWRL dengan catalog.ttl (satu sumber kebenaran)."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import RDF

ONTO_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))

from swrl_utils import K, numeric_thresholds  # noqa: E402

CATALOG = ONTO_DIR / "kb" / "catalog.ttl"
SWRL = ONTO_DIR / "swrl_rules.ttl"

# Faktor catalog -> kelas faktor di SWRL.
FACTOR_CLASS = {
    "Suhu": "Suhu",
    "CurahHujan": "CurahHujan",
    "KelembapanUdara": "KelembapanUdara",
    "KelembapanTanah": "KelembapanTanah",
    "pH": "DerajatKeasamanTanah",
}

# Faktor yang belum punya kelas/observasi numerik; sengaja tidak punya rule.
UNMODELLED_FACTORS = {"Cahaya", "CahayaPersen"}


def catalog_bands() -> dict[str, tuple[float, float]]:
    graph = Graph()
    graph.parse(CATALOG, format="turtle")
    grouped: dict[str, list[float]] = {}
    for node in graph.subjects(RDF.type, K.AmbangNumerik):
        factor = str(graph.value(node, K.faktor))
        value = graph.value(node, K.nilaiTunggal)
        grouped.setdefault(factor, []).append(float(value))
    bands: dict[str, tuple[float, float]] = {}
    for factor, values in grouped.items():
        if factor in UNMODELLED_FACTORS:
            continue
        ordered = sorted(set(values))
        if len(ordered) != 2:
            raise AssertionError(
                f"ambang {factor} harus punya dua batas, ditemukan {ordered}"
            )
        bands[factor] = (ordered[0], ordered[1])
    return bands


def expected_swrl_bands() -> dict[str, set[tuple[str, float]]]:
    expected: dict[str, set[tuple[str, float]]] = {}
    for factor, (low, high) in catalog_bands().items():
        expected[FACTOR_CLASS[factor]] = {
            ("lessThan", low),
            ("greaterThanOrEqual", low),
            ("lessThanOrEqual", high),
            ("greaterThan", high),
        }
    return expected


class TestSwrlThresholdConsistency(unittest.TestCase):
    def setUp(self) -> None:
        self.graph = Graph()
        self.graph.parse(SWRL, format="turtle")

    def test_swrl_thresholds_match_catalog(self) -> None:
        actual = numeric_thresholds(self.graph)
        expected = expected_swrl_bands()
        self.assertEqual(set(actual), set(expected))
        for factor, wanted in expected.items():
            self.assertEqual(
                actual[factor],
                wanted,
                f"ambang SWRL {factor} tidak sama dengan catalog.ttl",
            )

    def test_medium_band_uses_inclusive_bounds(self) -> None:
        actual = numeric_thresholds(self.graph)
        for factor, pairs in actual.items():
            self.assertIn(("greaterThanOrEqual", min(v for _o, v in pairs)), pairs)
            self.assertIn(("lessThanOrEqual", max(v for _o, v in pairs)), pairs)


if __name__ == "__main__":
    unittest.main()
