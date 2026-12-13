# Modul M3 — Rekomendasi Varietas

Modul mandiri untuk merekomendasikan varietas tanaman pangan beserta
karakteristiknya. Lingkungan dan budidaya diisi lewat kuesioner, bukan
checkbox level tanaman.

## Route

- `/rekomendasi-varietas` — input kuesioner
- `/rekomendasi-varietas/result` — hasil
- Deep link hasil:
  `/rekomendasi-varietas/result?plantId=Padi&conditionIds=KondisiCurahHujanTinggi&practiceIds=PraktikPemupukanBerimbang`

## Alur input

1. **Tanaman** — wajib.
2. **Lingkungan** — kuesioner opsional: curah hujan, suhu, kondisi tanah,
   kelembapan udara, dan intensitas cahaya.
3. **Budidaya** — pertanyaan ya/tidak untuk praktik anjuran tanaman.
4. **Konfirmasi** — ringkasan sebelum hasil.

Pilihan lingkungan berasal dari individu ontology `Kondisi*` melalui
`GET /api/conditions/options`. Daftar praktik berasal dari
`GET /api/practices?plantId=` dan hanya memakai kelas praktik; subtree
`Pupuk` (mis. Urea, NPK, KCl) ditandai `isInput` dan tidak ditampilkan sebagai
pertanyaan.

## API

`POST /api/modules/rekomendasi-varietas`

```json
{
  "plantId": "Padi",
  "varietyId": "VarietasBondoyudo",
  "conditionIds": ["KondisiCurahHujanTinggi", "KondisiSuhuHangat"],
  "practiceIds": ["PraktikPemupukanBerimbang"]
}
```

`diseaseId` masih diterima untuk kompatibilitas, tetapi tidak lagi wajib dan
tidak dipakai UI baru. `conditionIds` menerima `id`, `iri`, atau `label`
(tidak peka urutan) agar deep link lama tetap bekerja. `practiceIds` menerima
`id`, `iri`, atau `label`.

## Output

- daftar rekomendasi varietas, diurutkan dari kelengkapan data, bukti,
  ketahanan, dan ketahanan terhadap penyakit risiko lingkungan;
- karakteristik per varietas: umur panen, potensi hasil, tinggi tanaman,
  dan ketahanan penyakit;
- `environmentAssessment[]`: jawaban lingkungan, kondisi tumbuh tanaman,
  status `sesuai` / `sesuai_sebagian` / `tidak_sesuai` / `belum_diisi` /
  `tidak_tercatat`, serta `explanation`, `riskDiseases[]`, `varietyImpact`,
  dan `rules[]`. `sesuai_sebagian` dipakai bila rentang input beririsan
  sebagian dengan rentang kebutuhan tanaman;
- `environmentRisk[]`: penyakit yang berisiko muncul pada kondisi lingkungan
  terpilih, beserta kondisi yang memengaruhinya;
- `coverage`: jumlah penyakit risiko, jumlah yang sudah punya data varietas,
  dan daftar penyakit yang belum punya data;
- `recommendationReasons[]` per varietas: alasan ketahanan terhadap penyakit
  risiko; penyakit risiko yang belum punya data diringkas menjadi satu alasan
  “Data ketahanan belum lengkap”, sehingga tidak ada baris “belum tercatat”
  berulang;
- `context.conditions[]` memuat `range` angka kebutuhan tanaman;
- `context.practices[]` memuat `frequency` intensitas praktik;
- `context.recommendedPractices[]`: praktik anjuran tanaman sebagai konteks;
- bukti sumber dan catatan gap data.

Penjelasan per bagian lingkungan disusun backend dari data ontology. Label
`RuleRisikoLingkungan` dan `RuleRekomendasiVarietasTahan` ditampilkan sebagai
dasar aturan; SWRL menghasilkan relasi, bukan teks naratif. Tidak ada ambang
atau klaim baru yang dikarang. Kartu varietas juga menyediakan bagian
**Detail & sumber** berisi catatan varietas dan kutipan bukti.

## Pengaruh ke peringkat

- Lingkungan memengaruhi peringkat melalui `ptp:diserangPenyakit` →
  `ptp:dipengaruhiOleh` → `ptp:menggambarkanKondisi`. Varietas yang tahan
  terhadap penyakit risiko mendapat nilai lebih tinggi.
- Praktik budidaya belum punya relasi langsung ke varietas di ontology,
  sehingga ditampilkan sebagai konteks/gap dan tidak mengubah peringkat.

## Batasan data

