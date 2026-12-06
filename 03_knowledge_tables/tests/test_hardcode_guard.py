"""Guardrail: cegah daftar/ambang domain kembali ke Python produksi."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILES = sorted((ROOT / "03_knowledge_tables" / "src").glob("*.py")) + sorted(
    (ROOT / "04_ontology").glob("*.py")
)
ALLOW_FILES = {
    "knowledge.py",
    "tbox.py",
    "build_extended_tables.py",
    "build_env_practice_gap_audit.py",
}
BANNED = [
    re.compile(r"SCOPE_PLANTS\s*=\s*\{\s*[\"']"),
    re.compile(r"PLANT_ORDER\s*=\s*\{\s*[\"']"),
    re.compile(r"CONDITION_LABELS\s*=\s*\{\s*[\"']"),
    re.compile(r"temperature_bucket|rainfall_bucket|humidity_bucket|light_bucket|percent_light_bucket|ph_bucket"),
    re.compile(r"\"Faktor(Lingkungan|Risiko)\""),
    re.compile(r"\"Kondisi(Tanah|Suhu|CurahHujan|Kelembapan|Cahaya|Drainase|Iklim|Dataran)[A-Za-z]*\""),
]
PLANT_NAME = re.compile(r"\"(Padi|Kedelai|Jagung|UbiJalar|UbiKayu|KacangTanah|KacangHijau)\"")


class TestHardcodeGuard(unittest.TestCase):
    def test_no_domain_lists_or_thresholds_in_python(self) -> None:
        problems: list[str] = []
        for path in FILES:
            if path.name in ALLOW_FILES:
                continue
            for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                stripped = line.strip()
                if not stripped or stripped.startswith("#"):
                    continue
                for pattern in BANNED:
                    if pattern.search(line):
                        problems.append(f"{path.name}:{number}: {stripped}")
                if PLANT_NAME.search(line) and not (
                    "plant=" in line
                    or "plant_scope" in line
                    or "plant_target" in line
                ):
                    problems.append(f"{path.name}:{number}: {stripped}")
        self.assertFalse(problems, "hardcode domain tersisa:\n" + "\n".join(problems))


if __name__ == "__main__":
    unittest.main()
