# Frontend Integration Test — TaniCare

Tanggal: 12 Desember 2026.

Lingkungan:

- Frontend Docker/Nginx `http://localhost:8088`
- Node API `http://localhost:3000`
- Java reasoning API `http://127.0.0.1:8082`
- Fuseki `http://127.0.0.1:3030`
- Browser Chromium melalui browser panel

## Hasil build dan unit test

| Pemeriksaan | Hasil |
|---|---|
| Frontend `npm run build` | PASS |
| Frontend `npm test` | PASS - 29 test di 13 file |
| Backend `npm run typecheck` | PASS |
| Backend `npm test` | PASS - 72 test |
| `06_backend/scripts/smoke-test.ps1` | PASS |
| Console error kritis | Tidak ada |

## Pengujian endpoint dari frontend

| Fitur | Endpoint | Hasil |
|---|---|---|
| Daftar tanaman | `GET /api/plants` | 7 tanaman tampil |
| Preview penyakit | `GET /api/diseases` | 53 penyakit; Padi/Jagung tampil |
| Gejala Padi | `GET /api/symptoms?plantId=Padi` | 13 konsep gejala kanonik tampil, dikelompokkan per bagian |
| Fase Padi | `GET /api/phases?plantId=Padi` | 5 opsi fase tampil; dipakai modul M4 |
| Pilihan lingkungan M3 | `GET /api/conditions/options` | 5 dimensi, 15 pilihan individu ontology |
| Praktik Padi | `GET /api/practices?plantId=Padi` | 17 kelas; 7 ditandai `isInput`, 10 praktik ditampilkan |
| Diagnosis M1 | `POST /api/modules/diagnosis` | 200 tanpa `phaseId`; Blas top-1 untuk Bercak daun |
| Rekomendasi M3 | `POST /api/modules/rekomendasi-varietas` | 200; 5 dimensi penilaian lingkungan, 1 penyakit risiko, 10 praktik anjuran |
| Deep link label lama | `POST /api/modules/rekomendasi-varietas` | 200; label “Curah hujan tinggi” dinormalisasi ke `KondisiCurahHujanTinggi` |
| Deep link IRI | `POST /api/modules/rekomendasi-varietas` | 200; IRI dinormalisasi ke ID kanonis |
| Kondisi tidak dikenal | `POST /api/modules/rekomendasi-varietas` | 400 `INVALID_REQUEST` dengan field `conditionIds` |
| Detail penyakit | `GET /api/diseases/PenyakitBulaiJagung` | Detail patogen/gejala/pengendalian tampil |
| Empty result | direct `/diagnosis/result` | Empty state tampil |
| 404 | `/halaman-tidak-ada` | Halaman NotFound tampil |

## Pengujian end-to-end diagnosis M1

Langkah yang dilakukan:

1. Buka `/diagnosis`.
2. Pilih Padi.
3. Lewati langkah Varietas (opsional).
4. Pilih gejala Bercak daun dan Hawar daun.
5. Lanjutkan → Konfirmasi.
6. Klik “Proses Diagnosis”.

Hasil:

```text
URL: /diagnosis/result
Wizard: Tanaman → Varietas → Gejala → Konfirmasi
Input fase: tidak ada
Top candidate: Penyakit Hawar Daun Bakteri
Kecocokan: 2/2 gejala terpilih dijelaskan
Kandidat lain: 3
```

Payload yang dikirim berasal dari form dan response berasal dari backend. Tidak
ada hasil statis. Halaman konfirmasi dan hasil tidak menampilkan fase
pertumbuhan. Backend masih menerima `phaseId` untuk kompatibilitas kontrak
lama, tetapi UI tidak mengirimnya.

Pada skenario Padi dengan gejala Pertumbuhan terhambat + Busuk batang, kandidat
teratas adalah Penyakit Hawar Pelepah Daun. Pertumbuhan terhambat tampil di
bagian “Gejala yang tidak dijelaskan kandidat ini” tanpa thumbnail, dengan
penjelasan bahwa gejala tersebut bisa merupakan gejala umum, gejala penyakit
lain, atau data ontology yang belum lengkap. Foto utama memakai gejala yang
benar-benar cocok (“Foto gejala: Busuk batang”). Faktor risiko menampilkan
kategori, deskripsi dari `ptp:kondisi`, kutipan bukti, dan sumber
`SRC_EXT_005`.

## Pengujian end-to-end rekomendasi M3

Langkah yang dilakukan:

1. Buka `/rekomendasi-varietas`.
2. Pilih Padi.
3. Isi kuesioner lingkungan:
   - Curah hujan tinggi
   - Suhu hangat
   - Tanah netral
4. Lanjutkan ke Budidaya, tandai “Pemupukan Berimbang”.
5. Lanjutkan ke Konfirmasi, lalu klik “Lihat hasil”.

