# Modul M1 — Diagnosis Penyakit

Modul mandiri untuk mengidentifikasi kemungkinan penyakit dari tanaman,
varietas (opsional), dan gejala. Tidak ada input fase pertumbuhan di UI.

## Route

- `/diagnosis` — wizard diagnosis
- `/diagnosis/result` — hasil diagnosis

## API

- `POST /api/modules/diagnosis`
- Alias lama: `POST /api/diagnosis`

Backend masih menerima `phaseId` untuk kompatibilitas kontrak lama, tetapi
frontend tidak mengirim dan tidak menampilkan input fase.

## Input

Semua input **selection-only**; user hanya memilih opsi yang disediakan:

- tanaman dari `GET /api/plants` — **wajib**;
- varietas dari `GET /api/varieties?plantId=` — **opsional**;
- gejala dari `GET /api/symptoms?plantId=` (konsep kanonik + definisi
  singkat) — **wajib**, minimal satu;
- jumlah kandidat 3/5/10 — **opsional** (default 5).

Status wajib/opsional ditampilkan sebagai badge di samping label setiap input.

Kotak pencarian hanya memfilter daftar; tidak membuat opsi baru.

## Output

- kandidat penyakit berperingkat + hitungan kecocokan aturan;
- judul hasil hanya **Hasil Diagnosis**;
- modul terkait hanya **Identifikasi patogen** dan **Rekomendasi
  pengendalian**; rekomendasi varietas tidak ditautkan dari M1 karena tidak
  membawa konteks penyakit;
- gejala cocok/tidak cocok dengan definisi singkat;
- bagian **gejala yang tidak dijelaskan kandidat**: gejala yang dipilih user
  tetapi tidak tercatat pada kandidat tersebut. Ini bukan error; bagian ini
  menunjukkan ketidakpastian dan alasan skor kecocokan turun. Relasi ontology
  hanya ditambah bila valid dan punya sumber. Contoh: `Belang pada tanaman`
  bukan ciri Bercak Daun; gejala itu tercatat pada Penyakit Belang/Mosaik,
  sehingga tidak ditambahkan ke Bercak Daun;
- bukti exact/kanonik;
- pengendalian dan faktor risiko. Faktor risiko memakai deskripsi dari
  `kbr:kondisi` dan kutipan `BuktiSumber` bila tersedia, bukan ambang yang
  dikarang;
- foto utama diambil dari gejala yang benar-benar cocok. Gejala yang tidak
  dijelaskan tidak menampilkan thumbnail agar tidak terlihat seperti foto
  yang rusak.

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
