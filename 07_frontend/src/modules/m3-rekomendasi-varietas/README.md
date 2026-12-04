# Modul M3 — Rekomendasi Varietas

Modul mandiri untuk merekomendasikan varietas tanaman pangan beserta
karakteristiknya, dengan konteks kondisi lingkungan dan teknik budidaya.

## Route

- `/rekomendasi-varietas` — input
- `/rekomendasi-varietas/result` — hasil
- Deep link: `/rekomendasi-varietas/result?plantId=Padi&varietyId=VarietasBondoyudo`

## API

`POST /api/modules/rekomendasi-varietas`

```json
{
  "plantId": "Padi",
  "varietyId": "VarietasBondoyudo",
  "conditionIds": ["Curah hujan tinggi"],
  "practiceIds": ["PemupukanBerimbang"]
}
```

`diseaseId` masih diterima untuk kompatibilitas, tetapi tidak lagi wajib dan
tidak dipakai UI baru.

## Input

- tanaman dari `GET /api/plants` — **wajib**;
- varietas dari `GET /api/varieties?plantId=` — **opsional** (pembanding);
- kondisi lingkungan dari `GET /api/conditions?plantId=` — **opsional**
  (hanya grup `kind: growth`);
- teknik budidaya dari `GET /api/practices` — **opsional**.

Status wajib/opsional tampil sebagai badge di samping label input.

## Output

- daftar rekomendasi varietas, diurutkan dari kelengkapan data, bukti, dan
  varietas pembanding;
- karakteristik per varietas:
  - umur panen,
  - potensi hasil,
  - tinggi tanaman,
  - ketahanan penyakit,
  - kesesuaian lingkungan,
  - teknik budidaya;
- status `recorded` / `not_recorded` untuk setiap karakteristik;
- bukti sumber;
- catatan gap data.

## Batasan data

- 79 varietas, 76 punya `tahanTerhadap`, 4 punya `rentanTerhadap`.
- Karakteristik agronomis baru sedikit yang tercatat eksplisit di sumber.
  Contoh: Vima 2 tercatat “hasil tinggi, umur genjah, masak serempak”.
- Belum ada relasi varietas × kondisi lingkungan atau varietas × teknik
  budidaya. Kesesuaian lingkungan/budidaya masih level tanaman.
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
