# Modul M4 — Kerentanan Fase

Modul mandiri untuk melihat penyakit yang berpotensi menyerang pada fase
pertumbuhan tertentu.

## Route

- `/kerentanan-fase`
- Deep link: `/kerentanan-fase?plantId=Padi&phaseId=FaseAnakan`

## API

`GET /api/modules/kerentanan-fase?plantId=...`

Parameter opsional:

- `phaseId` — ID kelas fase; jika kosong, semua fase dikembalikan;
- `varietyId` — konteks varietas (tidak mengubah hasil).

## Input

Selection-only:

- tanaman dari `GET /api/plants`;
- fase dari hasil API modul (6 kelas);
- varietas dari `GET /api/varieties?plantId=` (opsional, konteks).

Tidak ada input kondisi lingkungan atau teknik budidaya.

## Output

- tanaman;
- 6 fase dengan `diseaseCount` dan daftar penyakit;
- fase terpilih;
- catatan data.

## Batasan data

- 11/53 penyakit punya `menyerangFase`.
- UbiJalar dan UbiKayu belum punya tautan penyakit–fase.
- Relasi fase bersifat level tanaman; belum ada relasi varietas × fase.
- Pencocokan memakai kelas fase, bukan individu fase.

## File

- `KerentananFasePage.tsx`
- `api.ts`
- `types.ts`
- `components/PhaseCard.tsx`
- `components/PhaseDiseaseList.tsx`

## Test

- `test/m4-kerentanan-fase.test.ts` (backend).
- `KerentananFasePage.test.tsx` (frontend).
- Smoke test M4 di `06_backend/scripts/smoke-test.ps1`.
