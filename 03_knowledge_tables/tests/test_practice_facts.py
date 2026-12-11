"""Gate tabel praktik DOC004: 7 tanaman, provenance lengkap, kelas valid."""

from __future__ import annotations

import csv
import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
sys.path.insert(0, str(TABLE_DIR / "src"))
sys.path.insert(0, str(PROJECT_ROOT / "04_ontology"))

import build_practice_facts as bp  # noqa: E402
import knowledge  # noqa: E402

PRACTICES = TABLE_DIR / "curated" / "EXTERNAL_ENV" / "plant_practices.csv"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


class TestPracticeFacts(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rows = read_csv(PRACTICES)
        cls.classes = set(knowledge.PRACTICE_MAP.values())

    def test_scope_is_seven_plants(self) -> None:
        self.assertEqual({row["plant"] for row in self.rows}, set(knowledge.PLANT_ORDER))

    def test_provenance_is_complete(self) -> None:
        for row in self.rows:
            with self.subTest(practice=row["practice_id"]):
                self.assertIn(row["source_document"], {"DOC002", "DOC004", "DOC005"})
                self.assertEqual(row["source_id"], row["source_document"])
                self.assertTrue(row["locator"].strip())
                self.assertTrue(row["quote"].strip())
                self.assertTrue(row["practice_class"].strip())

    def test_classes_are_known(self) -> None:
        for row in self.rows:
            self.assertIn(row["practice_class"], self.classes, row["practice_id"])

    def test_practice_locals_are_unique(self) -> None:
        locals_ = [row["practice_local"] for row in self.rows]
        self.assertEqual(len(locals_), len(set(locals_)))

    def test_urea_is_specific_to_padi(self) -> None:
        urea = [row for row in self.rows if row["practice_class"] == "PupukUrea"]
        self.assertTrue(urea)
        self.assertEqual({row["plant"] for row in urea}, {"Padi"})
        self.assertTrue(all(row["berlaku_umum"] == "false" for row in urea))

    def test_general_practices_cover_all_plants(self) -> None:
        general = [row for row in self.rows if row["berlaku_umum"] == "true"]
        self.assertTrue(general)
        for plant in knowledge.PLANT_ORDER:
            with self.subTest(plant=plant):
                self.assertTrue(any(row["plant"] == plant for row in general))

    def test_specific_practices_cover_seven_plants(self) -> None:
        specific = [row for row in self.rows if row["source_document"] != "DOC004"]
        self.assertTrue(specific)
        self.assertEqual({row["source_document"] for row in specific} & {"DOC002", "DOC005"}, {"DOC002", "DOC005"})
        for plant in knowledge.PLANT_ORDER:
            with self.subTest(plant=plant):
                self.assertTrue(any(row["plant"] == plant for row in specific))

    def test_factor_details_have_provenance(self) -> None:
        rows = read_csv(TABLE_DIR / "curated" / "EXTERNAL_ENV" / "disease_factor_details.csv")
        self.assertEqual(len(rows), 68)
        self.assertEqual({row["plant"] for row in rows}, set(knowledge.PLANT_ORDER))
        for row in rows:
            with self.subTest(factor=row["factor_id"]):
                self.assertTrue(row["source_id"].startswith("SRC_EXT_"))
                self.assertTrue(row["quote"].strip())


if __name__ == "__main__":
    unittest.main()
