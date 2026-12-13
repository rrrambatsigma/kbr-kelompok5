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
- referensi;
- modul terkait hanya **Pengendalian**; **Rekomendasi varietas** tidak
  ditautkan dari M2 karena tidak membawa konteks patogen dan bukan relasi
  langsung patogen;
- dialog detail patogen saat seluruh kartu diklik: deskripsi, nama umum,
  taksonomi, inang hasil SWRL, dan kutipan sumber per klaim.

## Data

- 64 patogen.
- 53/53 penyakit memiliki `disebabkanOleh`.
- 53/53 penyakit memiliki referensi.
- Distribusi patogen per penyakit: 1–5.
- Profil naratif terverifikasi: **64/64 patogen**; setiap profil punya
  taksonomi dan bukti sumber. Rincian ada di
  `03_knowledge_tables/reports/PATHOGEN_PROFILE_COVERAGE.md`.

## File

- `IdentifikasiPatogenPage.tsx` (input)
- `IdentifikasiPatogenResultPage.tsx` (hasil)
- `api.ts`
- `types.ts`
- `../shared/PathogenCard.tsx`
- `../shared/PathogenDetailDialog.tsx`
- `../../types/pathogen.ts`
- `../shared/SymptomList.tsx`
- `../shared/ReferenceList.tsx`

## Test

- `test/m2-identifikasi-patogen.routes.test.ts` (backend).
- Smoke test M2 di `06_backend/scripts/smoke-test.ps1`.
