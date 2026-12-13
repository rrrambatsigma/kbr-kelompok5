"""Gate inti kelengkapan KB pada ontology_md.ttl."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

TABLE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(TABLE_DIR / "src"))

import build_kb_completeness_report as completeness  # noqa: E402


class TestKbCompleteness(unittest.TestCase):
    def test_core_gaps_are_closed(self) -> None:
        report = completeness.build()
        summary = report["summary"]
        self.assertEqual(summary["environment_missing"], 0)
        self.assertEqual(summary["pathogen_missing"], 0)
        self.assertEqual(summary["pathogen_unknown_taxon_unique"], 0)
        self.assertEqual(summary["control_missing"], 0)
        self.assertEqual(summary["part_missing"], 0)
        self.assertEqual(summary["growth_conditions_missing_plants"], 0)
        self.assertEqual(summary["plant_phase_missing"], 0)

    def test_control_coverage_is_complete(self) -> None:
        report = completeness.build()
        summary = report["summary"]
        self.assertEqual(summary["control_missing"], 0)
        self.assertEqual(summary["control_specific_missing"], 0)

    def test_control_fallback_logic(self) -> None:
        from rdflib import Graph, Namespace, URIRef

        kbr = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
        graph = Graph()
        disease = URIRef("urn:disease")
        plant = URIRef("urn:plant")
        action = URIRef("urn:action")
        graph.add((plant, kbr.pengendalianUmum, action))
        self.assertEqual(completeness.control_status(graph, disease, plant), "fallback")
        graph.add((disease, kbr.dikendalikanDengan, action))
        self.assertEqual(completeness.control_status(graph, disease, plant), "specific")

    def test_scope_is_fixed(self) -> None:
        report = completeness.build()
        self.assertEqual(report["summary"]["diseases"], 53)
        self.assertEqual(report["summary"]["plants"], 7)


if __name__ == "__main__":
    unittest.main()
