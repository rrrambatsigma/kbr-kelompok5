import type { PathogenIdentification } from "../../modules/m2-identifikasi-patogen/types";
import { apiRequest } from "./client";

/**
 * Data patogen untuk halaman eksplorasi penyakit.
 *
 * Endpoint tetap milik Modul M2 (identifikasi patogen), dipakai ulang oleh
 * halaman Eksplorasi Penyakit agar informasi patogen tampil di dalam detail
 * penyakit tanpa modul patogen terpisah.
 */
export async function getDiseasePathogenInfo(
  diseaseId: string
): Promise<PathogenIdentification> {
  const query = new URLSearchParams({ diseaseId });
  return apiRequest<PathogenIdentification>(
    `/api/modules/identifikasi-patogen?${query.toString()}`
  );
}
