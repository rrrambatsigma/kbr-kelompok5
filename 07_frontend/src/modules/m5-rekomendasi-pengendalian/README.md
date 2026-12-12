# Modul M5 — Rekomendasi Pengendalian

Modul mandiri untuk melihat metode pengendalian penyakit per tipe, beserta
deskripsi dan bukti sumber.

## Route

- `/rekomendasi-pengendalian` — input
- `/rekomendasi-pengendalian/result` — hasil
- Deep link: `/rekomendasi-pengendalian/result?diseaseId=PenyakitBlasPadi`

## API

`GET /api/modules/rekomendasi-pengendalian?diseaseId=...`

Parameter opsional:

- `plantId` — filter/konteks; divalidasi jika diisi.

## Input

Selection-only:

- tanaman dari `GET /api/plants` — **opsional** (filter);
- penyakit dari `GET /api/diseases?plantId=` — **wajib**.

Status wajib/opsional tampil sebagai badge di samping label input.

## Output

- penyakit + tanaman;
- kontrol spesifik + tipe + deskripsi + bukti;
- pengendalian umum tanaman;
- ringkasan dan catatan gap;
- ?Modul terkait? hanya menampilkan **Lihat patogen** dan
  **Kerentanan fase & penyakit**. Link M4 membawa `plantId` + `diseaseId`
  agar fase dan penyakit yang relevan langsung dipilih.

## Navigasi lintas modul

- M5 ? M4: `/kerentanan-fase/result?plantId=...&diseaseId=...`
- M5 ? M2: `/identifikasi-patogen/result?diseaseId=...`
- Tombol ?Rekomendasi varietas? dan ?Diagnosis dengan gejala? dihapus dari
  kartu Modul terkait karena tidak relevan dengan konteks pengendalian.

## Fallback

- Jika penyakit tidak punya kontrol spesifik, tampilkan pengendalian umum
  tanaman (contoh: `SuperelongasiUbiKayu` → 11 pengendalian umum UbiKayu).
- Jika kontrol spesifik ada dan pengendalian umum tersedia, pengendalian umum
  ditampilkan sebagai pendukung/collapsed.

## Data

- 50 aksi pengendalian; 37 punya deskripsi; 42 punya bukti.
- 52/53 penyakit punya pengendalian spesifik.
- 13 aksi tanpa deskripsi.
- 2 kontrol eksternal GWSP diberi label humanized.

## File

- `RekomendasiPengendalianPage.tsx` (input)
- `RekomendasiPengendalianResultPage.tsx` (hasil)
- `api.ts`
- `types.ts`
- `components/ControlCard.tsx`
- `components/ControlGroup.tsx`
- `components/ControlSummary.tsx`

## Test

- `test/m5-rekomendasi-pengendalian.test.ts` (backend).
- `RekomendasiPengendalianPage.test.tsx` (frontend).
- Smoke test M5 di `06_backend/scripts/smoke-test.ps1`.
