# Backend KBR Kelompok 5

Backend sistem pakar penyakit tanaman pangan dengan arsitektur:

```text
React
  â”‚
  â”œâ”€ GET  /api/plants, /api/diseases, /api/symptoms, /api/phases
  â”‚        â””â”€ Node/Express â†’ Fuseki/TDB2 (SPARQL read-only)
  â”‚
  â””â”€ POST /api/diagnosis
           â”œâ”€ Node: validasi + retrieval + scoring
           â”œâ”€ Node â†’ Java: POST /api/reasoning/disease-categories
           â”‚        â””â”€ Java: OWL API + Openllet (inferensi kategori)
           â””â”€ Node: gabungkan kandidat + evidence
```

Pembagian tanggung jawab:

| Komponen | Tanggung jawab |
|---|---|
| Fuseki/TDB2 | Menyimpan RDF dan melayani SPARQL **read-only** |
| Node/Express | Validasi, retrieval, scoring, orkestrasi, response JSON |
| Java/Spring Boot | Memuat ontology, cek konsistensi, inferensi kategori penyakit |
| React | UI dan pemanggilan API Node |

Diagnosis **tidak** dilakukan dengan menambahkan individual gejala ke ontology
setiap request. Node menghitung kandidat dari data Fuseki; Java hanya
menyediakan kategori penyakit hasil inferensi Openllet.

## Prasyarat

- Java 21+ (dipakai Java 23 juga OK)
- Node.js 20+
- Apache Jena Fuseki 6.x (`fuseki-server.jar`)
- File `04_ontology/ontology_md_inferred.ttl` (satu sumber untuk Fuseki, Java,
  dan Node)

Script `scripts/start-fuseki.ps1` dan `scripts/load-ontology.ps1` memakai
default `E:\apache-jena-fuseki-6.2.0\apache-jena-fuseki-6.2.0\fuseki-server.jar`.
Jika lokasi berbeda, berikan parameter `-FusekiJar "<path>"`.

## Ontology yang dimuat

Ontology final dipisah menjadi dua artefak:

| Artefak | Isi | Dipakai oleh |
|---|---|---|
| `04_ontology/ontology_md_inferred.ttl` | **43.592 triple**, **2.492 individu**, **147 kelas TBox PTP**, **37 aturan SWRL**, dan **53 diagnosis demo**. Closure Pellet penuh: hasil SWRL, kategori penyakit (Jamur 34, Bakteri 7, Virus 10, Oomycete 3, Fitoplasma 1), tipe superclass, dan `owl:disjointWith`. | **Runtime**: Fuseki (`load-ontology.ps1`) **dan** Java/Node (`ONTOLOGY_FILE_PATH`) |
| `04_ontology/ontology_md.ttl` | **37.856 triple**: asserted + hasil enrichment + SWRL. Artefak untuk Protégé/inspeksi dan fallback offline; tidak dipakai runtime. | Protégé, verifikasi manual, fallback |

Runtime memakai satu sumber, yaitu `ontology_md_inferred.ttl`. Java memuat
file yang sama dengan Fuseki sehingga checksum Node, Java, dan dataset
konsisten. Openllet tetap memeriksa konsistensi dan klasifikasi saat startup,
tetapi kategori sudah tersedia sebagai triple inferred.

SWRL tidak dieksekusi oleh Fuseki maupun Openllet saat runtime. Aturan SWRL
dijalankan offline dengan Pellet (lihat `04_ontology/tests/test_swrl_reasoning.py`)
dan hasilnya sudah tertulis di `ontology_md_inferred.ttl`.

## Konfigurasi

### Node API (`node-api/.env`)

Salin dari `.env.example`:

```ini
PORT=3000
HOST=127.0.0.1
FUSEKI_BASE_URL=http://localhost:3030
FUSEKI_DATASET=plant-kb
FUSEKI_TIMEOUT_MS=5000
REASONING_API_URL=http://localhost:8082
REASONING_TIMEOUT_MS=15000
ONTOLOGY_FILE_PATH=E:/kbr-kelompok5/04_ontology/ontology_md_inferred.ttl
FRONTEND_URL=http://localhost:5173

# Akun pengguna (opsional; kosongkan bila belum dipakai)
DATABASE_URL=postgresql://tanicare:tanicare@127.0.0.1:5436/tanicare
DATABASE_SSL=false
DATABASE_SSL_REJECT_UNAUTHORIZED=true
DATABASE_SSL_CA_PATH=
DATABASE_POOL_MAX=10
DATABASE_CONNECTION_TIMEOUT_MS=5000
SESSION_COOKIE_NAME=tanicare_session
SESSION_COOKIE_DOMAIN=
SESSION_COOKIE_SECURE=false
SESSION_TTL_DAYS=7
```

