# Modul M2 — Identifikasi Patogen

Modul mandiri untuk melihat patogen penyebab dari penyakit yang dipilih.

## Route

- `/identifikasi-patogen` — input
- `/identifikasi-patogen/result` — hasil
- Deep link: `/identifikasi-patogen/result?diseaseId=PenyakitBlasPadi`

## API

`GET /api/modules/identifikasi-patogen?diseaseId=...`

Parameter opsional:

- `plantId` — filter/konteks tanaman.

## Input

Selection-only:

- penyakit dari `GET /api/diseases` — **wajib**;
- tanaman dari `GET /api/plants` — **opsional** (filter).

Pencarian hanya memfilter daftar penyakit. Status wajib/opsional tampil sebagai
badge di samping label input.

## Output

- penyakit + tanaman + deskripsi + severity;
- patogen: nama, nama ilmiah, tipe (Jamur/Bakteri/Virus/Oomycete/Fitoplasma);
- penyakit terkait per patogen;
- tanaman inang;
- gejala per bagian + definisi singkat + kode kanonik;
- referensi.

## Data

- 64 patogen.
- 53/53 penyakit memiliki `disebabkanOleh`.
- 53/53 penyakit memiliki referensi.
- Distribusi patogen per penyakit: 1–5.

## File

- `IdentifikasiPatogenPage.tsx` (input)
- `IdentifikasiPatogenResultPage.tsx` (hasil)
- `api.ts`
- `types.ts`
- `components/PathogenCard.tsx`
- `components/SymptomList.tsx`
- `components/HostPlantList.tsx`
- `components/ReferenceList.tsx`

## Test

- `test/m2-identifikasi-patogen.routes.test.ts` (backend).
- Smoke test M2 di `06_backend/scripts/smoke-test.ps1`.
