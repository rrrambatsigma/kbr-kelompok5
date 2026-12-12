# Reasoning Tests — Milestone 5

Folder ini berisi verifikasi integrasi dan kasus uji reasoning diagnosis.
Ontology final yang dipakai adalah artefak gabungan `feat/rambat-baru` +
`feat/ontology-baru`: `04_ontology/ontology_md_inferred.ttl` (43.592 triple,
closure Pellet + closure relasi generik) untuk **Fuseki, Java, dan Node**.
Artefak `04_ontology/ontology_md.ttl` (37.856 triple) tetap tersedia untuk
Protégé/verifikasi dan fallback.

> **Status 13 Desember 2026:** ontology 43.592 triple (checksum `81f9bf3d...`)
> sudah dimuat ulang ke Fuseki. Java dan Node perlu restart agar memuat file
> yang sama. Tabel hasil di bawah berasal dari run harness 7 Desember 2026 pada
> artefak 38.578 triple (`d5cf3cfa...`); harness belum dijalankan ulang pada
> artefak terbaru.

## Status verifikasi integrasi (12 Des 2026)

| Komponen | Versi / Nilai | Status |
|---|---|---|
| Ontology snapshot | `ontology_md.ttl`, 37.856 triple | v4 + enrichment |
| Ontology final | `ontology_md_inferred.ttl` 43.592 triple (Fuseki); `ontology_md.ttl` 37.856 triple (Protégé/fallback) | v1.1.0 + 37 SWRL |
| SHA-256 ontology final | `81f9bf3d9919271d8d87e01802321d5d247c3def4cec3a26366c693c85baed11` | cocok dengan file yang dimuat Fuseki |
| Fuseki | `plant-kb`, read-only, port 3030 | UP |
| Java reasoning API | Openllet, port 8082 | UP, konsisten |
| Node API | port 3000 | UP |
| Smoke test final | plants=7, diseases=53, Padi concepts=13, phases=5, varieties=4 | OK |

Pemeriksaan final yang lolos:

- [x] `totalTriples = 43.592`
- [x] Fingerprint v2: `deskripsiPenyakit = 53`, `memilikiKondisiTumbuh = 26`
- [x] Java memuat `ontology_md_inferred.ttl` dan checksum-nya sama dengan file
- [x] Ontology konsisten (Openllet)
- [x] Kategori final: Jamur 34, Bakteri 7, Virus 10, Oomycete 3,
      Fitoplasma 1 (Fuseki); Java memilih satu kategori per penyakit
- [x] `/api/health/ready` = UP
- [x] `npm run typecheck`, `npm test` (64 test) hijau
- [x] `mvnw test` (4 test, termasuk golden Openllet) hijau
- [x] `smoke-test.ps1` dan `integration-test.ps1` OK
- [x] Harness: top-1 86.4%, top-3 100%, MRR 0.924, ambiguous 62.5%

## Ringkasan data ontology final

| Item | Jumlah |
|---|---:|
| Pengamatan gejala yang dipakai penyakit | 192 |
| Pengamatan dengan `memilikiGejalaKanonik` | 192 |
| Konsep kanonik yang terpakai | 27 dari 28 |
| Penyakit dengan gejala | 53 |
| Diagnosis demo | 53 |
| Tautan `dipengaruhiOleh` | 94 |
| Tautan `dikendalikanDengan` | 284 |
| Tautan `disebabkanOleh` | 78 |
| `deskripsiPenyakit` | 53 |
| `tingkatKeparahan` | 14 |

Sebaran per tanaman:

| Tanaman | Penyakit | Pengamatan gejala |
|---|---:|---:|
| Jagung | 5 | 16 |
| Kacang hijau | 3 | 8 |
| Kacang tanah | 4 | 18 |
| Kedelai | 15 | 68 |
| Padi | 5 | 22 |
| Ubi jalar | 4 | 21 |
| Ubi kayu | 17 | 39 |