`ONTOLOGY_FILE_PATH` di Node opsional; dipakai `/api/health/ontology` untuk
membandingkan SHA-256 file dengan checksum yang dimuat Java. Jika kosong,
statusnya `UNKNOWN` dan readiness tidak diblokir.

### Akun dan PostgreSQL

Login memakai session cookie `httpOnly`, bukan token di `localStorage`.
Fitur akun bersifat opsional: bila `DATABASE_URL` kosong, seluruh endpoint
publik tetap berjalan dan endpoint `/api/auth/*` mengembalikan `503`.

Untuk pengembangan lokal, jalankan PostgreSQL dari folder `06_backend`:

```powershell
Copy-Item .env.example .env   # lalu isi POSTGRES_PASSWORD
docker compose up -d auth-db
cd node-api
npm run db:migrate
```

Migrasi memakai tabel tracking `schema_migrations`, advisory lock, dan
transaksi per file. Cek status dengan `npm run db:migrate:status`. Migrasi
membuat tabel `users` dan `sessions`.

Health database tersedia di `GET /api/health/database`. Endpoint ini tidak
mengubah readiness utama karena auth bersifat opsional.

Endpoint auth:

| Method | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/api/auth/register` | Daftar akun baru |
| `POST` | `/api/auth/login` | Masuk dan membuat session |
| `POST` | `/api/auth/logout` | Menghapus session |
| `GET` | `/api/auth/me` | Profil pengguna aktif |

Saat deploy, isi `DATABASE_URL` dari PostgreSQL terkelola, set
`DATABASE_SSL=true`, dan set `SESSION_COOKIE_SECURE=true`. Frontend dan API
sebaiknya berada di domain yang sama atau subdomain dari site yang sama agar
cookie session tidak diblokir browser. Jika benar-benar lintas domain, set
`SESSION_COOKIE_SAME_SITE=none`, tetapi browser modern dapat memblokir
third-party cookie; reverse proxy satu domain tetap lebih aman. Set
`TRUST_PROXY=true` hanya jika API berada di belakang reverse proxy tepercaya.

### Java reasoning API

Override lewat environment variable bila perlu:

| Variable | Default | Arti |
|---|---|---|
| `SERVER_PORT` | `8082` | Port Java |
| `SERVER_ADDRESS` | `127.0.0.1` | Bind address |
| `ONTOLOGY_FILE_PATH` | `E:/kbr-kelompok5/04_ontology/ontology_md_inferred.ttl` | Lokasi ontology runtime (sama dengan Fuseki) |
| `ONTOLOGY_REASONING_TIMEOUT_MS` | `600000` | Timeout precompute/klasifikasi; ontology final lebih berat daripada versi sebelumnya, beri ruang longgar untuk start pertama |
| `ONTOLOGY_FAIL_FAST` | `false` | `true` = startup gagal jika ontology invalid |

Ontology dimuat otomatis saat startup. `POST /api/ontology/reload` tersedia
untuk admin/diagnostik.

## Menjalankan

Urutan yang benar:

```powershell
# 1. Muat ontology ke TDB2 (Fuseki harus berhenti)
.\06_backend\scripts\load-ontology.ps1 -Reset

# 2. Jalankan Fuseki read-only
.\06_backend\scripts\start-fuseki.ps1

# 3. Jalankan Java reasoning API
cd .\06_backend\reasoning-api
.\mvnw.cmd spring-boot:run

# 4. Jalankan Node API (terminal lain)
cd .\06_backend\node-api
npm install
npm run dev
```

Produksi Node:

```powershell
npm start   # menjalankan clean + build + node dist/server.js
```

Cek kesehatan:

```powershell
curl http://127.0.0.1:3000/api/health/live
curl http://127.0.0.1:3000/api/health/ready
curl http://127.0.0.1:3000/api/health/fuseki
curl http://127.0.0.1:3000/api/health/ontology
```

`/api/health/ready` mengembalikan `503` jika Fuseki/reasoning tidak siap atau
checksum ontology berbeda (`ONTOLOGY_MISMATCH`). `/api/health/ontology`
menampilkan perbandingan file, Java, dan Fuseki untuk diagnostik; endpoint ini
tetap `200` selama service bisa menjawab. `/api/health` dan `/api/health/live`
hanya mengecek proses Node.

## Endpoint

Semua response sukses memakai envelope:

```json
{
  "success": true,
  "data": {},
  "meta": { "requestId": "...", "timestamp": "..." }
}
```

Error:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "...",
    "details": [{ "field": "symptomIds", "message": "..." }]
  },
  "meta": { "requestId": "...", "timestamp": "..." }
}
```

