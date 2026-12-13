# Modul M4 — Kerentanan Fase

Modul mandiri untuk melihat penyakit yang berpotensi menyerang pada fase
pertumbuhan tertentu.

## Route

- `/kerentanan-fase` — input
- `/kerentanan-fase/result` — hasil
- Deep link: `/kerentanan-fase/result?plantId=Padi&phaseId=FaseAnakan`
- Deep link dari M5: `/kerentanan-fase/result?plantId=Padi&diseaseId=PenyakitBlasPadi`

## API

`GET /api/modules/kerentanan-fase?plantId=...`

Parameter opsional:

- `phaseId` — ID kelas fase; jika kosong, semua fase dikembalikan;
- `varietyId` — konteks varietas (tidak mengubah hasil).

## Input

Selection-only:

- tanaman dari `GET /api/plants` — **wajib**;
- fase dari hasil API modul untuk tanaman terpilih — **wajib**.

Status wajib tampil sebagai badge di samping label input.

Tidak ada input kondisi lingkungan atau teknik budidaya.

## Output

- tanaman;
- fase yang berlaku dan punya data penyakit, lengkap dengan rentang umur
  (`HST`/`MST`/bulan), deskripsi, dan jumlah penyakit;
- fase terpilih beserta daftar penyakit;
- `diseaseId` opsional: M4 otomatis memilih fase yang memuat penyakit dari M5,
  menyorot penyakit tersebut, dan scroll ke bagiannya;
- kartu fase di halaman hasil bisa diklik untuk mengganti fase;
- detail penyakit: patogen, tipe patogen, tingkat keparahan, deskripsi, dan
  gejala utama beserta definisi;
- coverage data dan catatan status verifikasi.

## Batasan data

- Hanya fase yang punya data penyakit yang ditampilkan.
- Relasi fase bersifat level tanaman; belum ada relasi varietas × fase.
- Pencocokan memakai kelas fase, bukan individu fase.
- Sebagian tautan penyakit–fase masih berstatus kurasi pakar dan ditandai
  sebagai perlu verifikasi; tautan yang tidak didukung sumber tidak ditampilkan.

## File

- `KerentananFasePage.tsx` (input)
- `KerentananFaseResultPage.tsx` (hasil)
- `api.ts`
- `types.ts`
- `components/PhaseCard.tsx`
- `components/PhaseDiseaseList.tsx`

## Test

- `test/m4-kerentanan-fase.test.ts` (backend).
- `KerentananFasePage.test.tsx` (frontend).
- Smoke test M4 di `06_backend/scripts/smoke-test.ps1`.
