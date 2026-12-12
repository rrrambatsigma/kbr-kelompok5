"""Validasi profil patogen terkurasi dan bukti per klaim."""

from __future__ import annotations

import csv
import unittest
from pathlib import Path

from rdflib import Graph, Literal, Namespace
from rdflib.namespace import RDFS

ONTO_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = ONTO_DIR.parent
TABLE_DIR = PROJECT_ROOT / "03_knowledge_tables" / "curated" / "PATHOGEN"
PROFILES = TABLE_DIR / "pathogen_profiles.csv"
EVIDENCE = TABLE_DIR / "pathogen_profile_evidence.csv"
SOURCES = PROJECT_ROOT / "01_knowledge_sources" / "sources.csv"
ONTOLOGY = ONTO_DIR / "ontology.ttl"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")

PROFILE_COLUMNS = {
    "pathogen_id",
    "scientific_name",
    "taxon_rank",
    "description",
    "taxon_kingdom",
    "taxon_phylum",
    "taxon_class",
    "taxon_order",
    "taxon_family",
    "taxon_genus",
    "review_status",
}

TAXONOMY_PROPERTIES = (
    "kerajaanPatogen",
    "filumPatogen",
    "kelasPatogen",
    "ordoPatogen",
    "familiPatogen",
    "genusPatogen",
)

REQUIRED_BY_RANK = {
    "kingdom": ("kerajaanPatogen",),
    "genus": (
        "kerajaanPatogen",
        "filumPatogen",
        "kelasPatogen",
        "ordoPatogen",
        "genusPatogen",
    ),
    "species": TAXONOMY_PROPERTIES,
}


def read_rows(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


class TestPathogenProfiles(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.profiles = read_rows(PROFILES)
        cls.evidence = read_rows(EVIDENCE)
        cls.sources = {row["source_id"]: row for row in read_rows(SOURCES)}
        cls.graph = Graph()
        cls.graph.parse(ONTOLOGY, format="turtle")

    def test_csv_headers(self) -> None:
        self.assertTrue(PROFILE_COLUMNS.issubset(self.profiles[0].keys()))
        self.assertTrue(
            {"pathogen_id", "claim", "source_id", "locator", "quote", "review_status"}
            .issubset(self.evidence[0].keys())
        )

    def test_profile_ids_are_unique(self) -> None:
        ids = [row["pathogen_id"] for row in self.profiles]
        self.assertEqual(len(ids), len(set(ids)))

    def test_verified_profiles_are_complete_and_backed(self) -> None:
        evidence_by_pathogen: dict[str, list[dict[str, str]]] = {}
        for row in self.evidence:
            evidence_by_pathogen.setdefault(row["pathogen_id"], []).append(row)

        for profile in self.profiles:
            if profile["review_status"].strip().lower() not in {"verified", "auto_ok"}:
                continue

            pathogen_id = profile["pathogen_id"].strip()
            subject = next(
                (
                    candidate
                    for candidate in self.graph.subjects(
                        KBR.identifierSumber, Literal(pathogen_id)
                    )
                    if (candidate, RDFS.label, None) in self.graph
                    and (candidate, KBR.deskripsiPatogen, None) in self.graph
                ),
                None,
            )
            self.assertIsNotNone(subject, f"patogen {pathogen_id} tidak ada di ontologi")
            self.assertEqual(
                str(self.graph.value(subject, KBR.namaIlmiahPatogen)),
                profile["scientific_name"].strip(),
            )
            self.assertTrue(str(self.graph.value(subject, KBR.deskripsiPatogen)).strip())
            rank = profile.get("taxon_rank", "species").strip().lower()
            required = REQUIRED_BY_RANK.get(rank)
            self.assertIsNotNone(required, f"{pathogen_id} punya taxon_rank tak dikenal: {rank}")
            for prop in required:
                self.assertTrue(
                    str(self.graph.value(subject, KBR[prop]) or "").strip(),
                    f"{pathogen_id} tidak punya {prop}",
                )

            rows = evidence_by_pathogen.get(pathogen_id, [])
            self.assertTrue(rows, f"{pathogen_id} tidak punya bukti profil")
            linked = list(self.graph.objects(subject, KBR.didukungOleh))
            self.assertGreaterEqual(len(linked), len(rows))

            for row in rows:
                self.assertEqual(row["review_status"].strip().lower(), "verified")
                self.assertIn(row["source_id"], self.sources)
                self.assertTrue(row["quote"].strip())
                self.assertTrue(row["locator"].strip())


if __name__ == "__main__":
    unittest.main()
