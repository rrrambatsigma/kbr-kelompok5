# Handoff Belajar — TaniCare KBR Kelompok 5

> **Untuk siapa:** anggota tim yang baru bergabung, penguji, atau kamu sendiri saat
> menyusun Bab 3–4 dan saat sidang.
> **Tujuan:** memahami apa yang dibangun, kenapa keputusannya begitu, dan di mana
> harus melihat buktinya — bukan sekadar daftar commit.
> **Status terverifikasi:** 13 Desember 2026, branch `main` (`c4fb2ee`), tag
> `v1.1.0`, ontology 44.521 triple, checksum
> `00d133a0a321546b36edfa74e66a77e8c847f3f790902a06934ce1f81cca6332`.

---

## 1. Ringkasan satu menit

Sistem pakar diagnosis penyakit **7 tanaman pangan** yang tidak memakai aturan
hard-code, melainkan **ontology OWL + SWRL + query semantik**. Pengguna memilih
tanaman dan gejala; sistem mencocokkan gejala ke konsep kanonik, memberi skor
kandidat penyakit, lalu menampilkan diagnosis beserta bukti, patogen, varietas,
fase rentan, dan pengendalian.

Tiga prinsip yang dipegang sejak awal:

1. **Tidak ada data karangan.** Setiap klaim punya `source_id`, `locator`,
   `quote`. Kalau tidak ada, ditulis `sumber belum ditemukan`.
2. **SWRL adalah lapisan build-time (Opsi B).** Modul aplikasi memakai query
   semantik mentah, bukan memanggil aturan SWRL satu per satu saat request.
3. **Satu sumber kebenaran.** `03_knowledge_tables/curated/**` → ontology →
   Fuseki/Java/Node. Tidak ada data penyakit yang di-hard-code di frontend.

---

## 2. Arsitektur

```text
Browser (React 19 + Vite)
   |  HTTPS
   v
kbr-node-api (Express 5, TypeScript, port 3000)   <-- satu-satunya service publik
   |                    \
   v                     v
kbr-fuseki           kbr-java-api
(Jena Fuseki 6.2.0,  (Spring Boot 4.1.2 + Openllet,
 TDB2, SPARQL)       port 8082, internal)
```

| Komponen | Teknologi | Peran |
|---|---|---|
| `07_frontend` | React 19, Vite 6, Vitest | UI M1–M5 |
| `06_backend/node-api` | Node 22, Express 5, TypeScript | orkestrasi modul, skoring, health |
| `06_backend/reasoning-api` | Java 21, Spring Boot 4.1.2, Openllet | reasoning runtime + kategori penyakit |
| Fuseki | Jena Fuseki 6.2.0, TDB2 | dataset SPARQL `plant-kb` |
| `04_ontology` | Python, rdflib, owlready2/Pellet | membangun ontology + materialisasi inferensi |
| `03_knowledge_tables` | CSV terkurasi + skrip audit | sumber data dan laporan kualitas |

---

## 3. Alur data dari PDF sampai layar

1. **Sumber** (`00_sumber_data/`, `01_knowledge_sources/`) diekstrak ke
   `02_extraction/` (teks + chunk).
2. **Kurasi** ke `03_knowledge_tables/curated/` per dokumen (DOC002/003/004/005)
   serta `EXTERNAL_ENV/` dan `PATHOGEN/`.
3. **Build ontology**:
   - `04_ontology/build_ontology.py` — ABox dari CSV.
   - `04_ontology/build_ontology_md.py` — enrichment: profil patogen, varietas,
     kondisi tumbuh, deskripsi.
   - `04_ontology/materialize_inferred.py` — jalankan Pellet, simpan hasil.
4. **Artefak final**: `04_ontology/ontology_md_inferred.ttl` = **44.521 triple**
   (asserted + inferred).
5. **Muat** ke Fuseki (TDB2) dan Java (file yang sama, untuk reasoning).
6. **Node** memanggil SPARQL (Fuseki) + reasoning (Java), lalu menyusun respons.
7. **Frontend** menampilkan; semua label dan angka berasal dari API.