### Retrieval

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/plants` | Daftar tanaman + jumlah penyakit + `growthConditions` + `image` |
| GET | `/api/plants/:id` | Detail tanaman + daftar penyakit + fase tumbuh |
| GET | `/api/diseases` | Daftar penyakit + `severity`; filter `?plantId=Padi` |
| GET | `/api/diseases/:id` | Detail penyakit, gejala, pengendalian, patogen, kondisi tumbuh |
| GET | `/api/diseases/:id/reasoning` | Fakta inferred dari Fuseki: kategori + bagian terdampak |
| GET | `/api/diseases/:id/recommendations` | Rekomendasi turunan SWRL (varietas, penyakit terkait, pengendalian umum) |
| GET | `/api/modules/identifikasi-patogen` | Patogen penyebab + profil (deskripsi, nama umum, taksonomi, inang, bukti) + gejala + referensi; query `?diseaseId=` |
| POST | `/api/modules/rekomendasi-varietas` | Rekomendasi varietas + karakteristik berdasarkan tanaman/lingkungan/budidaya |
| GET | `/api/modules/kerentanan-fase` | Penyakit per fase pertumbuhan; query `?plantId=&phaseId=` |
| GET | `/api/modules/rekomendasi-pengendalian` | Pengendalian per penyakit + fallback pengendalian umum; query `?diseaseId=` |
| GET | `/api/symptoms` | Daftar konsep gejala kanonik + `code`/`definition`/`image`/`isGeneric`; filter `?plantId=Padi` |
| GET | `/api/phases` | Daftar fase pertumbuhan; filter `?plantId=Padi` |
| GET | `/api/varieties` | Daftar varietas + catatan tahan/rentan; filter `?plantId=Padi` |
| GET | `/api/conditions?plantId=Padi` | Grup kondisi lingkungan untuk diagnosis dan rekomendasi varietas |
| GET | `/api/conditions/options` | Pilihan kuesioner lingkungan dari individu `Kondisi*` ontology |
| GET | `/api/practices?plantId=Padi` | Kelas praktik budidaya yang tercatat untuk tanaman; tanpa `plantId` memakai daftar umum |
| GET | `/api/knowledge/stats` | Statistik global ontology (tanaman, penyakit, gejala, varietas, triple) |

`:id` menerima local name (`Padi`, `PenyakitBlasPadi`) atau IRI penuh.

`GET /api/phases?plantId=Padi` mengembalikan fase yang relevan untuk tanaman
itu: fase yang punya tautan penyakit atau fase yang tercatat di
`plant_growth_phases.csv`. Fase yang tidak berlaku untuk tanaman (misalnya
`FaseAnakan` pada Jagung) tidak dikembalikan. Kelas fase yang belum punya
tautan penyakit tetap bisa muncul jika terdaftar sebagai fase tanaman dengan
`diseaseCount: 0`; ini bukan error. ID fase yang dipakai di request adalah ID
kelas, bukan ID individu fase.

`GET /api/symptoms?plantId=Padi` mengembalikan **konsep gejala kanonik**
(`GejalaKanonik`) yang dipakai penyakit tanaman itu, bukan observasi mentah.
Setiap item memuat `observationCount` dan `diseaseCount`; ID yang dikirim UI ke
`POST /api/diagnosis` adalah local name konsep (mis. `BercakDaun`). Untuk Padi
endpoint ini mengembalikan 13 konsep dari 22 observasi. `POST /api/diagnosis`
juga tetap menerima ID observasi (`Gejala...`) untuk pengujian exact-match.
Setiap konsep membawa `code` (dari `kodeGejala`) dan `isGeneric` (bagian
`TidakSpesifik`).

`GET /api/diseases/:id` mengembalikan `controls[].description` dari kutipan
`BuktiPengendalian` milik penyakit tersebut. Deskripsi global
`ptp:deskripsiPengendalian` hanya dipakai sebagai fallback, sehingga
pengendalian tidak menampilkan kalimat dari penyakit atau tanaman lain.

`riskFactors[]` memuat `category` dari `ptp:klasifikasiTurunan`, `description`
dari `ptp:kondisi` (fallback `skos:definition`), dan `evidence` dari
`BuktiSumber` (`quote`, `source`, `locator`, `quality`). Frontend memakai field
ini untuk menjelaskan faktor risiko; tidak ada ambang atau angka yang
dikarang.

### Diagnosis

`POST /api/modules/diagnosis` (modul M1) — alias lama `POST /api/diagnosis`
tetap tersedia.

```json
{
  "plantId": "Padi",
  "varietyId": "VarietasBondoyudo",
  "phaseId": "FaseAnakan",
  "symptomIds": [
    "BercakDaun",
    "KlorosisDaun"
  ],
  "conditionIds": ["Musim hujan"],
  "topN": 5
}
```

Aturan validasi:

- `plantId` wajib dan harus ada.
- `varietyId` opsional; jika diisi harus varietas milik tanaman yang dipilih.
  Varietas dipakai untuk menandai `varietyMatch` kandidat
  (`resistant`/`susceptible`/`unknown`), belum mengubah skor.
- `phaseId` opsional; jika diisi harus salah satu dari 6 kelas fase. Fase yang
  valid tetapi belum punya tautan penyakit tetap diterima dengan
  `phaseMatch = "unknown"`/`"mismatch"`; ID fase yang tidak dikenal ditolak
  `400`.
- `symptomIds` 1â€“100 ID, tidak boleh kosong.
- ID gejala harus dikenali untuk tanaman tersebut; menerima ID konsep kanonik
  (`BercakDaun`) maupun ID observasi lama (`Pengamatan...`).
- Duplikat dihapus dan menghasilkan warning `DUPLICATE_SYMPTOM_IDS_IGNORED`.
- `conditionIds` opsional (0-50), berisi label grup dari
  `GET /api/conditions`; ID yang tidak dikenali untuk tanaman tersebut ditolak
  `400`. Duplikat menghasilkan warning `DUPLICATE_CONDITION_IDS_IGNORED`.
- `topN` integer 1â€“10, default 5.

Algoritma reasoning (`rule-match-v2`):

```text
spec = 0.5 + 0.5 * log((N+1)/(df+1)) / log(N+1)
w    = min(0.9, bobot_dasar * spec)
evidenceStrength = 0.5 * max(w) + 0.5 * rata-rata(w)

