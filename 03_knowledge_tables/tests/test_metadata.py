"""Gate metadata penyakit: hanya nilai eksplisit yang boleh masuk."""

from __future__ import annotations

import csv
import re
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
METADATA = TABLE_DIR / "curated" / "metadata.csv"
CANDIDATES = TABLE_DIR / "reports" / "METADATA_CANDIDATES.csv"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


class TestMetadata(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rows = read_csv(METADATA)

    def test_required_fields(self) -> None:
        for row in self.rows:
            with self.subTest(disease=row.get("disease"), gap=row.get("gap")):
                for field in ("disease", "gap", "value", "source", "source_id", "quote", "review_status"):
                    self.assertTrue((row.get(field) or "").strip(), field)
                self.assertIn(row["source"], {"DOC002", "DOC005"})

    def test_severity_has_number(self) -> None:
        for row in self.rows:
            if row["gap"] != "severity":
                continue
            with self.subTest(disease=row["disease"]):
                self.assertRegex(row["value"], r"\d")

    def test_variety_is_named_and_relational(self) -> None:
        generic = {"varietas", "kultivar", "varietas tahan", "varietas unggul"}
        for row in self.rows:
            if row["gap"] != "variety":
                continue
            with self.subTest(disease=row["disease"]):
                self.assertIn(row["relation"], {"tahan", "rentan"})
                self.assertNotIn(row["value"].strip().lower(), generic)

    def test_no_duplicates(self) -> None:
        keys = [(row["disease"], row["gap"], row["value"].strip().lower()) for row in self.rows]
        self.assertEqual(len(keys), len(set(keys)))

    def test_candidate_report_is_not_auto_applied(self) -> None:
        candidates = read_csv(CANDIDATES)
        # Jumlah baris mengikuti gap yang belum terisi, jadi tidak boleh di-hardcode.
        self.assertGreater(len(candidates), 0)
        self.assertIn("already_in_metadata", candidates[0])
        existing = {(row["disease"], row["gap"]) for row in self.rows}
        available = [
            row
            for row in candidates
            if row["status"] == "available" and row["already_in_metadata"] == "false"
        ]
        self.assertTrue(available)
        self.assertTrue(all((row["disease"], row["gap"]) not in existing for row in available))


if __name__ == "__main__":
    unittest.main()