Contoh satu request M1:

```text
POST /api/modules/diagnosis
{ "plantId": "Jagung", "symptomIds": ["BercakDaun","HawarDaun"], "topN": 3 }
  -> Node ambil gejala kanonik penyakit dari Fuseki
  -> skor rule-match-v2
  -> ambil kategori dari Java (Openllet)
  -> balas kandidat + bukti + explanation
```

---

## 4. Lapisan data dan aturan bukti

- `03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv` adalah
  **otoritas** data ketahanan varietas. `relation=hapus` membatalkan ekstraksi
  otomatis yang salah.
- Setiap bukti menyimpan `source_id` + `locator` (halaman/tabel) + `quote`.
- Laporan audit yang bisa ditunjukkan saat sidang:

| Laporan | Isi |
|---|---|
| `reports/PATHOGEN_PROFILE_COVERAGE.md` | 64/64 profil patogen terverifikasi, 0 gap |
| `reports/VARIETY_RELATION_AUDIT.md` | 87 relasi: 72 `ok`, 15 `ok-list`, 0 tanpa bukti |
| `reports/VARIETY_COVERAGE.md` | 17 dari 53 kombinasi varietas–penyakit punya data; 36 gap |
| `reports/SWRL_USAGE.md` | status tiap aturan SWRL (fired / inactive / accepted) |
| `reports/SOURCE_GAP_AUDIT.md`, `reports/SUMBER_AUDIT.md` | kelengkapan sumber |
| `reports/ENV_PRACTICE_GAP_AUDIT.md` | gap kondisi lingkungan & praktik |

---

## 5. Ontology dan SWRL (Opsi B)

- **TBox**: kelas penyakit (jamur, bakteri, virus, oomycete, fitoplasma,
  nematoda), gejala, bagian tanaman, fase, pengendalian, varietas, kondisi
  lingkungan, node bukti.
- **ABox**: 7 tanaman, 53 penyakit, 79 varietas, 192 pengamatan gejala kanonik.
- **Kategori penyakit tidak pernah di-assert**; muncul dari `owl:equivalentClass`
  lewat patogen penyebab. Karena itu kategori adalah hasil inferensi.
- **SWRL**: 37 aturan di `04_ontology/swrl_rules.ttl`. Hasil: **25 menghasilkan
  fakta**, **12 `inactive-no-data`** (data pendukung belum ada). Sebagian output
  hanya dipakai lapisan ontology (`accepted-ontology-only`), sebagian dibaca API.
- **Opsi B artinya**: SWRL dijalankan saat build (materialisasi), bukan saat
  request. Runtime memakai query mentah sehingga cepat dan deterministik.

Pipeline build (ringkas, lihat `04_ontology/README.md` untuk urutan lengkap):

```powershell
python 03_knowledge_tables/src/build_source_gap_audit.py
python 03_knowledge_tables/src/build_external_env_facts.py
python 03_knowledge_tables/src/build_coverage_matrix.py
python 04_ontology/build_ontology.py
python 03_knowledge_tables/src/build_enrichment_facts.py
python 03_knowledge_tables/src/build_descriptions.py
python 03_knowledge_tables/src/build_external_controls.py
python 04_ontology/build_ontology_md.py
python 04_ontology/materialize_inferred.py
```

---

## 6. Reasoning runtime

- Java memuat `ontology_md_inferred.ttl`, menjalankan **Openllet**, dan
  melaporkan `consistent`, `classCount` 159, `individualCount` 2.698,
  52 object property, 55 data property.
- Kategori yang dilaporkan Java: Jamur 34, Bakteri 7, Virus 10, Oomycete 1,
  Fitoplasma 1, Nematoda 0, Lainnya 0 → total 53, `unclassified 0`.