completeness = matched / jumlah gejala terpilih
coverage     = matched / max(jumlah gejala penyakit, 4)
faktor_fase  = 1.05 jika fase cocok, selain itu 1.0
score        = evidenceStrength * (0.7 + 0.3*completeness) * (0.5 + 0.5*coverage) * faktor_fase
```

- `bobot_dasar` = 1 untuk exact match, 0.6 untuk match konsep kanonik.
- Fase pertumbuhan bersifat opsional dan hanya menjadi faktor ranking lembut.
  Kandidat tanpa data fase atau dengan fase berbeda tidak dihukum.
- `df` dihitung dari konsep kanonik (`memilikiGejalaKanonik`), bukan ID
  pengamatan, karena pengamatan bersifat spesifik per penyakit.
- Penyebut coverage minimal 4: penyakit dengan 1-2 gejala tercatat tidak
  otomatis mendapat coverage 1.0 (penalti kelengkapan data).
- Satu observasi penyakit tidak dihitung dua kali.
- `conditionIds` masih diterima untuk kompatibilitas endpoint, tetapi kondisi
  tidak menambah skor atau bukti.

Kandidat diurutkan berdasarkan `score` desc, jumlah bukti desc, lalu label.
Response berisi `matchedSymptoms`, `unmatchedSelectedSymptoms`, `category`,
`controls`, `riskFactors`, `phaseMatch`, `evidence`, `explanation`,
`conditionMatchCount`, dan `scoreComponents` (`evidenceStrength`,
`completeness`, `coverage`, `phase`). `riskFactors` berasal dari relasi
`dipengaruhiOleh` dan hanya menjadi konteks. `input` memuat `phaseId`,
`phaseIri`, `phaseLabel`, serta `conditionIds`/`conditions` bila kondisi
dikirim.
`matchedSymptoms` berisi gejala yang dipilih user; `evidence.matchedObservationId`
menunjukkan observasi milik penyakit yang menjadi dasar kecocokan (penting untuk
match kanonik). `reasoning.modelVersion` menandai versi model. Node meneruskan
`X-Request-Id` ke Java; Java mengembalikannya di header dan `meta.requestId`.

Jika reasoning API mati/timeout, diagnosis tetap `200` dengan
`reasoning.status = "DEGRADED"`, `category = null`, dan warning
`REASONING_UNAVAILABLE`.

Node membaca kategori dari **triple inferred di Fuseki** dan menandainya
`reasoning.categorySource = "FUSEKI"`; jika query Fuseki gagal, Node memakai
kategori dari Java (`"JAVA"`). Detail derivasi skor dan bobot per bagian:
`../08_documentation/rule-scoring.md`.

Detail metode, rumus, dan validasi M5: `../08_documentation/reasoning.md`.
Skenario demo: `../08_documentation/demo-m5.md`.

### Rekomendasi Varietas

`POST /api/modules/rekomendasi-varietas` menerima:

```json
{
  "plantId": "Padi",
  "varietyId": "VarietasBondoyudo",
  "conditionIds": ["KondisiCurahHujanTinggi", "KondisiSuhuHangat"],
  "practiceIds": ["PraktikPemupukanBerimbang"]
}
```

- `plantId` wajib.
- `diseaseId` opsional; dipertahankan untuk kompatibilitas.
- `varietyId` opsional sebagai varietas pembanding.
- `conditionIds` opsional; menerima `id`, `iri`, atau `label`, divalidasi
  terhadap pilihan lingkungan dari `/api/conditions/options` dan
  `memilikiKondisiTumbuh` tanaman (kompatibilitas deep link lama).
- `practiceIds` opsional; divalidasi terhadap `memilikiPraktikAnjuran` tanaman
  (kelas praktik dari `/api/practices?plantId=`).

Response memuat `characteristics[]` per varietas (`umurPanen`, `potensiHasil`,
`pemasakan`, `tinggiTanaman`, `ketahananPenyakit`) dengan status
`recorded`/`not_recorded`, `recommendationScore`, dan bukti sumber.
`environmentAssessment[]` membandingkan jawaban lingkungan dengan kondisi
tumbuh tanaman; `environmentRisk[]` berisi penyakit yang berisiko muncul pada
kondisi terpilih. Keduanya memengaruhi peringkat melalui ketahanan varietas.
Setiap item `environmentAssessment[]` juga memuat `riskDiseases[]`,
`varietyImpact`, `explanation`, dan `rules[]`. `explanation` disusun backend
dari data ontology; `rules[]` menunjuk label SWRL
(`RuleRisikoLingkungan`, `RuleRekomendasiVarietasTahan`) sebagai dasar, bukan
teks bebas dari reasoner. `varieties[].recommendationReasons[]` menjelaskan
alasan peringkat tiap varietas.
`context.practices[]` berisi praktik yang dipilih, sedangkan
`context.recommendedPractices[]` berisi praktik anjuran tanaman sebagai
konteks. Praktik belum memengaruhi peringkat karena belum ada relasi langsung
praktik → varietas di ontology.

`/api/practices?plantId=` menandai kelas subtree `Pupuk` dengan
`isInput: true`; frontend M3 tidak menampilkan kelas tersebut sebagai
pertanyaan praktik. Karakteristik agronomis yang belum ada di sumber ditandai
`not_recorded`, bukan dikarang.

### Reasoning (Java)

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/reasoning/status` | loaded, ready, consistent, version, checksum, counts |
| GET | `/api/reasoning/consistency` | Status konsistensi |
| POST | `/api/reasoning/disease-categories` | Body `{ "diseaseIris": [] }`; kosong = semua |
| POST | `/api/ontology/reload` | Reload atomik (admin) |
| POST | `/api/ontology/load` | Alias reload (kompatibilitas) |

