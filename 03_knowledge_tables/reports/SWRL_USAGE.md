# Penggunaan Aturan SWRL

> Dibuat otomatis oleh `03_knowledge_tables/src/build_swrl_usage_report.py`.

**Keputusan arsitektur:** Opsi B ? SWRL tetap lapisan ontology. Modul memakai query mentah kecuali output yang sudah dibaca langsung.

- Total aturan: **37**.
- Menghasilkan inferred fact: **25**.
- Belum menghasilkan inferred fact: **12**.

| Aturan | Output | Fired | Status | Catatan |
|---|---|---:|---|---|
| Rekomendasi pengendalian spesifik penyakit | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPengendalian | 793 | API-only | Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya. |
| Rekomendasi pengendalian umum tanaman | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPengendalian | 793 | API-only | Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya. |
| Rekomendasi varietas tahan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanVarietas | 357 | API-only | Dibaca endpoint /api/diseases/:id/recommendations; M3 memakai relasi tahanTerhadap mentah. |
| Risiko lingkungan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menandaiRisikoLingkungan | 70 | API-only | Dibaca endpoint /api/diseases/:id/recommendations; M3 menghitung risiko dari dipengaruhiOleh. |
| Inang patogen dari penyakit yang disebabkan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#memilikiInang | 69 | M2 | Dipakai M2 untuk daftar tanaman inang patogen. |
| Klasifikasi curah hujan rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanRendah | 0 | M3-mapped | Kategori M3 Curah hujan rendah dipetakan ke kelas CurahHujanRendah. |
| Klasifikasi curah hujan sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanSedang | 0 | M3-mapped | Kategori M3 Curah hujan sedang dipetakan ke kelas CurahHujanSedang. |
| Klasifikasi pH tanah basa | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHBasa | 0 | M3-mapped | Kategori M3 Tanah basa dipetakan ke kelas pHBasa. |
| Klasifikasi pH tanah masam | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHMasam | 0 | M3-mapped | Kategori M3 Tanah asam dipetakan ke kelas pHMasam. |
| Klasifikasi pH tanah netral | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHNetral | 0 | M3-mapped | Kategori M3 Tanah netral dipetakan ke kelas pHNetral. |
| Klasifikasi suhu rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuRendah | 0 | M3-mapped | Kategori M3 Suhu dingin dipetakan ke kelas SuhuRendah. |
| Kandidat kuat dari dua gejala kanonik berbeda | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#kandidatKuat | 114 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Kandidat penyakit dari faktor lingkungan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menghasilkanPenyakit | 273 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Kandidat penyakit dari gejala kanonik | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menghasilkanPenyakit | 273 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi curah hujan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanTinggi | 4 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi curah hujan tinggi dari kondisi kualitatif | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanTinggi | 4 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan tanah rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahRendah | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan tanah sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahSedang | 1 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan tanah tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahTinggi | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan udara rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraRendah | 1 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan udara sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraSedang | 1 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi kelembapan udara tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraTinggi | 2 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi suhu sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuSedang | 9 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Klasifikasi suhu tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuTinggi | 10 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Patogen kandidat dari penyakit hasil diagnosis | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#mengidentifikasiPatogen | 378 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Penyakit pada fase pertumbuhan terpilih | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#penyakitPadaFase | 45 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Penyakit rentan pada fase pertumbuhan terpilih | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#rentanPadaFase | 13 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Rekomendasi praktik budidaya tanaman | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPraktik | 1921 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit curah hujan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoCurahHujanTinggi | 3 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit drainase buruk | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoDrainaseBuruk | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit kelembapan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoKelembapanTinggi | 2 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit musim hujan | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoMusimHujan | 4 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit pemupukan nitrogen berlebih | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoPemupukanNBerlebih | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit suhu tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoSuhuTinggi | 10 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit tanah lembap | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoTanahLembap | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Risiko penyakit tanah masam | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoTanahMasam | 0 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |
| Varietas rentan terhadap penyakit kandidat | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menandaiVarietasRentan | 26 | ontology-only | Belum ada konsumen runtime langsung; dipakai sebagai lapisan inferensi ontology. |

## Arti status

- **M2**: output aturan dibaca langsung oleh modul M2.
- **API-only**: output tersedia lewat endpoint rekomendasi penyakit, tetapi belum dipanggil halaman utama.
- **M3-mapped**: kategori M3 punya jembatan eksplisit ke kelas SWRL.
- **ontology-only**: belum ada konsumen runtime langsung.
