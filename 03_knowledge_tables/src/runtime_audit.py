"""Pemilihan artefak ontology untuk audit runtime dan authoring.

Audit kelengkapan memakai artefak runtime (``ontology_md_inferred.ttl``) agar
hasilnya sama dengan yang dipakai aplikasi. Opsi ``--asserted`` disediakan untuk
audit authoring pada ``ontology_md.ttl``.
"""

from __future__ import annotations

import argparse
from pathlib import Path

ONTO_DIR = Path(__file__).resolve().parents[2] / "04_ontology"
INFERRED_TTL = ONTO_DIR / "ontology_md_inferred.ttl"
ASSERTED_TTL = ONTO_DIR / "ontology_md.ttl"


def add_ontology_argument(parser: argparse.ArgumentParser) -> None:
    """Tambahkan opsi pemilihan artefak ontology ke parser."""
    parser.add_argument(
        "--asserted",
        action="store_true",
        help="audit ontology_md.ttl (authoring), bukan ontology_md_inferred.ttl (runtime)",
    )


def ontology_path(asserted: bool = False) -> Path:
    """Kembalikan path artefak ontology sesuai mode audit."""
    return ASSERTED_TTL if asserted else INFERRED_TTL


def parse_ontology_argument() -> bool:
    """Parse hanya opsi ``--asserted`` untuk skrip audit."""
    parser = argparse.ArgumentParser(add_help=True)
    add_ontology_argument(parser)
    args, _unknown = parser.parse_known_args()
    return bool(args.asserted)
