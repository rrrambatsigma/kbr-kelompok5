import { ApiError } from "../services/api/client";

export function friendlyApiError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Terjadi kesalahan yang tidak terduga. Silakan coba lagi.";
  }

  switch (error.code) {
    case "NETWORK_ERROR":
      return "Tidak dapat terhubung ke TaniCare. Periksa koneksi lalu coba lagi.";
    case "REQUEST_TIMEOUT":
      return "Permintaan terlalu lama. Periksa koneksi lalu coba lagi.";
    case "FUSEKI_UNAVAILABLE":
      return "Data tanaman sedang tidak tersedia. Coba beberapa saat lagi.";
    case "REASONING_UNAVAILABLE":
      return "Data hasil diagnosis sedang tidak tersedia. Coba beberapa saat lagi.";
    case "DEPENDENCY_UNAVAILABLE":
      return "Sebagian layanan TaniCare belum siap. Coba lagi setelah beberapa saat.";
    case "ONTOLOGY_MISMATCH":
      return "Data TaniCare sedang diperbarui. Coba lagi nanti.";
    case "INVALID_REQUEST":
      return error.message || "Data yang dikirim belum lengkap atau tidak valid.";
    case "UNAUTHORIZED":
      return error.message || "Silakan masuk terlebih dahulu.";
    case "AUTH_UNAVAILABLE":
      return "Fitur akun belum tersedia.";
    case "CONFLICT":
      return error.message || "Data sudah dipakai.";
    case "TOO_MANY_REQUESTS":
      return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
    case "NOT_FOUND":
      return "Data yang diminta tidak ditemukan.";
    case "INVALID_RESPONSE":
      return "Terjadi kesalahan saat memuat data. Coba lagi.";
    default:
      return error.message || "Permintaan gagal. Silakan coba lagi.";
  }
}