- **Pellet dan Openllet bisa memberi angka berbeda** (README ontology menyebut
  Oomycete 3) karena Java memilih **satu kategori per penyakit**, sedangkan
  Pellet bisa menurunkan lebih dari satu. Jelaskan semantiknya, jangan dianggap
  bug.
- **Degradasi** (dibuktikan di `08_documentation/backend-test-report.md` §6):
  - Java mati → diagnosis tetap `200`, status `DEGRADED`, kategori `null`.
  - Fuseki mati → `503 FUSEKI_UNAVAILABLE`.
- Endpoint pemeriksaan: `GET /api/health/ontology` (checksum file vs Java),
  `GET /api/reasoning/status` (loaded, ready, consistent, counts).

---

## 7. Backend Node — M1 sampai M5

| Modul | Endpoint | Inti logika |
|---|---|---|
| M1 Diagnosis | `POST /api/modules/diagnosis` | `rule-match-v2`: exact + canonical concept match, specificitas, coverage, fase, kondisi lingkungan |
| M2 Identifikasi Patogen | `GET /api/modules/identifikasi-patogen` | profil patogen terverifikasi (taksonomi + bukti) |
| M3 Rekomendasi Varietas | `POST /api/modules/rekomendasi-varietas` | ketahanan varietas + kecocokan lingkungan numerik (range overlap) + badge cakupan |
| M4 Kerentanan Fase | `GET /api/modules/kerentanan-fase` | penyakit rentan per fase tumbuh |
| M5 Pengendalian | `GET /api/modules/rekomendasi-pengendalian` | kontrol spesifik + umum, alasan berbasis bukti |

Keputusan produk yang sudah dikunci:

- M1 berjudul **"Hasil Diagnosis"**, bukan "Rekomendasi Penanganan".
- **M2 tidak menautkan Rekomendasi Varietas**; hanya Pengendalian.
- **M3 menampilkan rekomendasi angka** dari ontology, bukan teks bebas.
- Catatan M3 tidak diulang-ulang; gap dirangkum satu kalimat.

Detail skor: `08_documentation/rule-scoring.md`.
Kontrak Node–Java: `08_documentation/node-java-contract.md`.

---

## 8. Frontend

- React 19 + Vite, struktur per modul di `07_frontend/src/modules/m1..m5` +
  `shared`.
- Halaman hasil memisahkan ringkasan, bukti, alasan, dan catatan; badge cakupan
  M3 berbunyi "Data ketahanan tersedia untuk X dari Y penyakit risiko".
- Semua teks datang dari API; frontend tidak menyimpan data penyakit.
- Peta integrasi: `08_documentation/frontend-api-integration-map.md`.
  Arsitektur: `08_documentation/frontend-architecture.md`.

---

## 9. Pengujian — dan apa yang benar-benar dibuktikan

| Lapisan | Jumlah | Membuktikan |
|---|---:|---|
| `03_knowledge_tables` | 156 (8 skip) | integritas CSV, bukti, audit |
| `04_ontology` | 165 (1 skip) | TBox/ABox, SHACL, SWRL, konsistensi Pellet |
| Node API | 80 | kontrak, skoring, degradasi, M1–M5 |
| Frontend | 33 | alur UI per modul |
| Java | 4 | golden Openllet, konsistensi |

Catatan: 1 test Node (`auth.integration.test.ts`) di-skip bila `DATABASE_URL`
kosong; di CI dengan Postgres service semua 80 berjalan.

Yang **tidak** dibuktikan: akurasi klinis. Kasus `gold` di-seed dari ontology dan
53 kasus `sanity` hanya untuk regresi.

Evaluasi harness terakhir (`05_reasoning_tests/results.json`, 6 Desember 2026,
artefak **38.578 triple**, checksum `d5cf3cfa…`):

| Metrik | Baseline | `rule-match-v2` | Ambang |
|---|---:|---:|---:|
| Top-1 fokus (22 kasus) | 0,636 | 0,864 | ≥ 0,70 |
| Top-3 fokus | 0,909 | 1,000 | ≥ 0,90 |
| MRR fokus | 0,750 | 0,924 | ≥ 0,80 |
| Top-1 ambiguous (8 kasus) | 0,000 | 0,625 | ≥ 0,50 |