Kategori yang diinferensi Openllet:

```text
PenyakitJamur       = 34
PenyakitBakteri     = 7
PenyakitVirus       = 10
PenyakitOomycete    = 1
PenyakitFitoplasma  = 1
PenyakitLainnya     = 0
```

Closure Pellet menandai 3 individu sebagai Oomycete, tetapi 2 di antaranya juga
Jamur sehingga kategori terpilih menyisakan 1 Oomycete.

Semua 53 penyakit memiliki relasi `disebabkanOleh` ke patogen yang dikenal,
sehingga `unclassifiedDiseaseCount = 0`. Sebagian penyakit memiliki lebih dari
satu kelompok patogen; backend memilih satu kategori dengan prioritas
`Jamur â†’ Bakteri â†’ Virus â†’ Oomycete â†’ Fitoplasma â†’ Lainnya`.
Jika ada penyakit tanpa kategori, response tetap mengembalikan
`category: null` dan warning `DISEASE_CATEGORY_UNCLASSIFIED`; tidak ada
kategori yang dikarang.

## Kode error

| HTTP | Code | Arti |
|---:|---|---|
| 400 | `INVALID_REQUEST` | Body/ID tidak valid |
| 404 | `NOT_FOUND` | Tanaman/penyakit/endpoint tidak ada |
| 422 | `ONTOLOGY_INCONSISTENT` | Ontology tidak konsisten |
| 500 | `FUSEKI_QUERY_ERROR` | Query internal ditolak Fuseki |
| 500 | `INTERNAL_ERROR` | Error tak terduga |
| 502 | `FUSEKI_INVALID_RESPONSE` / `REASONING_INVALID_RESPONSE` | Response upstream tidak valid |
| 503 | `FUSEKI_UNAVAILABLE` | Fuseki mati/timeout |
| 503 | `REASONING_UNAVAILABLE` | Reasoning API mati/timeout |
| 503 | `ONTOLOGY_NOT_LOADED` | Ontology belum dimuat |
| 503 | `ONTOLOGY_MISMATCH` | Checksum file Node berbeda dengan yang dimuat Java |
| 504 | `REASONING_TIMEOUT` | Reasoning melebihi batas waktu |

