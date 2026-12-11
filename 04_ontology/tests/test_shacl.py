"""Gate SHACL untuk artefak ontologi hasil inferensi.

Bentuk ada di ``kb/shapes.ttl``. Test dilewati bila ``pyshacl`` belum terpasang.
"""

from __future__ import annotations

import unittest
from pathlib import Path

from rdflib import Graph

ONTO_DIR = Path(__file__).resolve().parent.parent
ARTIFACT = ONTO_DIR / "ontology_md_inferred.ttl"
SHAPES = ONTO_DIR / "kb" / "shapes.ttl"

try:
    import pyshacl
except ImportError:  # pragma: no cover - dependensi opsional
    pyshacl = None


@unittest.skipIf(pyshacl is None, "pyshacl belum terpasang")
class ShaclConformanceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        if not ARTIFACT.exists():
            raise unittest.SkipTest("ontology_md_inferred.ttl belum dibuat")
        cls.data = Graph()
        cls.data.parse(ARTIFACT, format="turtle")
        cls.shapes = Graph()
        cls.shapes.parse(SHAPES, format="turtle")

    def test_artifact_conforms_to_shapes(self) -> None:
        conforms, _graph, report = pyshacl.validate(
            self.data,
            shacl_graph=self.shapes,
            inference="rdfs",
            advanced=True,
        )
        self.assertTrue(conforms, report)