Tiga kasus masih peringkat 2/3/2 (Bulai Jagung, Hawar Daun Bakteri Padi, Karat
Daun Kacang Tanah), semuanya masih top-3. **Ontology final 44.521 belum
dievaluasi ulang** — ini pekerjaan terbuka.

---

## 10. Deploy dan operasi

```text
GitHub Actions (tag v*)  ->  ACR kbrregistry  ->  Container Apps (cae-kbr-prod, eastasia)
                                          \->  Static Web App (frontend)
```

- Workflow: `ci.yml`, `deploy-core.yml` (Fuseki + Java), `deploy-node-api.yml`,
  `deploy-frontend.yml`.
- Environment `production` membutuhkan approval manual.
- Rilis berjalan: tag `v1.1.0`, commit `ee2b73a`; revisi `node 0000007`,
  `java 0000002`, `fuseki 0000002`.
- Checksum produksi `00d133a0…` cocok di file, Java, dan Fuseki; 44.521 triple.
- **Fuseki** memuat dataset dari image ke storage ephemeral dan **reseed
  otomatis bila checksum ontology berubah** (`deploy/fuseki/load-and-run.sh`).
- **Java** 2 vCPU / 4 GiB, startup probe 30 menit — Pellet/Openllet butuh memori
  dan waktu untuk 44.521 triple.
- Biaya perkiraan 24/7: ±$230/bulan (Java ≈ $155, Fuseki ≈ $39, Node ≈ $39).
  Postgres `Stopped`, auth 503.
- Rollback: `az containerapp update --image <tag lama>`; dataset Fuseki akan
  memuat ulang ontology lama dengan sendirinya.

Perintah penting:

```powershell
# stack lokal
docker compose -f 06_backend/docker-compose.yml --env-file 06_backend/.env up -d --build
.\06_backend\scripts\smoke-test.ps1

# rilis
git tag -a v1.1.1 -m "..." ; git push origin v1.1.1   # lalu approve di GitHub

# matikan sementara (hemat kredit)
az containerapp revision deactivate -n kbr-node-api -g rg-kbr --revision kbr-node-api--0000007
az containerapp revision deactivate -n kbr-java-api -g rg-kbr --revision kbr-java-api--0000002
az containerapp revision deactivate -n kbr-fuseki  -g rg-kbr --revision kbr-fuseki--0000002
```

---

## 11. Sepuluh keputusan penting dan alasannya

1. **SWRL build-time (Opsi B)** — runtime cepat, hasil deterministik, aturan
   tetap terlihat di ontology.
2. **Kategori dari inferensi, bukan assert** — konsisten secara logika, tidak
   bisa "dikarang" di CSV.
3. **M2 tanpa tautan varietas** — menghindari saran tidak relevan; varietas
   masuk di M3.
4. **`external_varieties.csv` sebagai otoritas** — koreksi manual menang atas
   ekstraksi otomatis.
5. **Gap ditandai eksplisit** — 36 kombinasi varietas–penyakit dan 4 baris HPP
   `needs_review` lebih jujur daripada diisi.
6. **Checksum ontology sebagai gerbang readiness** — Node tidak boleh dianggap
   siap bila file ≠ Java.
7. **Line ending dikunci LF** — Windows dan Linux harus menghasilkan byte sama.
8. **Dataset Fuseki ephemeral + reseed by checksum** — tidak ada dataset basi.
9. **Java 4 GiB** — cukup memuat ontology tanpa OOM.
10. **Deploy via tag + approval** — jejak rilis jelas, tidak ada deploy tak
    sengaja.

---

## 12. Jebakan yang sudah dilalui (bahan belajar terbaik)

- **CRLF mengubah checksum.** File ontology yang sama menghasilkan tiga SHA-256
  berbeda karena line ending. Solusi: `.gitattributes` `*.ttl text eol=lf`.
