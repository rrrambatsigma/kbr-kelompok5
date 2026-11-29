# Hasil Validasi Reasoning Diagnosis

- Waktu: 2026-11-29T08:51:21.600Z
- Base URL: http://127.0.0.1:3000
- Model: forward-chaining-cf-v1
- Ontology: 39c090348729 / 39c0903487290264109261d2afd546a2138a396f515fb30c7a684f24b007fb09

## Ringkasan (fokus: gold + ambiguous)

| Metrik | Baseline (0.7/0.3) | Model baru | Delta |
|---|---:|---:|---:|
| Top-1 | 0.636 | 0.864 | +0.227 |
| Top-3 | 0.909 | 1.000 | +0.091 |
| MRR | 0.750 | 0.932 | +0.182 |

Kasus fokus: **22**; semua kasus normal: **75**; error request: **0**; negative: **5/5** lulus.
Sanity (53 kasus) tidak masuk fokus karena dibuat dari gejala penyakit itu sendiri.

## Per tipe kasus

| Tipe | Kasus | Top-1 baru | Top-3 baru | MRR baru | Top-1 baseline | Top-3 baseline |
|---|---:|---:|---:|---:|---:|---:|
| gold | 14 | 100.0% | 100.0% | 1.000 | 100.0% | 100.0% |
| sanity | 53 | 100.0% | 100.0% | 1.000 | 100.0% | 100.0% |
| ambiguous | 8 | 62.5% | 100.0% | 0.813 | 0.0% | 75.0% |

## Per tanaman (semua kasus normal)

| Tanaman | Kasus | Top-1 | Top-3 | MRR |
|---|---:|---:|---:|---:|
| Padi | 9 | 88.9% | 100.0% | 0.944 |
| Kedelai | 18 | 100.0% | 100.0% | 1.000 |
| Jagung | 8 | 87.5% | 100.0% | 0.938 |
| UbiJalar | 7 | 100.0% | 100.0% | 1.000 |
| UbiKayu | 20 | 100.0% | 100.0% | 1.000 |
| KacangTanah | 8 | 87.5% | 100.0% | 0.938 |
| KacangHijau | 5 | 100.0% | 100.0% | 1.000 |

## Negative tests

| Kasus | Expected | Actual | Status |
|---|---:|---:|---|
| NEG-PLANT-01 | 404 | 404 | lulus |
| NEG-SYMPTOM-01 | 400 | 400 | lulus |
| NEG-EMPTY-01 | 400 | 400 | lulus |
| NEG-TOPN-01 | 400 | 400 | lulus |
| NEG-DUP-01 | 200 | 200 | lulus |

## Ambang

| Cek | Target | Aktual | Status |
|---|---:|---:|---|
| Top-1 fokus (gold+ambiguous) | 0.700 | 0.864 | lulus |
| Top-3 fokus (gold+ambiguous) | 0.900 | 1.000 | lulus |
| MRR fokus (gold+ambiguous) | 0.800 | 0.932 | lulus |
| Top-1 ambiguous | 0.500 | 0.625 | lulus |

## Kalibrasi confidence (fokus)

| Confidence | Kasus | Top-1 | Top-3 |
|---|---:|---:|---:|
| TINGGI | 11 | 100.0% | 100.0% |
| SEDANG | 9 | 77.8% | 100.0% |
| RENDAH | 2 | 50.0% | 100.0% |

## Peringatan validasi