- 79 varietas, 76 punya `tahanTerhadap`, 4 punya `rentanTerhadap`.
- Karakteristik agronomis baru sedikit yang tercatat eksplisit di sumber.
  Contoh: Vima 2 tercatat “hasil tinggi, umur genjah, masak serempak”.
- Belum ada relasi varietas → kondisi lingkungan atau varietas → praktik
  budidaya. Kesesuaian lingkungan masih level tanaman.
- Data HDB Padi baru tersedia untuk Tukad Unda dan Tukad Balian (agak tahan
  strain VIII). Data HPP tersedia untuk Bondoyudo, Kalimas, Tukad Balian, dan
  Tukad Unda dengan catatan “keparahan ringan”, bukan uji ketahanan formal.
- Kelembapan udara Padi baru didukung pernyataan kualitatif “hot and humid”;
  belum ada angka RH di sumber.
- Relasi varietas dari `external_varieties.csv` adalah otoritas. Baris dengan
  `relation=hapus` menghapus relasi hasil ekstraksi teks yang salah, misalnya
  Pioneer 21 yang sumbernya menyebut **agak rentan** terhadap bulai.
- Cakupan data per tanaman dilaporkan di
  `03_knowledge_tables/reports/VARIETY_COVERAGE.md`; setiap gap diberi status
  “sumber belum ditemukan”.
- Audit kutipan relasi varietas ada di
  `03_knowledge_tables/reports/VARIETY_RELATION_AUDIT.md`.
- Nilai yang tidak ada di sumber ditampilkan “Belum tercatat”; tidak dikarang.

## File

- `RekomendasiVarietasPage.tsx` (input)
- `RekomendasiVarietasResultPage.tsx` (hasil)
- `components/VarietyProfileCard.tsx`
- `api.ts`
- `types.ts`

## Test

- `test/m3-rekomendasi-varietas.test.ts` (backend).
- `RekomendasiVarietasPage.test.tsx` (frontend).
- Smoke test M3 di `06_backend/scripts/smoke-test.ps1`.


## Status

Task 3 berstatus **Siap**. Status M1–M5 di registry juga `ready`.

## Sumber angka

- Kebutuhan lingkungan tanaman: `03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv`
  yang dibangun menjadi individu `memilikiKebutuhanLingkungan` di ontology.
- Padi: curah hujan dan kelembapan dari `SRC_EXT_040` (TNAU Rice Crop
  Production Guide); suhu dan cahaya dari `SRC_EXT_057` (IRRI Weather and
  Rice).
- Ambang klasifikasi SWRL: `04_ontology/swrl_rules.ttl` dan
  `04_ontology/kb/catalog.ttl`.
- Enam kategori M3 yang belum punya observasi numerik dipetakan ke kelas SWRL
  melalui `SWRL_M3_CONDITION_CLASSES` di `knowledge.service.ts`: suhu rendah,
  curah hujan rendah/sedang, dan pH tanah masam/netral/basa.
- Laporan penggunaan seluruh aturan SWRL ada di
  `03_knowledge_tables/reports/SWRL_USAGE.md`.
- Frekuensi praktik: `03_knowledge_tables/curated/M3/practice_frequency.csv`
  dengan sumber `KURASI_PAKAR`; label UI menyebutnya estimasi kurasi pakar.

## Audit hardcode M3

| Hardcode | Lokasi | Bisa ke SWRL? | Rekomendasi |
|---|---|---|---|
| Daftar kelompok kuesioner lingkungan | `knowledge.service.ts` `ENVIRONMENT_OPTION_GROUPS` | Tidak; ini grouping UI | Pindahkan ke anotasi ontology `kelompokKuesioner` bila ingin data-driven |
| Label status `Sesuai/Sesuai sebagian/Kurang sesuai` | frontend `assessmentLabel` | Tidak; ini teks UI | Tetap di frontend/i18n |
| Label alasan varietas | `explanations.ts` | Tidak; ini teks UI | Tetap di backend/frontend config |
| Prioritas tahan > rentan | `ranking.ts` | Bisa, tetapi tidak perlu | SWRL sudah punya `RuleRekomendasiVarietasTahan`; ranking tetap deterministik |
| Pemetaan penyakit risiko lingkungan | query `dipengaruhiOleh` | Sudah ontology; SWRL `RuleRisikoLingkungan` tersedia | Tidak ada hardcode baru |
| Angka kebutuhan lingkungan | sebelumnya tidak ada | Tidak; ini data | Sudah dipindah ke ontology/CSV sumber |
| Frekuensi praktik | sebelumnya tidak ada | Tidak; ini data | Sudah dipindah ke tabel kurasi |