## Layer data ternormalisasi (Langkah 2)

`getDiagnosisDataset(plantId)` sekarang mengembalikan satu objek
`DiagnosisDataset`:

```ts
interface DiagnosisDataset {
  plant: PlantSummary;
  diseases: DiagnosisDisease[];
  phaseOptions: PhaseSummary[];
  conditionOptions: ConditionGroup[];
  stats: DiagnosisDatasetStats;
}
```

Setiap penyakit membawa:

- `symptoms[]` dengan `canonical: { id, iri, label } | null`
- `riskFactors[]` dari `dipengaruhiOleh`
- `conditionGroups[]` dari `klasifikasiTurunan` faktor risiko
- `description` dari `deskripsiPenyakit`
- `severity` dari `tingkatKeparahan`

Statistik dataset per tanaman (ontology final, 29 Nov 2026):

| Tanaman | Penyakit | Pengamatan | Punya kanonik | Konsep kanonik |
|---|---:|---:|---:|---:|
| Padi | 5 | 22 | 22 | 13 |
| Kedelai | 15 | 68 | 68 | 23 |
| Jagung | 5 | 16 | 16 | 11 |
| Ubi jalar | 4 | 21 | 21 | 14 |
| Ubi kayu | 17 | 39 | 39 | 18 |
| Kacang tanah | 4 | 18 | 18 | 12 |
| Kacang hijau | 3 | 8 | 8 | 7 |

Periksa dataset tanpa mengubah kode:

```powershell
cd .\06_backend\node-api
npm run dataset:inspect -- Padi
```

Kontrak engine ada di `src/lib/reasoning/types.ts`:

- `ReasoningCandidate` - kandidat + skor + evidence
- `ReasoningEvidence` - `exact` / `canonical`
- `ScoreComponents` - `evidenceStrength`, `completeness`, `coverage`, `phase`
- `ReasoningOptions` - `topN`, `canonicalWeight`, `evidenceFloor`, `phaseIri`,
  `conditionGroups`
- `ReasoningResult` - `candidates`, `totalMatched`, `warnings`, `modelVersion`

Kosakata ontology dipusatkan di `src/config/ontology.ts`:

- **Wajib**: `TanamanPangan`, `Penyakit`, `Gejala`; `menyerangTanaman`,
  `memilikiGejala`.
- **Opsional**: `GejalaKanonik`, `Pengendalian`, `FaktorRisiko`;
  `memilikiGejalaKanonik`, `dikendalikanDengan`, `disebabkanOleh`,
  `dipengaruhiOleh`, `deskripsiPenyakit`, `tingkatKeparahan`,
  `memilikiKondisiTumbuh`, `memilikiFasePertumbuhan`, `kodeGejala`,
  `klasifikasiTurunan`.

Refactor layer data tidak mengubah skor: ketiga kasus baseline menghasilkan
skor yang sama persis seperti sebelum perubahan.

## Baseline diagnosis sebelum M5

File: `baseline/before.json`. Diambil dari API yang berjalan dengan skor lama
(`0,7 × matchRatio + 0,3 × coverage`).

| Kasus | Input | Hasil lama |
|---|---|---|
| `PADI-BLAS-01` | 3 gejala khas Blas | Blas skor 0,85 (3/6) |
| `PADI-BLAS-02` | BercakDaun milik HDB + 2 gejala khas Blas | Blas 0,5667 (2/6); HDB 0,2667 (1/9) |
| `PADI-BERCAK-01` | 1 gejala generik BercakDaun (milik HDB) | hanya HDB 0,7333 (1/9) |

### Gap yang terlihat

1. **Pencocokan masih berdasarkan ID pengamatan, bukan konsep kanonik.**
   Pada `PADI-BLAS-02`, gejala `BercakDaun` milik HDB tidak dihitung sebagai
   bukti untuk Blas, padahal keduanya terhubung ke konsep `BercakDaun`.