- PADI-BLAS-01: label berbeda untuk GejalaPenyakitBlasPadiBercakDaun (case: "Bercak daun pada Penyakit Blas (Padi)", ontology: "Bercak daun")
- PADI-BLAS-01: label berbeda untuk GejalaPenyakitBlasPadiMalaiPatah (case: "Malai patah pada Penyakit Blas (Padi)", ontology: "Malai patah")
- PADI-HDB-01: label berbeda untuk GejalaPenyakitHawarDaunBakteriPadiHawarDaun (case: "Hawar daun pada Penyakit Hawar Daun Bakteri (Padi)", ontology: "Hawar daun")
- PADI-HDB-01: label berbeda untuk GejalaPenyakitHawarDaunBakteriPadiKlorosisDaun (case: "Klorosis daun pada Penyakit Hawar Daun Bakteri (Padi)", ontology: "Klorosis daun")
- PADI-HDB-01: label berbeda untuk GejalaPenyakitHawarDaunBakteriPadiLayuDaun (case: "Layu daun pada Penyakit Hawar Daun Bakteri (Padi)", ontology: "Layu daun")
- KEDELAI-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKedelaiBercakDaun (case: "Bercak daun pada Penyakit Karat Daun (Kedelai)", ontology: "Bercak daun")
- KEDELAI-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKedelaiKlorosisDaun (case: "Klorosis daun pada Penyakit Karat Daun (Kedelai)", ontology: "Klorosis daun")
- KEDELAI-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKedelaiBercakTanaman (case: "Bercak pada tanaman pada Penyakit Karat Daun (Kedelai)", ontology: "Bercak pada tanaman")
- KEDELAI-BIJIUNGU-01: label berbeda untuk GejalaPenyakitBercakBijiUnguKedelaiBercakDaun (case: "Bercak daun pada Penyakit Bercak Biji Ungu (Kedelai)", ontology: "Bercak daun")
- KEDELAI-BIJIUNGU-01: label berbeda untuk GejalaPenyakitBercakBijiUnguKedelaiHawarDaun (case: "Hawar daun pada Penyakit Bercak Biji Ungu (Kedelai)", ontology: "Hawar daun")
- KEDELAI-BIJIUNGU-01: label berbeda untuk GejalaPenyakitBercakBijiUnguKedelaiNekrosisDaun (case: "Nekrosis daun pada Penyakit Bercak Biji Ungu (Kedelai)", ontology: "Nekrosis daun")
- JAGUNG-BULAI-01: label berbeda untuk GejalaPenyakitBulaiJagungKlorosisDaun (case: "Klorosis daun pada Penyakit Bulai (Jagung)", ontology: "Klorosis daun")
- JAGUNG-BULAI-01: label berbeda untuk GejalaPenyakitBulaiJagungKerdilTanaman (case: "Kerdil tanaman pada Penyakit Bulai (Jagung)", ontology: "Kerdil tanaman")
- JAGUNG-BULAI-01: label berbeda untuk GejalaPenyakitBulaiJagungPertumbuhanTerhambat (case: "Pertumbuhan terhambat pada Penyakit Bulai (Jagung)", ontology: "Pertumbuhan terhambat")
- JAGUNG-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunJagungKlorosisDaun (case: "Klorosis daun pada Penyakit Karat Daun (Jagung)", ontology: "Klorosis daun")
- JAGUNG-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunJagungBercakTanaman (case: "Bercak pada tanaman pada Penyakit Karat Daun (Jagung)", ontology: "Bercak pada tanaman")
- UBIJALAR-KUDIS-01: label berbeda untuk GejalaPenyakitKudisUbiJalarBercakDaun (case: "Bercak daun pada Penyakit kudis (Ubi jalar)", ontology: "Bercak daun")
- UBIJALAR-KUDIS-01: label berbeda untuk GejalaPenyakitKudisUbiJalarKlorosisTanaman (case: "Klorosis pada tanaman pada Penyakit kudis (Ubi jalar)", ontology: "Klorosis pada tanaman")
- UBIJALAR-KUDIS-01: label berbeda untuk GejalaPenyakitKudisUbiJalarBercakTanaman (case: "Bercak pada tanaman pada Penyakit kudis (Ubi jalar)", ontology: "Bercak pada tanaman")
- UBIJALAR-BUSUKHITAM-01: label berbeda untuk GejalaPenyakitBusukHitamBlackRotUbiJalarBusukAkar (case: "Busuk akar pada Penyakit busuk hitam (black rot) (Ubi jalar)", ontology: "Busuk akar")
- UBIJALAR-BUSUKHITAM-01: label berbeda untuk GejalaPenyakitBusukHitamBlackRotUbiJalarBusukTanaman (case: "Busuk pada tanaman pada Penyakit busuk hitam (black rot) (Ubi jalar)", ontology: "Busuk pada tanaman")
- UBIKAYU-BUSUKAKAR-01: label berbeda untuk GejalaBusukAkarUbiKayuBusukAkar (case: "Busuk akar pada Busuk akar (Ubi kayu)", ontology: "Busuk akar")
- UBIKAYU-BUSUKAKAR-01: label berbeda untuk GejalaBusukAkarUbiKayuBusukBatang (case: "Busuk batang pada Busuk akar (Ubi kayu)", ontology: "Busuk batang")
- UBIKAYU-HDB-01: label berbeda untuk GejalaHawarDaunBakteriUbiKayuHawarDaun (case: "Hawar daun pada Hawar daun bakteri (Ubi kayu)", ontology: "Hawar daun")
- UBIKAYU-HDB-01: label berbeda untuk GejalaHawarDaunBakteriUbiKayuLayuDaun (case: "Layu daun pada Hawar daun bakteri (Ubi kayu)", ontology: "Layu daun")
- KACANGTANAH-BERCAK-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahBercakDaun (case: "Bercak daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Bercak daun")
- KACANGTANAH-BERCAK-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahKlorosisDaun (case: "Klorosis daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Klorosis daun")
- KACANGTANAH-BERCAK-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahBercakTanaman (case: "Bercak pada tanaman pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Bercak pada tanaman")
- KACANGTANAH-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKacangTanahBercakDaun (case: "Bercak daun pada Penyakit Karat Daun (Kacang tanah)", ontology: "Bercak daun")
- KACANGTANAH-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKacangTanahKlorosisDaun (case: "Klorosis daun pada Penyakit Karat Daun (Kacang tanah)", ontology: "Klorosis daun")
- KACANGTANAH-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKacangTanahBercakTanaman (case: "Bercak pada tanaman pada Penyakit Karat Daun (Kacang tanah)", ontology: "Bercak pada tanaman")
- KACANGHIJAU-LAYU-01: label berbeda untuk GejalaPenyakitLayuKacangHijauLayuDaun (case: "Layu daun pada Penyakit Layu (Kacang hijau)", ontology: "Layu daun")
- KACANGHIJAU-LAYU-01: label berbeda untuk GejalaPenyakitLayuKacangHijauBusukTanaman (case: "Busuk pada tanaman pada Penyakit Layu (Kacang hijau)", ontology: "Busuk pada tanaman")
- KACANGHIJAU-EMBUN-01: label berbeda untuk GejalaPenyakitEmbunTepungKacangHijauTepungDaun (case: "Tepung pada daun pada Penyakit Embun Tepung (Kacang hijau)", ontology: "Tepung pada daun")
- PADI-AMBIG-HDB-01: label berbeda untuk GejalaPenyakitHawarDaunBakteriPadiKresek (case: "Kresek pada Penyakit Hawar Daun Bakteri (Padi)", ontology: "Kresek")
- PADI-AMBIG-HDB-01: label berbeda untuk GejalaPenyakitHawarPelepahDaunPadiBercakDaun (case: "Bercak daun pada Penyakit Hawar Pelepah Daun (Padi)", ontology: "Bercak daun")
- PADI-AMBIG-HDB-01: label berbeda untuk GejalaPenyakitKerdilRumputDanKerdilHampaPadiKlorosisDaun (case: "Klorosis daun pada Penyakit Kerdil Rumput dan Kerdil Hampa (Padi)", ontology: "Klorosis daun")
- KEDELAI-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKedelaiBercakTanaman (case: "Bercak pada tanaman pada Penyakit Karat Daun (Kedelai)", ontology: "Bercak pada tanaman")
- KEDELAI-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitBercakBijiUnguKedelaiBercakDaun (case: "Bercak daun pada Penyakit Bercak Biji Ungu (Kedelai)", ontology: "Bercak daun")
- KEDELAI-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitMosaikKedelaiSoybeanMosaicVirusKedelaiKlorosis (case: "Klorosis daun pada Penyakit Mosaik Kedelai (Soybean Mosaic Virus) (Kedelai)", ontology: "Klorosis daun")
- JAGUNG-AMBIG-BULAI-01: label berbeda untuk GejalaPenyakitBulaiJagungKlorosisDaun (case: "Klorosis daun pada Penyakit Bulai (Jagung)", ontology: "Klorosis daun")
- JAGUNG-AMBIG-BULAI-01: label berbeda untuk GejalaPenyakitKaratDaunJagungKlorosisDaun (case: "Klorosis daun pada Penyakit Karat Daun (Jagung)", ontology: "Klorosis daun")
- JAGUNG-AMBIG-BULAI-01: label berbeda untuk GejalaPenyakitLayuStewartJagungKerdilTanaman (case: "Kerdil tanaman pada Penyakit Layu Stewart (Jagung)", ontology: "Kerdil tanaman")
- UBIKAYU-AMBIG-HDB-01: label berbeda untuk GejalaHawarDaunBakteriUbiKayuHawarDaun (case: "Hawar daun pada Hawar daun bakteri (Ubi kayu)", ontology: "Hawar daun")
- UBIKAYU-AMBIG-HDB-01: label berbeda untuk GejalaBercakDaunCoklatUbiKayuBercakDaun (case: "Bercak daun pada Bercak daun Coklat (Ubi kayu)", ontology: "Bercak daun")
- UBIKAYU-AMBIG-HDB-01: label berbeda untuk GejalaBusukPangkalBatangUbiKayuLayuDaun (case: "Layu daun pada Busuk pangkal batang (Ubi kayu)", ontology: "Layu daun")
- KACANGTANAH-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitKaratDaunKacangTanahBercakTanaman (case: "Bercak pada tanaman pada Penyakit Karat Daun (Kacang tanah)", ontology: "Bercak pada tanaman")
- KACANGTANAH-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahBercakDaun (case: "Bercak daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Bercak daun")
- KACANGTANAH-AMBIG-KARAT-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahKlorosisDaun (case: "Klorosis daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Klorosis daun")
- UBIJALAR-AMBIG-BERCAKKUNING-01: label berbeda untuk GejalaPenyakitBercakKuningUbiJalarPucukMati (case: "Pucuk mati pada Penyakit bercak kuning (Ubi jalar)", ontology: "Pucuk mati")
- UBIJALAR-AMBIG-BERCAKKUNING-01: label berbeda untuk GejalaPenyakitKudisUbiJalarBercakDaun (case: "Bercak daun pada Penyakit kudis (Ubi jalar)", ontology: "Bercak daun")
- UBIJALAR-AMBIG-BERCAKKUNING-01: label berbeda untuk GejalaLayuFusariumUbiJalarKlorosisDaun (case: "Klorosis daun pada layu fusarium (Ubi jalar)", ontology: "Klorosis daun")
- PADI-PURE-HDB-01: label berbeda untuk GejalaPenyakitHawarPelepahDaunPadiBercakDaun (case: "Bercak daun pada Penyakit Hawar Pelepah Daun (Padi)", ontology: "Bercak daun")
- PADI-PURE-HDB-01: label berbeda untuk GejalaPenyakitKerdilRumputDanKerdilHampaPadiKlorosisDaun (case: "Klorosis daun pada Penyakit Kerdil Rumput dan Kerdil Hampa (Padi)", ontology: "Klorosis daun")
- KACANGTANAH-PURE-KARAT-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahBercakDaun (case: "Bercak daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Bercak daun")
- KACANGTANAH-PURE-KARAT-01: label berbeda untuk GejalaPenyakitBercakDaunKacangTanahKlorosisDaun (case: "Klorosis daun pada Penyakit Bercak Daun (Kacang tanah)", ontology: "Klorosis daun")

