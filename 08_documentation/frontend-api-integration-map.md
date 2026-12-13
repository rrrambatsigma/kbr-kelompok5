# TaniCare Frontend - Backend Integration Map

Dokumen ini mencatat endpoint aktual yang dipakai frontend. Sumber kebenaran
adalah route/service Node/Express di `06_backend/node-api`; frontend **tidak**
memanggil Java atau Fuseki secara langsung.

Base URL frontend:

```text
VITE_API_BASE_URL=http://localhost:3000
```

## Ringkasan endpoint

| Fitur UI | Endpoint | Method | Status | Dipakai di |
|---|---|---|---|---|
| Daftar tanaman | `/api/plants` | GET | Available | Home, Diagnosis |
| Detail tanaman | `/api/plants/:id` | GET | Available | Belum dipakai UI |
| Daftar gejala per tanaman | `/api/symptoms?plantId=` | GET | Available | Diagnosis |
| Daftar fase per tanaman | `/api/phases?plantId=` | GET | Available | Modul M4 |
| Pilihan kuesioner lingkungan | `/api/conditions/options` | GET | Available | Modul M3 |
| Kondisi lingkungan per tanaman | `/api/conditions?plantId=` | GET | Available | Modul M3 |
| Praktik budidaya per tanaman | `/api/practices?plantId=` | GET | Available | Modul M3 |
| Diagnosis | `/api/modules/diagnosis` | POST | Available | Diagnosis (alias lama `/api/diagnosis`) |
| Identifikasi Patogen | `/api/modules/identifikasi-patogen` | GET | Available | Modul M2 |
| Rekomendasi Varietas | `/api/modules/rekomendasi-varietas` | POST | Available | Modul M3 |
| Kerentanan Fase | `/api/modules/kerentanan-fase` | GET | Available | Modul M4 |
| Rekomendasi Pengendalian | `/api/modules/rekomendasi-pengendalian` | GET | Available | Modul M5 |
| Eksplorasi Penyakit | `/api/diseases/:id` + `/api/modules/identifikasi-patogen` | GET | Available | Katalog & detail penyakit + patogen |
| Daftar penyakit | `/api/diseases` | GET | Available | Home, Knowledge Base |
| Detail penyakit | `/api/diseases/:id` | GET | Available | Disease Detail, Result |
| Rekomendasi SWRL | `/api/diseases/:id/recommendations` | GET | Available | Disease Detail |
| Statistik knowledge | `/api/knowledge/stats` | GET | Available | Home |
| Health readiness | `/api/health/ready` | GET | Available | Tidak dipakai rutin |
| Health ontology | `/api/health/ontology` | GET | Available | Tidak dipakai rutin |
| Reasoning status (Java) | `/api/reasoning/status` | GET | Available | Internal Node |

## Kontrak yang dipakai

### `GET /api/plants`

Response item:

```json
{
  "id": "Padi",
  "iri": "http://kbr.kelompok5.org/penyakit-tanaman-pangan#Padi",
  "label": "Padi",
  "scientificName": null,
  "diseaseCount": 5,
  "growthConditions": [
    { "id": "KondisiCurahHujanTinggi", "iri": "http://.../KondisiCurahHujanTinggi", "label": "Curah hujan tinggi" }
  ]
}
```

Catatan: `scientificName` bisa `null`; UI menampilkan “Nama ilmiah belum
tersedia”, bukan mengarang.

### `GET /api/symptoms?plantId=Padi`

Response item:

```json
{
  "id": "BercakDaun",
  "iri": "http://.../BercakDaun",
  "label": "Bercak daun",
  "partId": "Daun",
  "partLabel": "Daun",
  "code": "BercakDaun",
  "definition": "Bercak atau noda berwarna berbeda pada daun, bisa kecil, bulat, atau tidak beraturan.",
  "isGeneric": false,
  "observationCount": 21,
  "diseaseCount": 8
}
```

`partId`/`partLabel` bisa `null`; `isGeneric = true` menandai bagian
`TidakSpesifik` dan UI memakai kelompok “Gejala umum”. `definition` adalah
penjelasan singkat gejala kanonik dan dipakai juga oleh pencarian di UI.

