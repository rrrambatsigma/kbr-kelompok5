"""Bangun laporan cakupan profil patogen dari ontologi dan tabel terkurasi.

Laporan ini tidak mengisi klaim apa pun. Tujuannya memastikan setiap patogen
lokal di ontologi punya status eksplisit: sudah punya profil terverifikasi,
atau masih gap dan perlu riset sumber.
"""

from __future__ import annotations

import csv
from pathlib import Path

from rdflib import Graph, Namespace
from rdflib.namespace import RDF, RDFS

ROOT = Path(__file__).resolve().parents[2]
ONTOLOGY = ROOT / "04_ontology" / "ontology.ttl"
PROFILES = ROOT / "03_knowledge_tables" / "curated" / "PATHOGEN" / "pathogen_profiles.csv"
EVIDENCE = ROOT / "03_knowledge_tables" / "curated" / "PATHOGEN" / "pathogen_profile_evidence.csv"
OUT_CSV = ROOT / "03_knowledge_tables" / "reports" / "PATHOGEN_PROFILE_COVERAGE.csv"
OUT_MD = ROOT / "03_knowledge_tables" / "reports" / "PATHOGEN_PROFILE_COVERAGE.md"

KBR = Namespace("http://kbr.kelompok5.org/penyakit-tanaman-pangan#")
TAXONOMY = (
    "kerajaanPatogen",
    "filumPatogen",
    "kelasPatogen",
    "ordoPatogen",
    "familiPatogen",
    "genusPatogen",
)


def read_rows(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def local_name(uri) -> str:
    return str(uri).rsplit("#", 1)[-1]


def label_of(graph: Graph, subject) -> str:
    label = graph.value(subject, RDFS.label)
    if label is not None:
        return str(label)
    scientific = graph.value(subject, KBR.namaIlmiahPatogen)
    return str(scientific) if scientific is not None else local_name(subject)


def main() -> None:
    graph = Graph()
    graph.parse(ONTOLOGY, format="turtle")

    profiles = {
        row["pathogen_id"].strip(): row
        for row in read_rows(PROFILES)
        if row.get("pathogen_id", "").strip()
    }
    evidence_count: dict[str, int] = {}
    for row in read_rows(EVIDENCE):
        pathogen_id = row.get("pathogen_id", "").strip()
        if pathogen_id:
            evidence_count[pathogen_id] = evidence_count.get(pathogen_id, 0) + 1

    rows: list[dict[str, str]] = []
    for subject in sorted(
        graph.subjects(KBR.namaIlmiahPatogen, None), key=lambda item: str(item)
    ):
        pathogen_id_value = graph.value(subject, KBR.identifierSumber)
        pathogen_id = str(pathogen_id_value).strip() if pathogen_id_value is not None else ""
        if not pathogen_id.startswith("PAT_"):
            continue

        profile = profiles.get(pathogen_id)
        review = (profile or {}).get("review_status", "").strip().lower()
        rank = (profile or {}).get("taxon_rank", "species").strip().lower()
        required = {
            "kingdom": ("taxon_kingdom",),
            "genus": (
                "taxon_kingdom",
                "taxon_phylum",
                "taxon_class",
                "taxon_order",
                "taxon_genus",
            ),
            "species": (
                "taxon_kingdom",
                "taxon_phylum",
                "taxon_class",
                "taxon_order",
                "taxon_family",
                "taxon_genus",
            ),
        }.get(rank, ())
        taxonomy_complete = profile is not None and all(
            (profile.get(column) or "").strip() for column in required
        )
        evidence_links = evidence_count.get(pathogen_id, 0)
        verified = review in {"verified", "auto_ok"} and taxonomy_complete and evidence_links > 0

        diseases = sorted(
            label_of(graph, disease)
            for disease in graph.objects(subject, KBR.menyebabkanPenyakit)
        )
        plants = sorted(
            {
                label_of(graph, plant)
                for disease in graph.objects(subject, KBR.menyebabkanPenyakit)
                for plant in graph.objects(disease, KBR.menyerangTanaman)
            }
        )
        taxon = next(
            (
                label_of(graph, cls)
                for cls in graph.objects(subject, RDF.type)
                if cls != KBR.Patogen and str(cls).startswith(str(KBR))
            ),
            "Patogen",
        )

        rows.append(
            {
                "pathogen_id": pathogen_id,
                "local_name": local_name(subject),
                "scientific_name": str(
                    graph.value(subject, KBR.namaIlmiahPatogen) or label_of(graph, subject)
                ),
                "taxon": taxon,
                "taxon_rank": rank,
                "profile_status": "verified" if verified else "gap",
                "description_status": "verified" if (profile or {}).get("description") else "gap",
                "taxonomy_status": "verified" if taxonomy_complete else "gap",
                "evidence_rows": str(evidence_links),
                "diseases": "; ".join(diseases),
                "host_plants": "; ".join(plants),
                "next_action": (
                    "Sudah lengkap; pertahankan bukti."
                    if verified
                    else "Cari sumber otoritatif, tambahkan baris profil dan bukti, lalu review."
                ),
            }
        )

    rows.sort(key=lambda row: row["pathogen_id"])
    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    with OUT_CSV.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    verified = sum(1 for row in rows if row["profile_status"] == "verified")
    gaps = len(rows) - verified
    lines = [
        "# Cakupan Profil Patogen",
        "",
        f"- Total patogen lokal: **{len(rows)}**",
        f"- Profil terverifikasi: **{verified}**",
        f"- Gap: **{gaps}**",
        "",
        "| Pathogen | Nama ilmiah | Status | Bukti |",
        "|---|---|---|---|",
    ]
    for row in rows:
        lines.append(
            f"| `{row['pathogen_id']}` | {row['scientific_name']} | "
            f"{row['profile_status']} | {row['evidence_rows']} |"
        )
    lines.extend(
        [
            "",
            "Patogen berstatus `gap` tetap tampil di M2 dengan data dasar; klaim",
            "profil tidak dikarang sampai sumber, locator, dan kutipan tersedia.",
        ]
    )
    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(f"output: {OUT_CSV}")
    print(f"output: {OUT_MD}")
    print(f"patogen: {len(rows)} | verified: {verified} | gap: {gaps}")


if __name__ == "__main__":
    main()
