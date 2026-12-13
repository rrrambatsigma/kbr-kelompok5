# Penggunaan Aturan SWRL

> Dibuat otomatis oleh `03_knowledge_tables/src/build_swrl_usage_report.py`.

**Keputusan arsitektur:** Opsi B ? SWRL tetap lapisan ontology. Modul memakai query mentah kecuali output yang sudah dibaca langsung.

- Total aturan: **37**.
- Menghasilkan inferred fact: **25**.
- Belum menghasilkan inferred fact: **12**.

| Aturan | Output | Fired | Firing | Status | Catatan |
|---|---|---:|---|---|---|
| Rekomendasi pengendalian spesifik penyakit | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPengendalian | 793 | fired | API-only | Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya. |
| Rekomendasi pengendalian umum tanaman | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPengendalian | 793 | fired | API-only | Dibaca endpoint /api/diseases/:id/recommendations; halaman utama belum memanggilnya. |
| Rekomendasi varietas tahan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanVarietas | 357 | fired | API-only | Dibaca endpoint /api/diseases/:id/recommendations; M3 memakai relasi tahanTerhadap mentah. |
| Risiko lingkungan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menandaiRisikoLingkungan | 70 | fired | API-only | Dibaca endpoint /api/diseases/:id/recommendations; M3 menghitung risiko dari dipengaruhiOleh. |
| Inang patogen dari penyakit yang disebabkan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#memilikiInang | 69 | fired | M2 | Dipakai M2 untuk daftar tanaman inang patogen. |
| Klasifikasi curah hujan rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanRendah | 0 | inactive-no-data | M3-mapped | Kategori M3 Curah hujan rendah dipetakan ke kelas CurahHujanRendah. |
| Klasifikasi curah hujan sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanSedang | 0 | inactive-no-data | M3-mapped | Kategori M3 Curah hujan sedang dipetakan ke kelas CurahHujanSedang. |
| Klasifikasi pH tanah basa | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHBasa | 0 | inactive-no-data | M3-mapped | Kategori M3 Tanah basa dipetakan ke kelas pHBasa. |
| Klasifikasi pH tanah masam | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHMasam | 0 | inactive-no-data | M3-mapped | Kategori M3 Tanah asam dipetakan ke kelas pHMasam. |
| Klasifikasi pH tanah netral | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#pHNetral | 0 | inactive-no-data | M3-mapped | Kategori M3 Tanah netral dipetakan ke kelas pHNetral. |
| Klasifikasi suhu rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuRendah | 0 | inactive-no-data | M3-mapped | Kategori M3 Suhu dingin dipetakan ke kelas SuhuRendah. |
| Kandidat kuat dari dua gejala kanonik berbeda | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#kandidatKuat | 114 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Kandidat penyakit dari faktor lingkungan | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menghasilkanPenyakit | 273 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Kandidat penyakit dari gejala kanonik | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menghasilkanPenyakit | 273 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi curah hujan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanTinggi | 4 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi curah hujan tinggi dari kondisi kualitatif | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#CurahHujanTinggi | 4 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan tanah rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahRendah | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan tanah sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahSedang | 1 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan tanah tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanTanahTinggi | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan udara rendah | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraRendah | 1 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan udara sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraSedang | 1 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi kelembapan udara tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#KelembapanUdaraTinggi | 2 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi suhu sedang | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuSedang | 9 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Klasifikasi suhu tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#SuhuTinggi | 10 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Patogen kandidat dari penyakit hasil diagnosis | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#mengidentifikasiPatogen | 378 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Penyakit pada fase pertumbuhan terpilih | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#penyakitPadaFase | 45 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Penyakit rentan pada fase pertumbuhan terpilih | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#rentanPadaFase | 13 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Rekomendasi praktik budidaya tanaman | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#merekomendasikanPraktik | 1921 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit curah hujan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoCurahHujanTinggi | 3 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit drainase buruk | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoDrainaseBuruk | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit kelembapan tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoKelembapanTinggi | 2 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit musim hujan | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoMusimHujan | 4 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit pemupukan nitrogen berlebih | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoPemupukanNBerlebih | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit suhu tinggi | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoSuhuTinggi | 10 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit tanah lembap | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoTanahLembap | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Risiko penyakit tanah masam | class:http://kbr.kelompok5.org/penyakit-tanaman-pangan#PenyakitRisikoTanahMasam | 0 | inactive-no-data | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |
| Varietas rentan terhadap penyakit kandidat | property:http://kbr.kelompok5.org/penyakit-tanaman-pangan#menandaiVarietasRentan | 26 | fired | accepted-ontology-only | Diterima sebagai lapisan inferensi ontology; tidak dipanggil langsung oleh runtime. |

## Arti status

- **M2**: output aturan dibaca langsung oleh modul M2.
- **API-only**: output tersedia lewat endpoint rekomendasi penyakit, tetapi belum dipanggil halaman utama.
- **M3-mapped**: kategori M3 punya jembatan eksplisit ke kelas SWRL.
- **accepted-ontology-only**: diterima sebagai lapisan ontology, bukan konsumen runtime.
- **fired**: menghasilkan minimal satu inferred fact.
- **inactive-no-data**: belum menghasilkan fact karena data/input belum tersedia.
