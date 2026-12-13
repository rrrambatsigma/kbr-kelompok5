"""Gate audit runtime: skrip audit default membaca ontology inferred."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TABLE_DIR / "src"))

import build_coverage_matrix as coverage  # noqa: E402
import build_env_practice_gap_audit as env_gap  # noqa: E402
import build_kb_completeness_report as completeness  # noqa: E402
import build_runtime_audit as runtime  # noqa: E402
import build_source_gap_audit as source_gap  # noqa: E402
import build_sources as sources  # noqa: E402
import runtime_audit  # noqa: E402


class TestRuntimeAudit(unittest.TestCase):
    def test_default_path_is_inferred(self) -> None:
        self.assertEqual(runtime_audit.ontology_path(), runtime_audit.INFERRED_TTL)
        self.assertEqual(
            runtime_audit.ontology_path(asserted=True), runtime_audit.ASSERTED_TTL
        )

    def test_audit_scripts_default_to_inferred(self) -> None:
        for module in (completeness, env_gap, coverage, sources, source_gap):
            self.assertEqual(module.ONTOLOGY_TTL, runtime_audit.INFERRED_TTL, module.__name__)

    def test_runtime_has_more_triples_than_asserted(self) -> None:
        report = runtime.build()
        self.assertGreater(
            report["inferred"]["triples"], report["asserted"]["triples"]
        )

    def test_runtime_chains_and_inverses_are_complete(self) -> None:
        report = runtime.build()["inferred"]
        self.assertEqual(report["inverse_missing"], 0)
        self.assertEqual(report["transitive_closure_missing"], 0)
        self.assertGreater(report["menyerang_bagian"], 0)


if __name__ == "__main__":
    unittest.main()