### `GET /api/phases`

Query `plantId` opsional:

```http
GET /api/phases?plantId=Padi
```

Item:

```json
{
  "id": "FaseAnakan",
  "iri": "http://.../FaseAnakan",
  "label": "Fase Anakan",
  "diseaseCount": 1
}
```

Endpoint selalu mengembalikan 6 kelas fase:
`FasePembibitan`, `FaseVegetatif`, `FaseAnakan`, `FaseGeneratif`,
`FasePemasakan`, `FasePanen`. `diseaseCount` bisa `0`; fase tetap bisa
dipilih dan diagnosis tidak error.

### `POST /api/diagnosis`

Request:

```json
{
  "plantId": "Padi",
  "varietyId": "VarietasBondoyudo",
  "symptomIds": ["BercakDaun"],
  "topN": 5
}
```

UI diagnosis tidak mengirim `phaseId` dan tidak menampilkan input fase.
Backend masih menerima `phaseId` untuk kompatibilitas kontrak lama, tetapi
tidak dipakai wizard. `conditionIds` juga masih diterima untuk kompatibilitas,
tetapi tidak dipakai UI dan tidak memengaruhi skor diagnosis.

Response `data` (disederhanakan):

```json
{
  "input": {
    "plantId": "Padi",
    "plantLabel": "Padi",
    "phaseId": "FaseAnakan",
    "phaseIri": "http://.../FaseAnakan",
    "phaseLabel": "Fase Anakan",
    "symptomIds": ["..."],
    "symptoms": [{ "id": "...", "label": "...", "definition": "..." }],
    "topN": 5
  },
  "candidates": [
    {
      "diseaseId": "PenyakitBlasPadi",
      "label": "Penyakit Blas",
      "score": 0.6038,
      "category": "PenyakitJamur",
      "phaseMatch": "match",
      "matchedCount": 3,
      "selectedCount": 3,
      "totalSymptoms": 6,
      "matchedSymptoms": [],
      "unmatchedSelectedSymptoms": [],
      "evidence": [],
      "explanation": "3 gejala cocok persis...",
      "scoreComponents": {
        "evidenceStrength": 0.8051,
        "completeness": 1,
        "coverage": 0.5,
        "phase": 1.05
      },
      "controls": [],
      "riskFactors": [
        {
          "id": "KondisiMusimHujan",
          "iri": "http://.../KondisiMusimHujan",
          "label": "Musim hujan"
        }
      ]
    }
  ],
  "reasoning": {
    "status": "UP",
    "modelVersion": "rule-match-v2",
    "ontologyVersion": "bbf9c78eca83",
    "checksum": "..."
  },
  "warnings": [],
  "message": "..."
}
```

Setiap kandidat membawa `riskFactors[]` dari relasi `dipengaruhiOleh`.
`conditionIds` yang masih dikirim tidak dicocokkan ke skor; kondisi hanya
disimpan sebagai konteks input.

### `GET /api/diseases`

Item:

```json
{
  "id": "PenyakitBlasPadi",
  "label": "Penyakit Blas",
  "plantId": "Padi",
  "plantLabel": "Padi",
  "symptomCount": 3,
  "severity": "Kehilangan hasil mencapai 57% (Semangun 1991)."
}
```

### `GET /api/diseases/:id`

Field yang tersedia:

- `symptoms[]` + `partId`/`partLabel` + `code`/`definition`/`isGeneric`
- `controls[]` + `description`
- `pathogens[]` + `scientificName`
- `parts[]`, `phases[]`
- `riskFactors[]` + `category`, `description`, dan `evidence`
  (`quote`/`source`/`locator`/`quality`)
- `severity` dan `plantGrowthConditions[]`

Field yang **tidak** tersedia di endpoint ini:

- gambar penyakit
- kategori patogen di list

UI hanya menampilkan field yang ada.

### `GET /api/conditions?plantId=Padi`

Item:

```json
{
  "id": "Musim hujan",
  "label": "Musim hujan",
  "kind": "risk",
  "diseaseCount": 2
}
```

