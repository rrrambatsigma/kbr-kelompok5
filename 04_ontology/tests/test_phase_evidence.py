"""Gate bukti fase: CSV fase konsisten dan bukti eksternal dapat dilacak."""

from __future__ import annotations

import csv
import unittest
from pathlib import Path

from rdflib import Graph, RDF
from rdflib.namespace import PROV, Namespace

ONTOLOGY_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = ONTOLOGY_DIR.parent
PHASE_CSV = (
    PROJECT_ROOT
    / "03_knowledge_tables"
    / "curated"
    / "EXTERNAL_ENV"
    / "disease_phases.csv"
)
SOURCES_CSV = PROJECT_ROOT / "01_knowledge_sources" / "sources.csv"
ONTOLOGY_TTL = ONTOLOGY_DIR / "ontology_md.ttl"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
EXPERT_LOCATOR = "Kurasi pakar tim TaniCare (tanpa halaman sumber)"
EVIDENCE_FIELDS = {
    "claim_id", "disease", "plant", "phase_local", "phase_class", "relation",
    "source_id", "locator", "quote", "confidence", "review_status",
    "jenis_bukti", "notes",
}


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def local_name(value: object) -> str:
    return str(value).rsplit("#", 1)[-1]


class TestPhaseEvidenceCsv(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.rows = read_csv(PHASE_CSV)
        cls.header = list(cls.rows[0].keys())
        cls.sources = {
            row["source_id"]: row for row in read_csv(SOURCES_CSV)
        }

    def test_header_has_locator_and_evidence_kind(self) -> None:
        self.assertEqual(set(self.header), EVIDENCE_FIELDS)

    def test_every_row_has_same_width(self) -> None:
        with PHASE_CSV.open(encoding="utf-8-sig", newline="") as handle:
            widths = {len(row) for row in csv.reader(handle)}
        self.assertEqual(widths, {len(self.header)})

    def test_every_claim_has_required_fields(self) -> None:
        for row in self.rows:
            with self.subTest(claim=row["claim_id"]):
                for field in (
                    "claim_id", "disease", "plant", "phase_local",
                    "phase_class", "source_id", "locator", "quote",
                    "jenis_bukti",
                ):
                    self.assertTrue(row[field].strip(), f"{field} kosong")
                self.assertIn(row["jenis_bukti"], {"eksternal", "kurasi_pakar"})

    def test_external_claim_uses_verified_registered_source(self) -> None:
        external = [row for row in self.rows if row["jenis_bukti"] == "eksternal"]
        self.assertTrue(external, "belum ada klaim fase eksternal")
        for row in external:
            with self.subTest(claim=row["claim_id"]):
                source = self.sources.get(row["source_id"])
                self.assertIsNotNone(source, "sumber tidak terdaftar")
                self.assertEqual(source["status_verifikasi"], "verified")
                self.assertNotEqual(row["locator"], EXPERT_LOCATOR)
                self.assertFalse(row["quote"].startswith("Kurasi pakar:"))
                self.assertTrue(row["quote"].strip())

    def test_expert_claim_is_marked_as_expert(self) -> None:
        expert = [row for row in self.rows if row["jenis_bukti"] == "kurasi_pakar"]
        for row in expert:
            with self.subTest(claim=row["claim_id"]):
                self.assertEqual(row["source_id"], "KURASI_PAKAR")
                self.assertEqual(row["review_status"], "expert_pending")
                self.assertEqual(row["locator"], EXPERT_LOCATOR)


class TestPhaseEvidenceOntology(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.graph = Graph()
        cls.graph.parse(ONTOLOGY_TTL, format="turtle")

    def phase_evidence(self) -> list:
        return [
            node
            for node in self.graph.subjects(RDF.type, KBR.BuktiSumber)
            if local_name(node).startswith("BuktiFase")
        ]

    def test_phase_evidence_has_source_and_locator(self) -> None:
        evidence = self.phase_evidence()
        self.assertTrue(evidence)
        for node in evidence:
            with self.subTest(node=local_name(node)):
                self.assertTrue(list(self.graph.objects(node, KBR.identifierSumber)))
                locator = self.graph.value(node, KBR.locatorSumber)
                page = self.graph.value(node, KBR.halamanSumber)
                self.assertTrue(locator or page, "bukti fase tanpa halaman/locator")

        # Node yang berasal dari disease_phases.csv membawa locatorSumber;
        # node bukti gejala lama hanya membawa halamanSumber.
        with_locator = [
            node
            for node in evidence
            if self.graph.value(node, KBR.locatorSumber) is not None
        ]
        self.assertEqual(len(with_locator), len(read_csv(PHASE_CSV)))
        for node in with_locator:
            with self.subTest(node=local_name(node)):
                locator = self.graph.value(node, KBR.locatorSumber)
                self.assertNotIn(" entri ", str(locator))
                self.assertNotEqual(str(locator), "KURASI_PAKAR entri KURASI_PAKAR")
                source_id = str(self.graph.value(node, KBR.identifierSumber))
                if source_id == "DOC002":
                    self.assertTrue(str(locator).startswith("hlm. "))
                    self.assertTrue(self.graph.value(node, KBR.halamanSumber))

    def test_external_phase_evidence_not_derived_from_expert(self) -> None:
        for node in self.phase_evidence():
            source_id = self.graph.value(node, KBR.identifierSumber)
            if source_id is None or not str(source_id).startswith("SRC_EXT"):
                continue
            with self.subTest(node=local_name(node)):
                derived = [local_name(value) for value in self.graph.objects(node, PROV.wasDerivedFrom)]
                self.assertTrue(derived)
                self.assertNotIn("ReferensiKurasiPakar", derived)


if __name__ == "__main__":
    unittest.main()
