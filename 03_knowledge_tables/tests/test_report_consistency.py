"""Gate konsistensi nama metrik laporan KB dan audit sumber."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
REPORTS = TABLE_DIR / "reports"


class TestReportConsistency(unittest.TestCase):
    def test_kb_completeness_uses_disease_metrics(self) -> None:
        report = json.loads((REPORTS / "KB_COMPLETENESS.json").read_text(encoding="utf-8"))
        summary = report["summary"]
        self.assertIn("diseases_without_symptoms", summary)
        self.assertIn("diseases_without_controls", summary)
        self.assertNotIn("unmapped_symptoms", summary)
        self.assertNotIn("unmapped_controls", summary)
        self.assertEqual(summary["diseases_without_symptoms"], 0)
        self.assertEqual(summary["diseases_without_controls"], 0)
        self.assertEqual(summary["environment_missing"], 0)
        self.assertEqual(summary["phase_missing"], 0)

    def test_source_gap_uses_source_sentence_metrics(self) -> None:
        report = json.loads((REPORTS / "SOURCE_GAP_AUDIT.json").read_text(encoding="utf-8"))
        summary = report["summary"]
        self.assertIn("unmapped_source_symptoms", summary)
        self.assertIn("unmapped_source_controls", summary)
        self.assertNotIn("unmapped_symptoms", summary)
        self.assertNotIn("unmapped_controls", summary)
        self.assertGreater(summary["unmapped_source_symptoms"], 0)


if __name__ == "__main__":
    unittest.main()
