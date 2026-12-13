"""Gate ambang numerik: nilai ada di katalog RDF, bukan di Python."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
sys.path.insert(0, str(TABLE_DIR / "src"))

import build_enrichment_facts as ef  # noqa: E402


class TestNumericThresholds(unittest.TestCase):
    def test_thresholds_loaded_from_catalog(self) -> None:
        groups = ef.knowledge.NUMERIC_THRESHOLDS
        for factor in ("Suhu", "CurahHujan", "KelembapanUdara", "Cahaya", "CahayaPersen", "pH"):
            self.assertIn(factor, groups, factor)
            self.assertGreaterEqual(len(groups[factor]["rules"]), 2, factor)
            self.assertTrue(groups[factor]["default"], factor)

    def test_classification_boundaries(self) -> None:
        cases = [
            ("Suhu", 19, 19, "KondisiSuhuDingin"),
            ("Suhu", 25, 25, "KondisiSuhuSedang"),
            ("Suhu", 30, 30, "KondisiSuhuHangat"),
            ("CurahHujan", 900, 900, "KondisiCurahHujanRendah"),
            ("CurahHujan", 2000, 2000, "KondisiCurahHujanSedang"),
            ("CurahHujan", 3000, 3000, "KondisiCurahHujanTinggi"),
            ("KelembapanUdara", 50, 50, "KondisiKelembapanUdaraRendah"),
            ("KelembapanUdara", 70, 70, "KondisiKelembapanUdaraSedang"),
            ("KelembapanUdara", 90, 90, "KondisiKelembapanUdaraTinggi"),
            ("Cahaya", 6, 6, "KondisiCahayaRendah"),
            ("Cahaya", 10, 10, "KondisiCahayaSedang"),
            ("Cahaya", 14, 14, "KondisiCahayaTinggi"),
            ("pH", 5.5, 5.5, "KondisiTanahAsam"),
            ("pH", 7, 7, "KondisiTanahNetral"),
            ("pH", 8, 8, "KondisiTanahBasa"),
        ]
        for factor, low, high, expected in cases:
            with self.subTest(factor=factor, low=low, high=high):
                self.assertEqual(ef.knowledge.classify_numeric(factor, low, high), expected)

    def test_no_bucket_functions_in_python(self) -> None:
        source = (TABLE_DIR / "src" / "build_enrichment_facts.py").read_text(encoding="utf-8")
        for name in (
            "temperature_bucket",
            "rainfall_bucket",
            "humidity_bucket",
            "light_bucket",
            "percent_light_bucket",
            "ph_bucket",
        ):
            self.assertNotIn(name, source, name)

    def test_condition_locals_use_catalog(self) -> None:
        self.assertIn("KondisiSuhuSedang", ef.condition_locals("suhu 25-27 C"))
        self.assertIn("KondisiTanahAsam", ef.condition_locals("pH 5,5"))
        self.assertIn("KondisiCurahHujanRendah", ef.condition_locals("curah hujan 800 mm"))


if __name__ == "__main__":
    unittest.main()
