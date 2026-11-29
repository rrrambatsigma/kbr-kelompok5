# Modul M1 — Diagnosis Penyakit

Modul mandiri untuk identifikasi kemungkinan penyakit dari tanaman, varietas,
fase pertumbuhan, kondisi lingkungan, dan gejala.

## Route

- `/diagnosis` — wizard diagnosis
- `/diagnosis/result` — hasil diagnosis

## API

- `POST /api/modules/diagnosis`
- Alias lama: `POST /api/diagnosis`

## Input

Semua input **selection-only**; user hanya memilih opsi yang disediakan:

- tanaman dari `GET /api/plants`;
- varietas dari `GET /api/varieties?plantId=`;
- fase dari `GET /api/phases?plantId=`;
- kondisi lingkungan dari `GET /api/conditions?plantId=`;
- gejala dari `GET /api/symptoms?plantId=` (konsep kanonik);
- jumlah kandidat 3/5/10.

Kotak pencarian hanya memfilter daftar; tidak membuat opsi baru.

## Output

- kandidat penyakit + skor + confidence;
- gejala cocok/tidak cocok;
- bukti exact/kanonik/kondisi;
- pengendalian dan faktor risiko;
- kecocokan fase dan kondisi.

## File

- `DiagnosisPage.tsx`
- `DiagnosisResultPage.tsx`
- `DiagnosisContext.tsx`
- `api.ts`
- `types.ts`

## Test

- `DiagnosisContext.test.tsx`
- test backend: `test/scoring.test.ts`, `test/reasoning.test.ts`,
  `test/m1-diagnosis.routes.test.ts`
