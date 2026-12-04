export interface PracticeOption {
  id: string;
  label: string;
}

/**
 * Teknik budidaya yang dipakai sebagai konteks pada modul rekomendasi varietas.
 * Daftar ini sengaja kecil dan berasal dari istilah pengendalian/budidaya yang
 * sudah ada di knowledge base.
 */
export const PRACTICE_OPTIONS: readonly PracticeOption[] = [
  { id: "PemupukanBerimbang", label: "Pemupukan berimbang" },
  { id: "PengaturanJarakTanam", label: "Pengaturan jarak tanam" },
  { id: "PengairanDanDrainase", label: "Pengairan dan drainase" },
  { id: "RotasiTanaman", label: "Rotasi tanaman" },
  { id: "SanitasiLahan", label: "Sanitasi lahan" },
  { id: "PerlakuanBenih", label: "Perlakuan benih" },
  { id: "PengelolaanGulma", label: "Pengelolaan gulma" },
  { id: "PenggunaanVarietasTahan", label: "Penggunaan varietas tahan" },
  { id: "PenggunaanBenihSehat", label: "Penggunaan benih sehat" },
  { id: "PengaturanWaktuTanam", label: "Pengaturan waktu tanam" },
];
