"""Gate anotasi TBox, praktik, dan bukti pada ontology runtime."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TABLE_DIR / "src"))

import build_annotation_audit as audit  # noqa: E402

AUDIT_JSON = TABLE_DIR / "reports" / "ANNOTATION_AUDIT.json"
AUDIT_MD = TABLE_DIR / "reports" / "ANNOTATION_AUDIT.md"


class TestAnnotations(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.report = audit.build()
        cls.audit = json.loads(AUDIT_JSON.read_text(encoding="utf-8"))

    def test_classes_and_properties_are_complete(self) -> None:
        for key in ("classes", "object_properties", "data_properties"):
            missing = {name: count for name, count in self.report[key]["missing"].items() if count}
            self.assertFalse(missing, f"{key} belum lengkap: {missing}")

    def test_practices_are_annotated_and_supported(self) -> None:
        section = self.report["practices"]
        self.assertEqual(section["total"], 249)
        missing = {name: count for name, count in section["missing"].items() if count}
        self.assertFalse(missing, f"praktik belum lengkap: {missing}")

    def test_evidence_is_annotated_and_located(self) -> None:
        section = self.report["evidence"]
        self.assertGreater(section["total"], 1000)
        missing = {name: count for name, count in section["missing"].items() if count}
        self.assertFalse(missing, f"bukti belum lengkap: {missing}")
        self.assertEqual(section["without_page_or_locator"], 0)

    def test_no_generic_tbox_source(self) -> None:
        self.assertEqual(self.report["generic_source"], 0)

    def test_annotations_have_language_tag(self) -> None:
        self.assertEqual(self.report["annotation_without_language"], 0)

    def test_duplicate_definition_gap_is_documented(self) -> None:
        self.assertEqual(
            self.audit["definition_equals_comment"],
            self.report["definition_equals_comment"],
        )
        text = AUDIT_MD.read_text(encoding="utf-8")
        self.assertIn("definition", text)
        self.assertIn("comment", text)


if __name__ == "__main__":
    unittest.main()
