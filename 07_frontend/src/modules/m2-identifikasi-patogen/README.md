# Modul M2 — Identifikasi Patogen

Modul mandiri untuk melihat patogen penyebab dari penyakit yang dipilih.

## Route

- `/identifikasi-patogen`
- Deep link: `/identifikasi-patogen?diseaseId=PenyakitBlasPadi`

## API

`GET /api/modules/identifikasi-patogen?diseaseId=...`

Parameter opsional:

- `plantId` — filter/konteks tanaman;
- `varietyId` — konteks varietas (tidak mengubah patogen).

## Input

Selection-only:

- penyakit dari `GET /api/diseases`;
- tanaman dari `GET /api/plants` (filter);
- varietas dari `GET /api/varieties?plantId=` (konteks).

Pencarian hanya memfilter daftar penyakit.

## Output

- penyakit + tanaman + deskripsi + severity;
- patogen: nama, nama ilmiah, tipe (Jamur/Bakteri/Virus/Oomycete/Fitoplasma);
- penyakit terkait per patogen;
- tanaman inang;
- gejala per bagian + kode kanonik;
- referensi.

## Data

- 64 patogen.
- 53/53 penyakit memiliki `disebabkanOleh`.
- 53/53 penyakit memiliki referensi.
- Distribusi patogen per penyakit: 1–5.

## File

- `IdentifikasiPatogenPage.tsx`
- `api.ts`
- `types.ts`
- `components/PathogenCard.tsx`
- `components/SymptomList.tsx`
- `components/HostPlantList.tsx`
- `components/ReferenceList.tsx`

## Test

- `test/m2-identifikasi-patogen.routes.test.ts` (backend).
- Smoke test M2 di `06_backend/scripts/smoke-test.ps1`.