## Konsistensi ontology

Java menghitung SHA-256 file ontology saat load. Nilainya tersedia di
`/api/reasoning/status` dan `/api/health/ready`. Prosedur update:

1. Validasi `04_ontology/ontology_md_inferred.ttl`.
2. Hentikan Fuseki, jalankan `load-ontology.ps1 -Reset`.
3. Jalankan Fuseki read-only.
4. Reload Java (`POST /api/ontology/reload`) atau restart.
5. Bandingkan checksum/versi di `/api/health/ready`.

Fuseki dan Java harus memakai `ontology_md_inferred.ttl` yang sama. Jika
checksum file dan Java berbeda, jangan anggap sistem siap.

## Tes

```powershell
# Smoke test end-to-end (semua service harus hidup)
.\06_backend\scripts\smoke-test.ps1

# Integration test Node â†” Java (checksum, request id, reload)
.\06_backend\scripts\integration-test.ps1

# Node: unit test scoring + validasi
cd .\06_backend\node-api
npm run typecheck
npm test

# Inspect dataset diagnosis ternormalisasi (butuh Fuseki hidup)
npm run dataset:inspect -- Padi

# Java: golden inference test + context load
cd .\06_backend\reasoning-api
.\mvnw.cmd test

# Validasi reasoning end-to-end (Fuseki, Java, Node harus hidup)
cd ..\..\05_reasoning_tests
node run.mjs --perf
```

## Troubleshooting

| Gejala | Penyebab umum | Tindakan |
|---|---|---|
| `readiness` DOWN, Fuseki DOWN | Fuseki belum jalan / dataset kosong | Jalankan `start-fuseki.ps1`, cek `/api/health/fuseki` |
| `readiness` DOWN, reasoning DOWN | Java belum selesai load / mati | Cek log Java, `GET /api/reasoning/status` |
| `ONTOLOGY_NOT_LOADED` | File ontology tidak ditemukan | Set `ONTOLOGY_FILE_PATH`, cek log startup |
| `ONTOLOGY_INCONSISTENT` | Ontology kontradiktif | Perbaiki ontology, reload |
| `ONTOLOGY_MISMATCH` | Checksum file Node berbeda dengan Java | Samakan `ONTOLOGY_FILE_PATH`, reload Java |
| `totalTriples` bukan 38578 | Dataset lama/belum dimuat | `load-ontology.ps1 -Reset` |
| Port sudah dipakai | Proses lama masih hidup | Hentikan proses pada port 3000/3030/8082 |

## Catatan keamanan

- Fuseki dijalankan `--localhost` dan **read-only** (tanpa service update).
- `start-fuseki.ps1` memakai `fuseki-config/shiro.ini` lewat opsi `--shiro`.
- Java dan Node bind ke `127.0.0.1` secara default.
- Tidak ada kredensial default di `shiro.ini`.
- Jangan commit `fuseki-data/`, `dist/`, `target/`, `node_modules/`, atau `.env`.