Hasil:

```text
URL: /rekomendasi-varietas/result
Wizard: Tanaman → Lingkungan → Budidaya → Konfirmasi
Pilihan lingkungan: 3 kondisi
Pilihan praktik: 1 praktik
Varietas: 4
Kesesuaian lingkungan: curah hujan, suhu, dan tanah sesuai
Penyakit risiko: Penyakit Hawar Daun Bakteri
```

Pertanyaan lingkungan berasal dari `/api/conditions/options`. Pertanyaan
praktik berasal dari `/api/practices?plantId=Padi`; kelas dengan
`isInput: true` (Pupuk, Urea, NPK, KCl, SP-36, Kompos, Pupuk Organik Cair)
tidak ditampilkan sebagai pertanyaan. Praktik yang dipilih dan praktik anjuran
ditampilkan sebagai konteks, belum mengubah peringkat varietas.

Setiap kartu lingkungan menampilkan blok **Penjelasan** yang menyebut kondisi
terpilih, kesesuaian dengan tanaman, penyakit risiko yang tertaut, dan dampak
ke varietas. Label **Dasar: Risiko lingkungan** dan **Dasar: Risiko lingkungan
· Rekomendasi varietas tahan** menunjukkan provenance aturan SWRL. Kartu
varietas menampilkan **Mengapa direkomendasikan** serta **Detail & sumber**
berisi catatan dan kutipan bukti. Penjelasan disusun backend dari ontology;
tidak ada ambang atau narasi baru yang dikarang.

## Pengujian faktor risiko

- Diagnosis Blas: card “Faktor risiko & pemicu” menampilkan **Musim hujan**.
- Diagnosis HDB: card menampilkan beberapa faktor (suhu, kelembapan, hujan
  lebat) sesuai relasi `dipengaruhiOleh`.
- Faktor risiko tidak mengubah skor atau ranking diagnosis; nilainya hanya
  informasi.
- Jika kandidat tidak punya faktor, UI menampilkan empty state.

## Pengujian Knowledge Base

1. Buka `/knowledge-base`.
2. Statistik: 53 entri penyakit, 7 komoditas.
3. Cari “Blas” → 1 hasil: Penyakit Blas.
4. Buka detail `PenyakitBulaiJagung` → patogen, gejala, pengendalian, fase,
   faktor risiko tampil.
5. Pagination: 9 kartu per halaman, 6 halaman untuk 53 entri.

## Error handling yang diuji

- Direct result tanpa state → empty state, bukan data contoh.
- Search tanpa hasil → empty state + reset filter.
- **Backend Node dimatikan**, lalu Knowledge Base dibuka:
  - halaman menampilkan “Tidak dapat terhubung ke server TaniCare”;
  - statistik menampilkan `—`, bukan angka palsu;
  - tombol “Coba lagi” tersedia.
- Node dinyalakan lagi, “Coba lagi” ditekan → 53 entri dan 7 komoditas
  kembali tampil.
- API client memiliki pemetaan error untuk backend mati, timeout,
  `FUSEKI_UNAVAILABLE`, `REASONING_UNAVAILABLE`, `INVALID_REQUEST`,
  `NOT_FOUND`, dan `INVALID_RESPONSE`.

## Responsive

- Desktop 1440×900: navbar horizontal, hero dua kolom, grid tanaman 4 kolom.
- Lebar ~510px: sidebar menjadi nav horizontal, form satu kolom, kartu
  bertumpuk.
- Tidak ditemukan horizontal overflow pada halaman yang diuji.
- Tombol utama dan input memiliki tinggi minimum 48px.

## Gap yang belum didukung

- Bagian tanaman sebagai input diagnosis; bagian hanya tersedia per
  penyakit/gejala.
- Kondisi lingkungan sebagai input M1; kondisi lingkungan khusus M3.
- Filter tipe patogen pada katalog.
- Foto penyakit.
- Relasi praktik → varietas di ontology; praktik M3 masih konteks, belum
  memengaruhi peringkat.
- Statistik “entri tervalidasi”/“gejala klinis” yang berbeda dari count API.

Gap ini tidak diisi dengan data palsu.

## Cara mengulang

```powershell
# Seluruh stack Docker (frontend 8088, Node 3000, Fuseki 3030, reasoning 8082)
cd .\06_backend
docker compose up -d

# Atau mode pengembangan
cd .\06_backend\reasoning-api
.\mvnw.cmd spring-boot:run

cd ..\node-api
npm run dev

cd ..\..\07_frontend
npm install
npm run dev
```

Buka `http://localhost:8088` untuk stack Docker atau `http://localhost:5173`
untuk Vite, lalu ulangi skenario di atas.