`kind = "growth"` berasal dari `memilikiKondisiTumbuh` tanaman;
`kind = "risk"` berasal dari `klasifikasiTurunan` faktor `dipengaruhiOleh`.

### `GET /api/conditions/options`

Pilihan kuesioner lingkungan M3, dikelompokkan per dimensi:

```json
{
  "count": 5,
  "items": [
    {
      "key": "curahHujan",
      "label": "Curah hujan",
      "options": [
        {
          "id": "KondisiCurahHujanTinggi",
          "iri": "http://.../KondisiCurahHujanTinggi",
          "label": "Curah hujan tinggi"
        }
      ]
    }
  ]
}
```

Label dan IRI dibaca dari ontology; frontend tidak mengarang pilihan.

### `GET /api/practices?plantId=Padi`

Mengembalikan kelas praktik dari `memilikiPraktikAnjuran`. Item memiliki
`isInput: true` untuk subtree `Pupuk` (mis. Urea, NPK, KCl); frontend M3
menyaring item tersebut dan hanya menampilkan praktik budidaya sebagai
pertanyaan ya/tidak.

### `POST /api/modules/rekomendasi-varietas`

Body: `plantId` wajib; `conditionIds` dan `practiceIds` opsional. Response
memuat `environmentAssessment[]`, `environmentRisk[]`, `varieties[]`, dan
`summary`.

Setiap item `environmentAssessment[]` memiliki `status`, `selected`,
`suitable`, `riskDiseases[]`, `varietyImpact`, `explanation`, dan `rules[]`.
`explanation` disusun backend dari data ontology; `rules[]` menunjuk label
SWRL (`RuleRisikoLingkungan`, `RuleRekomendasiVarietasTahan`) sebagai dasar.
Setiap varietas memiliki `recommendationReasons[]` dan `evidence[]` untuk
bagian “Mengapa direkomendasikan” dan “Detail & sumber”.

### `GET /api/diseases/:id/recommendations`

Rekomendasi turunan SWRL dari individu demo `Diagnosis<Disease>`:
`varieties[]`, `relatedDiseases[]`, `controls[]`, serta `available` dan
`diagnosisLabel`. Sifatnya demo/ontology, bukan rekomendasi personal.

### `GET /api/knowledge/stats`

Statistik global: `plants`, `diseases`, `symptomObservations`,
`canonicalConcepts`, `controls`, `varieties`, `phases`, `swrlRules`, dan
`triples`.

## Gap backend

| Kebutuhan UI | Status | Catatan |
|---|---|---|
| Varietas | Didukung | `GET /api/varieties?plantId=...` |
| Fase pertumbuhan sebagai pilihan | Didukung backend | Dipakai modul M4; wizard diagnosis tidak menampilkan input fase |
| Daftar bagian tanaman global | Missing | Bagian hanya tersedia per penyakit/gejala |
| Kuesioner lingkungan M3 | Didukung | `GET /api/conditions/options`; `conditionIds` memengaruhi peringkat lewat penyakit risiko |
| Praktik budidaya M3 | Didukung | `GET /api/practices?plantId=`; praktik sebagai konteks, belum mengubah peringkat |
| Filter tipe patogen di katalog | Missing | List penyakit tidak membawa tipe patogen |
| Foto penyakit | Missing | Tidak ada field gambar |
| Tingkat risiko/severity | Didukung | `severity` dikirim di list dan detail |
| Skor probabilistik | Tidak dipakai | UI menampilkan hitungan bukti aturan, bukan persentase |

Frontend tidak membuat endpoint atau data pengganti untuk gap di atas.
Jika fitur ini dibutuhkan, backend harus ditambah terlebih dahulu.

## CORS dan port

- Frontend dev: `http://localhost:5173`
- Backend Node: `http://localhost:3000`
- Java internal: `http://127.0.0.1:8082`
- Node `FRONTEND_URL` default `http://localhost:5173`

Gunakan `localhost` untuk frontend, bukan `127.0.0.1`, agar origin CORS cocok
dengan default backend.
