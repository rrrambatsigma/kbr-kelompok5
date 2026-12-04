import { REASONING_CONFIG } from "./config.js";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/**
 * Kekuatan bukti kandidat: gabungan bobot aturan gejala yang menyala.
 *
 * Nilai = 0.5 × bobot tertinggi + 0.5 × rata-rata bobot. Setiap bukti
 * dihitung sekali; komponen bobot tertinggi menjaga kandidat dengan satu
 * aturan sangat khas tetap kompetitif, sedangkan rata-rata mencegah banyak
 * bukti lemah menaikkan skor berlebihan.
 */
export function evidenceStrength(weights: readonly number[]): number {
  if (weights.length === 0) {
    return 0;
  }

  let total = 0;
  let max = 0;
  for (const weight of weights) {
    const value = clamp(weight, 0, 1);
    total += value;
    max = Math.max(max, value);
  }

  const mean = total / weights.length;
  return clamp(0.5 * max + 0.5 * mean, 0, 1);
}

/**
 * Skor akhir = kekuatan bukti rata-rata x kelengkapan penjelasan x cakupan
 * penyakit. Kedua faktor penalti tidak pernah nol, supaya kandidat yang punya
 * bukti tetap muncul dengan skor kecil.
 */
export function scoreCandidate(
  evidenceStrength: number,
  completeness: number,
  coverage: number,
  phaseFactor = 1
): number {
  const strength = clamp(evidenceStrength, 0, 1);
  const complete = clamp(completeness, 0, 1);
  const cover = clamp(coverage, 0, 1);
  const phase = Math.max(1, phaseFactor);

  const score =
    strength *
    (REASONING_CONFIG.completenessFloor +
      (1 - REASONING_CONFIG.completenessFloor) * complete) *
    (REASONING_CONFIG.coverageFloor +
      (1 - REASONING_CONFIG.coverageFloor) * cover) *
    phase;

  return round4(score);
}