2. **Satu gejala generik hanya memunculkan satu penyakit.** Pada
   `PADI-BERCAK-01`, Blas/Hawar Pelepah/Kerdil juga memiliki `BercakDaun`,
   tetapi tidak muncul karena ID-nya berbeda.
3. **Tidak ada `evidence` atau `explanation`** di response.
4. **Skor belum mempertimbangkan specificitas gejala.** Gejala umum dan gejala
   khas diberi bobot sama.

## Cara menjalankan ulang

```powershell
# 1. Fuseki (hentikan dulu bila sedang jalan)
.\06_backend\scripts\load-ontology.ps1 -Reset
.\06_backend\scripts\start-fuseki.ps1

# 2. Java
cd .\06_backend\reasoning-api
.\mvnw.cmd spring-boot:run

# 3. Node
cd .\06_backend\node-api
npm run dev

# 4. Verifikasi
.\06_backend\scripts\smoke-test.ps1
```

Service yang berjalan setelah verifikasi: Fuseki (3030), Java (8082), Node (3000).

Menghentikan service:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3030,8082,3000 |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

## Engine reasoning (Langkah 3)

Engine ada di `06_backend/node-api/src/lib/reasoning/`:

- `specificity.ts` - bobot gejala khas vs umum.
- `rules.ts` - index observasi/kanonik dan `df`.
- `rule-score.ts` - kekuatan bukti dan skor aturan.
- `engine.ts` - `reason(dataset, selectedIds, options)`.
- `explain.ts` - narasi alasan.

Rumus:

```text
spec = 0.5 + 0.5 * log((N+1)/(df+1)) / log(N+1)
w    = min(0.9, bobot_dasar * spec)
evidenceStrength = 0.5*max(w) + 0.5*rata-rata(w)
score = evidenceStrength * (0.7 + 0.3*completeness) * (0.5 + 0.5*coverage) * faktor_fase
```

`coverage = matched / max(total gejala penyakit, 4)`. Penyebut minimum 4
mencegah penyakit dengan 1-2 gejala tercatat mendapat coverage 1.0.

`conditionIds` masih diterima untuk kompatibilitas endpoint, tetapi kondisi
tidak lagi menambah skor atau bukti.

Specificitas memakai `df` konsep kanonik (bukan ID pengamatan), karena
pengamatan di ontology ini spesifik per penyakit.

Contoh hasil saat ini (dari `results.json`):

| Kasus | Hasil |
|---|---|
| `PADI-BLAS-01` | Blas 0,6095; 4 kandidat |
| `PADI-HDB-01` | HDB 0,5859; kandidat lain di bawah 0,2 |
| `JAGUNG-BULAI-01` | Bulai 0,7155 |
| `KACANGTANAH-KARAT-01` | Karat 0,515 |

Temuan:

- Pencocokan kanonik membuat gejala generik milik penyakit lain tetap menjadi
  bukti untuk target, sesuai tujuan M5.
- `PADI-BLAS-01` tetap top-1 walau coverage rendah karena penalti coverage
  menjaga skor di bawah 1,0.
- Saat Java dimatikan, diagnosis tetap `200` dengan `DEGRADED`,
  `category = null`, dan warning `REASONING_UNAVAILABLE`.

Baseline sesudah engine: `baseline/after.json`.

Test: **64 test** lulus (termasuk test reasoning, kondisi lingkungan, route modul, dan client Node-Java).

## Validasi (Langkah 4)

Harness ada di folder ini:

```text
cases/manual.json     14 kasus gold
cases/ambiguous.json   8 kasus lintas-penyakit (uji pencocokan kanonik)
cases/sanity.json     53 kasus generated (regression)
cases/negative.json    5 kasus validasi/error
generate-sanity.mjs   generator sanity
run.mjs               runner + metrik + baseline
results.json          output mesin
results.md            laporan manusia
```