## Kasus gagal

Tidak ada kasus yang gagal.

## Top-1 meleset (masih dalam top-3)

- **JAGUNG-AMBIG-BULAI-01** expected `PenyakitBulaiJagung`, rank 2
  - top-3: PenyakitLayuStewartJagung (0.544, SEDANG); PenyakitBulaiJagung (0.522, SEDANG); PenyakitKaratDaunJagung (0.184, RENDAH)
- **PADI-PURE-HDB-01** expected `PenyakitHawarDaunBakteriPadi`, rank 2
  - top-3: PenyakitKerdilRumputDanKerdilHampaPadi (0.556, SEDANG); PenyakitHawarDaunBakteriPadi (0.360, RENDAH); PenyakitHawarPelepahDaunPadi (0.293, RENDAH)
- **KACANGTANAH-PURE-KARAT-01** expected `PenyakitKaratDaunKacangTanah`, rank 2
  - top-3: PenyakitBercakDaunKacangTanah (0.548, SEDANG); PenyakitKaratDaunKacangTanah (0.421, SEDANG); PenyakitBelangMottleKacangTanah (0.181, RENDAH)

## Determinism & performa

- Determinism: stabil (PADI-BLAS-01)
- Performa: tidak dijalankan (pakai `--perf`)

## Catatan

- Kasus `gold` saat ini di-seed dari ontology dan bertanda `source: ontology-temporary`; verifikasi halaman buku sebelum mengklaim akurasi independen.
- Kasus `sanity` dibuat otomatis dari gejala penyakit itu sendiri; hanya untuk regression, bukan akurasi.
- Baseline memakai exact match + rumus lama 0,7/0,3 pada kasus yang sama.