- **Dataset basi lebih berbahaya daripada error.** Fuseki tetap melayani data
  lama tanpa protes; karena itu reseed harus berbasis checksum, bukan cek
  "folder ada/tidak".
- **`az acr build` diblokir** di subscription ini (`TasksOperationsNotAllowed`)
  → build pindah ke GitHub Actions (`deploy-core.yml`).
- **Java OOM** saat ontology tumbuh; heap 75% × 2 GiB tidak cukup.
- **Hard-code waktu tunggu** di workflow membuat deploy gagal padahal sistem
  sehat; readiness harus ditunggu lebih sabar.
- **Maven Central 429** pernah membuat job CI gagal saat mengunduh
  `jena-arq-2.10.0.jar`; itu flaky eksternal, bukan bug kode.

---

## 13. Batasan yang harus disebut sendiri

- 36 kombinasi varietas–penyakit masih `sumber belum ditemukan` (cakupan 17/53).
- 4 baris HPP `needs_review` (teks penuh Nuryanto 2018 tidak dapat diakses).
- 12 aturan SWRL `inactive-no-data`.
- Evaluasi belum dijalankan pada ontology final 44.521.
- Kasus `gold` belum diverifikasi ke halaman buku/pakar → bukan akurasi klinis.
- Auth belum aktif (`503`); Postgres siap tetapi dimatikan.
- Single region, `maxReplicas` 1 untuk Java/Fuseki → tidak ada HA.
- Belum ada budget alert maupun alert readiness.

---

## 14. Peta belajar (urutan baca efisien)

**Jalur A — data & ontology (2–3 jam)**

1. `README.md` → `03_knowledge_tables/README.md`
2. `03_knowledge_tables/curated/DOC002/` (bentuk CSV + bukti)
3. `04_ontology/README.md` → `04_ontology/build_ontology.py` (ekstraksi)
4. `04_ontology/build_ontology_md.py` (enrichment)
5. `04_ontology/swrl_rules.ttl` + `reports/SWRL_USAGE.md`
6. `04_ontology/tests/test_swrl_*.py`

**Jalur B — backend & reasoning (2–3 jam)**

1. `08_documentation/rule-scoring.md`
2. `06_backend/node-api/src/modules/m1-diagnosis/service.ts`
3. `06_backend/node-api/src/services/knowledge.service.ts`
4. `08_documentation/node-java-contract.md`
5. `06_backend/reasoning-api/src/main/java/id/ac/uns/kbr/reasoning_api/service/OntologyProvider.java`

**Jalur C — frontend & operasi (2 jam)**

1. `08_documentation/frontend-architecture.md`
2. `07_frontend/src/modules/m1-diagnosis/` lalu `m3-rekomendasi-varietas/`
3. `08_documentation/ci-cd.md`
4. `.github/workflows/deploy-core.yml` + `deploy/fuseki/load-and-run.sh`
5. `deploy/*/Dockerfile`

---

## 15. Self-test

1. Kenapa kategori penyakit tidak boleh di-assert langsung di CSV?
2. Apa beda Pellet (build) dan Openllet (runtime), dan kenapa angkanya bisa beda?
3. Kenapa M2 tidak menautkan varietas?
4. Apa yang terjadi kalau Java mati? Kalau Fuseki mati?
5. Kenapa checksum harus sama di file, Java, dan Fuseki?
6. Kenapa line ending LF penting untuk file ontology?
7. Kenapa Fuseki perlu reseed berbasis checksum, bukan cek folder?
8. Apa arti 12 aturan SWRL `inactive-no-data`?
9. Kenapa evaluasi 38.578 triple tidak boleh diklaim sebagai hasil ontology final?
10. Apa yang membuat `gold case` belum bisa disebut akurasi klinis?
11. Kalau deploy gagal di tahap readiness Node, apa yang pertama diperiksa?
12. Kenapa Java butuh 4 GiB sementara Node cukup 1 GiB?