Menjalankan (Fuseki, Java, dan Node harus hidup):

```powershell
cd .\05_reasoning_tests
node run.mjs --perf
```

Regenerate sanity setelah ontology berubah:

```powershell
node generate-sanity.mjs --base-url http://127.0.0.1:3000 --ontology final-38578
```

Generator memilih observasi yang punya `memilikiGejalaKanonik` lebih dulu,
lalu melengkapi dengan observasi lain. Label dan jumlah gejala mengikuti
ontology yang sedang dimuat Node API, jadi jalankan setelah reload Fuseki.

Opsi lain:

```powershell
node run.mjs --no-thresholds
node run.mjs --base-url http://127.0.0.1:3000
node run.mjs --out hasil-lain
```

Hasil 7 Des 2026 (ontology `d5cf3cfa...`):

| Metrik | Baseline 0,7/0,3 | Model baru |
|---|---:|---:|
| Top-1 fokus (gold + ambiguous) | 0,636 | **0,864** |
| Top-3 fokus | 0,909 | **1,000** |
| MRR fokus | 0,750 | **0,924** |
| Top-1 ambiguous | 0,000 | **0,625** |
| Top-3 ambiguous | 0,750 | **1,000** |
| Top-1 gold | 1,000 | 1,000 |
| Top-1 sanity | 1,000 | 1,000 |
| Negative tests | - | 5/5 lulus |

Kasus ambiguous yang belum top-1 tetap masuk top-3; detail per kasus ada di
`results.md`.

Catatan penting:

- Kasus `gold` masih di-seed dari ontology (`source: ontology-temporary`,
  `verified: false`). Verifikasi halaman DOC002 sebelum mengklaim akurasi
  independen.
- Kasus `sanity` dibuat dari gejala penyakit itu sendiri; hanya regression.
- Kasus `ambiguous` sengaja mencampur gejala generik milik penyakit lain;
  inilah yang membedakan model lama (0% top-1) dari model baru (62,5% top-1).
- Baseline dihitung ulang pada kasus yang sama, bukan dari `before.json`.
- UI mengirim ID **konsep kanonik**; kasus `gold`/`ambiguous`/`sanity` tetap
  memakai ID observasi untuk menguji exact-match. Evaluasi dengan pemetaan
  observasi → kanonik (input seperti UI) menghasilkan top-1 fokus **0,864**,
  top-3 **1,000**, dan MRR **0,924** pada ontology `d5cf3cfa...`.

## Dokumentasi M5

- Metode, arsitektur, rumus, dan validasi: `../08_documentation/reasoning.md`
- Skenario demo + perintah: `../08_documentation/demo-m5.md`

## Integrasi M6

- Kontrak Node ↔ Java: `../08_documentation/node-java-contract.md`
- Runbook operasional: `../08_documentation/node-java-runbook.md`
- Test integrasi: `../06_backend/scripts/integration-test.ps1`

## Selanjutnya

- [x] Layer data: `memilikiGejalaKanonik`, `dipengaruhiOleh`,
      `deskripsiPenyakit`, `tingkatKeparahan` di `knowledge.service.ts`.
- [x] Engine reasoning: aturan gejala + skor bukti + specificitas.
- [x] Penjelasan: `evidence` dan `explanation`.
- [x] Validasi: kasus gold/ambiguous/sanity/negative + metrik + baseline.
- [x] Dokumentasi dan demo M5 (Langkah 5).
- [x] Integrasi Node–Java M6: kontrak, health checksum, request id, integration test.

Catatan: kasus uji sudah ditandai `"ontology": "final-38578"` dan sanity
diregenerasi dari ontology 38.578 triple. Jalankan ulang `generate-sanity.mjs`
dan `run.mjs` setiap kali ontology dimuat ulang agar ID observasi, penanda
ontology, dan `results.json` tetap sinkron.
