# Modul M1 — Diagnosis Penyakit

Modul mandiri untuk identifikasi kemungkinan penyakit dari tanaman, varietas,
fase pertumbuhan, dan gejala.

## Route

- `/diagnosis` — wizard diagnosis
- `/diagnosis/result` — hasil diagnosis

## API

- `POST /api/modules/diagnosis`
- Alias lama: `POST /api/diagnosis`

## Input

Semua input **selection-only**; user hanya memilih opsi yang disediakan:

- tanaman dari `GET /api/plants` — **wajib**;
- varietas dari `GET /api/varieties?plantId=` — **opsional**;
- fase dari `GET /api/phases?plantId=` — **opsional**;
- gejala dari `GET /api/symptoms?plantId=` (konsep kanonik + definisi
  singkat; definisi ikut dicari) — **wajib**, minimal satu;
- jumlah kandidat 3/5/10 — **opsional** (default 5).

Status wajib/opsional ditampilkan sebagai badge di samping label setiap input.

Kotak pencarian hanya memfilter daftar; tidak membuat opsi baru.

## Output

- kandidat penyakit berperingkat + hitungan kecocokan aturan;
- gejala cocok/tidak cocok dengan definisi singkat;
- bukti exact/kanonik;
- pengendalian dan faktor risiko;
- kecocokan fase.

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
