# Skor Kecocokan Aturan Diagnosis

Dokumen ini menjelaskan dari mana angka peringkat diagnosis berasal. Semua
parameter berada di `06_backend/node-api/src/lib/reasoning/config.ts` dan dapat
diuji ulang.

Sistem memakai skor kecocokan aturan berbasis bukti gejala yang transparan
dan deterministik.

## 1. Alur perhitungan

```text
gejala terpilih
  → bobot bukti (w)        = bobot dasar × specificitas × bobot bagian
  → kekuatan bukti         = rata-rata(w)
  → skor kandidat          = kekuatan bukti × faktor kelengkapan × faktor cakupan × faktor fase
```

### 1.1 Specificitas gejala

Specificitas menurunkan bobot gejala yang dipakai banyak penyakit.

```text
spec(df, N) = 0.5 + 0.5 × log((N + 1) / (df + 1)) / log(N + 1)
```

- `df` = jumlah penyakit (pada tanaman yang sama) yang memiliki konsep gejala itu.
- `N` = jumlah penyakit bergejala pada tanaman itu.
- `df = 1` → `spec = 1.0` (gejala khas).
- `df = N` → `spec = 0.5` (gejala umum).
- Rumus ini varian IDF: semakin langka sebuah gejala, semakin tinggi daya
  bedanya. Batas bawah 0.5 mencegah gejala umum bernilai nol.

### 1.2 Bobot bukti

```text
w = min(0.9, bobot_dasar × spec × bobot_bagian)
```

| Komponen | Nilai | Sumber |
|---|---:|---|
| `bobot_dasar` exact match | 1.0 | observasi sama persis |
| `bobot_dasar` pilihan konsep kanonik | 1.0 | user memilih konsep langsung |
| `bobot_dasar` kanonik dari observasi penyakit lain | 0.6 | pencocokan lebih lemah |
| `maxEvidenceWeight` | 0.9 | mencegah satu bukti mendominasi |
| `bobot_bagian` | 1.0 | **provisional**, menunggu expert |

### 1.3 Kekuatan bukti

```text
evidenceStrength = 0.5 × max(w) + 0.5 × rata-rata(w)
```

- Bukan probabilitas; setiap bukti diberi bobot aturan yang sama-pentingnya
  dengan specificitas gejalanya.
- Setiap bukti dihitung sekali.
- Komponen `max(w)` menjaga kandidat yang punya satu aturan sangat khas tetap
  kompetitif; komponen rata-rata mencegah banyak bukti lemah menaikkan skor
  berlebihan.
- Contoh: tiga bukti `0.9` → `0.9`; bukti `0.3` dan `0.9` → `0.75`. Pembeda
  antar-kandidat tetap datang dari completeness, coverage, dan faktor fase.

### 1.4 Skor akhir

```text
completeness = jumlah gejala cocok / jumlah gejala dipilih
coverage     = jumlah gejala cocok / max(jumlah gejala penyakit, 4)
faktor_fase  = 1.05 jika fase cocok, selain itu 1.0
skor         = evidenceStrength
             × (0.7 + 0.3 × completeness)
             × (0.5 + 0.5 × coverage)
             × faktor_fase
```

- `completeness` menghukum kandidat yang hanya menjelaskan sebagian gejala user.
- `coverage` menghukum kandidat yang penuh gejala tetapi hanya sebagian kecil
  gejalanya yang cocok. Penyebut minimum 4 mencegah penyakit dengan 1–2 gejala
  mendapat coverage 1.0 karena datanya miskin.
- `faktor_fase` hanya ranking lembut; tidak pernah menghukum kandidat tanpa
  data fase.
- Skor hanya untuk mengurutkan kandidat. UI menampilkan hitungan gejala, bukan
  persentase atau label keyakinan.

## 2. Bobot per bagian tanaman

Bobot bagian **belum diisi expert**; saat ini semua 1.0 (netral) agar ranking
tidak berubah sebelum validasi. Nilai usulan untuk diisi setelah diskusi dengan
mahasiswa proteksi tanaman:

| Bagian | Bobot usulan | Alasan |
|---|---:|---|
| Daun | 1.00 | gejala paling banyak dan paling mudah diamati |
| Malai | 0.95 | gejala reproduktif, kuat untuk padi |
| Batang | 0.90 | perlu pengamatan fisik |
| Akar | 0.90 | sering baru terlihat saat tanaman mati |
| Umbi | 0.90 | spesifik untuk ubi-umbian |
| Buah | 0.85 | bergantung fase |
| Biji | 0.80 | perlu pengamatan pascapanen |
| Polong | 0.80 | spesifik legum |
| Pucuk | 0.85 | gejala awal |
| Bunga | 0.75 | jarang tercatat |

Cara mengisi: ubah `PART_WEIGHTS` di `config.ts`, jalankan
`node run.mjs --perf`, lalu bandingkan top-1/top-3/MRR. Jangan mengubah bobot
tanpa mencatat hasilnya di dokumen ini.

## 3. Kalibrasi

Parameter (0.7/0.5) dan faktor fase dipilih dari evaluasi kasus di
`05_reasoning_tests/`, bukan angka bulat sembarang:

| Metrik | Baseline | Model sekarang |
|---|---:|---:|
| Top-1 fokus | 0.636 | lihat `results.md` |
| Top-3 fokus | 0.909 | lihat `results.md` |
| MRR fokus | 0.742 | lihat `results.md` |
| Negative | — | 5/5 |

Setelah bobot bagian diisi expert, kalibrasi ulang dan simpan hasil baru di
`05_reasoning_tests/results.md`.

## 4. Batas yang harus disebut di laporan

- Skor adalah **ranking berbasis aturan**, bukan probabilitas statistik.
- Bobot dasar dan bobot bagian adalah **penilaian pakar**, bukan hasil regresi.
- Specificitas dihitung dari distribusi gejala di KB, bukan dari prevalensi
  lapangan.
- Validasi expert minimal 20 kasus diperlukan sebelum mengklaim akurasi.

## 5. Lokasi kode

| Komponen | File |
|---|---|
| Parameter | `06_backend/node-api/src/lib/reasoning/config.ts` |
| Specificitas & bobot bukti | `06_backend/node-api/src/lib/reasoning/specificity.ts` |
| Kekuatan bukti & skor | `06_backend/node-api/src/lib/reasoning/rule-score.ts` |
| Pencocokan gejala | `06_backend/node-api/src/lib/reasoning/engine.ts` |
| Evaluasi | `05_reasoning_tests/run.mjs` |
