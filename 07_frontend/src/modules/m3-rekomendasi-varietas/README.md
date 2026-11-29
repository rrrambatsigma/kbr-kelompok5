# Modul M3 — Rekomendasi Varietas

Modul mandiri untuk melihat varietas yang tahan, rentan, atau belum tercatat
terhadap penyakit pada tanaman terpilih.

## Route

- `/rekomendasi-varietas`
- Deep link: `/rekomendasi-varietas?plantId=Padi&diseaseId=PenyakitTungroPadi`

## API

`POST /api/modules/rekomendasi-varietas`

```json
{
  "plantId": "Padi",
  "diseaseId": "PenyakitTungroPadi",
  "varietyId": "VarietasBondoyudo"
}
```

## Input

Selection-only:

- tanaman dari `GET /api/plants`;
- penyakit dari `GET /api/diseases?plantId=`;
- varietas dari `GET /api/varieties?plantId=` (opsional, konteks).

Tidak ada input kondisi lingkungan atau teknik budidaya pada MVP karena
ontology belum memiliki relasinya.

## Output

- tanaman + penyakit;
- kondisi tumbuh tanaman (konteks read-only);
- varietas dikelompokkan: tahan, tidak tercatat, rentan;
- penyakit yang ditahan/dirintangi;
- komentar dan bukti sumber;
- ringkasan jumlah dan catatan gap.

## Batasan data

- 79 varietas, 76 punya `tahanTerhadap`, 4 punya `rentanTerhadap`.
- Hanya 12/53 penyakit punya ≥1 varietas tahan tercatat.
- 41/53 penyakit tidak punya varietas tahan tercatat.
- 65/79 varietas punya bukti sumber.
- Tidak ada karakteristik varietas terstruktur, relasi kondisi lingkungan,
  atau teknik budidaya.

## File

- `RekomendasiVarietasPage.tsx`
- `api.ts`
- `types.ts`
- `components/VarietyCard.tsx`
- `components/VarietySummary.tsx`

## Test

- `test/m3-rekomendasi-varietas.test.ts` (backend).
- `RekomendasiVarietasPage.test.tsx` (frontend).
- Smoke test M3 di `06_backend/scripts/smoke-test.ps1`.
