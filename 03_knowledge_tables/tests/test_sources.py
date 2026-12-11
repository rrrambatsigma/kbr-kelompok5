"""Gate registry sumber: semua sumber terdaftar dan provenance konsisten."""

from __future__ import annotations

import csv
import json
import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = TABLE_DIR.parent
sys.path.insert(0, str(TABLE_DIR / "src"))

import build_sources as bs  # noqa: E402

SOURCES_CSV = PROJECT_ROOT / "01_knowledge_sources" / "sources.csv"
DAFTAR_MD = PROJECT_ROOT / "01_knowledge_sources" / "DAFTAR_SUMBER.md"
REGISTRY = PROJECT_ROOT / "01_knowledge_sources" / "external" / "source_registry.csv"
AUDIT_JSON = TABLE_DIR / "reports" / "SUMBER_AUDIT.json"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


class TestSourceRegistry(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rows = read_csv(SOURCES_CSV)
        cls.by_id = {row["source_id"]: row for row in cls.rows}
        cls.audit = json.loads(AUDIT_JSON.read_text(encoding="utf-8"))

    def test_columns_and_unique_ids(self) -> None:
        self.assertEqual(list(self.rows[0].keys()), bs.CSV_COLUMNS)
        ids = [row["source_id"] for row in self.rows]
        self.assertEqual(len(ids), len(set(ids)))

    def test_all_used_sources_are_registered(self) -> None:
        used = set(bs.usage())
        self.assertFalse(sorted(used - set(self.by_id)), "sumber dipakai tapi tidak terdaftar")

    def test_no_non_verified_source_used_as_evidence(self) -> None:
        used = set(bs.usage())
        bad = sorted(
            sid
            for sid in used
            if (self.by_id.get(sid) or {}).get("status_verifikasi") != "verified"
        )
        self.assertFalse(bad, f"sumber non-verified dipakai: {bad}")

    def test_scope_generators_are_present(self) -> None:
        for sid in ("DOC002", "DOC004", "DOC005", "DOC006", "KURASI_PAKAR"):
            self.assertIn(sid, self.by_id)
        self.assertEqual(self.by_id["DOC003"]["status_verifikasi"], "excluded")

    def test_every_source_has_title(self) -> None:
        for row in self.rows:
            self.assertTrue(row["judul"].strip(), row["source_id"])

    def test_registry_rows_are_well_formed(self) -> None:
        with open(REGISTRY, encoding="utf-8-sig", newline="") as handle:
            for row in csv.DictReader(handle):
                self.assertNotIn(None, row, f"baris {row.get('source_id')} punya kolom berlebih")

    def test_metadata_bibliography_complete(self) -> None:
        self.assertEqual(self.audit["summary"]["metadata_incomplete"], 0)

    def test_journal_without_doi_is_documented(self) -> None:
        for sid in self.audit["summary"]["journals_without_doi"]:
            self.assertTrue(bs.doi_documented_absent(self.by_id[sid]), sid)

    def test_daftar_sumber_lists_every_id(self) -> None:
        text = DAFTAR_MD.read_text(encoding="utf-8")
        for row in self.rows:
            self.assertIn(row["source_id"], text, row["source_id"])

    def test_audit_has_no_errors(self) -> None:
        summary = self.audit["summary"]
        self.assertEqual(summary["used_not_registered"], [])
        self.assertEqual(summary["non_verified_used"], [])


if __name__ == "__main__":
    unittest.main()
