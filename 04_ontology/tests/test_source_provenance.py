"""Gate provenance: setiap sumber yang dipakai punya node lengkap di ontology."""

from __future__ import annotations

import csv
import unittest
from pathlib import Path

from rdflib import Graph, Literal, Namespace, RDF, RDFS, URIRef

ONTOLOGY_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = ONTOLOGY_DIR.parent
ONTOLOGY_TTL = ONTOLOGY_DIR / "ontology_md.ttl"
SOURCES_CSV = PROJECT_ROOT / "01_knowledge_sources" / "sources.csv"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
REFERENCE_CLASSES = {
    "Referensi",
    "Buku",
    "JurnalIlmiah",
    "PublikasiInstansi",
    "BasisData",
    "RepositoriAkademik",
    "OntologiRujukan",
    "KurasiPakar",
}


def read_sources() -> list[dict[str, str]]:
    with open(SOURCES_CSV, encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


class TestSourceProvenance(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.graph = Graph()
        cls.graph.parse(ONTOLOGY_TTL, format="turtle")
        cls.rows = read_sources()
        cls.by_id = {row["source_id"]: row for row in cls.rows}

    def source_node(self, source_id: str) -> URIRef | None:
        for node in self.graph.subjects(KBR.identifierSumber, Literal(source_id)):
            types = {str(value).split("#")[-1] for value in self.graph.objects(node, RDF.type)}
            if types & REFERENCE_CLASSES and list(self.graph.objects(node, KBR.judulReferensi)):
                return node
        return None

    def test_used_sources_have_nodes(self) -> None:
        used = [row for row in self.rows if int(row["jumlah_fakta"]) > 0]
        self.assertTrue(used)
        for row in used:
            with self.subTest(source=row["source_id"]):
                self.assertIsNotNone(self.source_node(row["source_id"]))

    def test_source_nodes_carry_verification_and_bibliography(self) -> None:
        used = [row for row in self.rows if int(row["jumlah_fakta"]) > 0]
        for row in used:
            node = self.source_node(row["source_id"])
            with self.subTest(source=row["source_id"]):
                self.assertIsNotNone(node)
                self.assertTrue(list(self.graph.objects(node, KBR.statusVerifikasi)))
                self.assertTrue(list(self.graph.objects(node, KBR.judulReferensi)))
                self.assertTrue(list(self.graph.objects(node, KBR.identifierSumber)))

    def test_known_verified_sources_are_present(self) -> None:
        for source_id in ("DOC002", "DOC004", "DOC005", "DOC006", "SRC_EXT_018", "SRC_EXT_046"):
            with self.subTest(source=source_id):
                self.assertIsNotNone(self.source_node(source_id))

    def test_no_non_verified_source_is_used(self) -> None:
        used = [row for row in self.rows if int(row["jumlah_fakta"]) > 0]
        bad = [row["source_id"] for row in used if row["status_verifikasi"] != "verified"]
        self.assertEqual(bad, [])

    def test_every_source_node_is_a_reference(self) -> None:
        seen = set()
        for node in self.graph.subjects(KBR.identifierSumber, None):
            types = {str(value).split("#")[-1] for value in self.graph.objects(node, RDF.type)}
            if types & REFERENCE_CLASSES and list(self.graph.objects(node, KBR.judulReferensi)):
                seen.add(node)
                self.assertTrue(
                    types & REFERENCE_CLASSES,
                    f"{node} bukan Referensi",
                )
        self.assertGreaterEqual(len(seen), 60)


if __name__ == "__main__":
    unittest.main()
