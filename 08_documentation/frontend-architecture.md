# TaniCare Frontend Architecture

## Stack

- React 19
- Vite 6
- TypeScript
- React Router 6
- Tailwind CSS 3 + CSS design tokens
- Lucide React untuk ikon
- Vitest + React Testing Library

Frontend hanya berkomunikasi dengan Node/Express `:3000`. Java `:8082` dan
Fuseki `:3030` adalah internal backend.

## Struktur folder

```text
07_frontend/
  src/
    components/
      common/        Button, Badge, Spinner, EmptyState, ErrorState,
                     PageHeader, SectionHeading, Breadcrumb, SearchInput,
                     Pagination, Stepper, ConfidenceMeter, Logo
      layout/        Navbar, Footer
      knowledge-base/DiseaseCard
    context/         DiagnosisContext
    layouts/         PublicLayout, AppShell
    pages/           HomePage, DiagnosisPage, DiagnosisResultPage,
                     KnowledgeBasePage, DiseaseDetailPage, NotFoundPage
    services/api/    client, plants, symptoms, diagnosis, diseases, health
    styles/          index.css (Tailwind + design tokens)
    test/            setup
    types/           api.ts
    utils/           apiError.ts, format.ts
  DESIGN.md
  .env.example
```

## Routing

| Path | Layout | Halaman |
|---|---|---|
| `/` | PublicLayout | Home |
| `/diagnosis` | AppShell | Wizard diagnosis (input) |
| `/diagnosis/result` | AppShell | Hasil diagnosis |
| `/identifikasi-patogen` | AppShell | Input identifikasi patogen |
| `/identifikasi-patogen/result` | AppShell | Hasil identifikasi patogen |
| `/rekomendasi-varietas` | AppShell | Input rekomendasi varietas |
| `/rekomendasi-varietas/result` | AppShell | Hasil rekomendasi varietas |
| `/kerentanan-fase` | AppShell | Input kerentanan fase |
| `/kerentanan-fase/result` | AppShell | Hasil kerentanan fase |
| `/rekomendasi-pengendalian` | AppShell | Input rekomendasi pengendalian |
| `/rekomendasi-pengendalian/result` | AppShell | Hasil rekomendasi pengendalian |
| `/knowledge-base` | PublicLayout | Katalog penyakit |
| `/knowledge-base/:id` | PublicLayout | Detail penyakit |
| `*` | PublicLayout | NotFound |

`ScrollToTop` menangani scroll dan hash (`/#tentang`).

## Pola input → hasil

Semua modul memakai urutan yang sama seperti M1:

1. Halaman input hanya berisi form pemilihan dan tombol **Lihat hasil**.
2. Halaman result memanggil endpoint hasil, menampilkan output, dan punya
   tombol **Ubah input**.
3. Input dibawa lewat query string, sehingga refresh/deep link tetap bekerja
   dan pilihan sebelumnya bisa dipulihkan saat kembali ke form.
4. Setiap input memakai `FieldLabel` dengan badge **Wajib** atau **Opsional**,
   dan form menampilkan `FormLegend` di atasnya.

Status input yang berlaku:

| Modul | Wajib | Opsional |
|---|---|---|
| M1 | tanaman, gejala (min. 1) | varietas, jumlah kandidat |
| M2 | penyakit | tanaman (filter) |
| M3 | tanaman | varietas pembanding, kuesioner lingkungan, praktik budidaya |
| M4 | tanaman, fase | — |
| M5 | penyakit | tanaman (filter) |

## Alur data

```text
Page
  → service (plants/symptoms/diagnosis/diseases)
  → apiRequest (fetch, timeout, envelope parsing, error mapping)
  → Node API :3000
  → Fuseki/Java (internal)
```

Tidak ada fetch langsung ke Fuseki, tidak ada mock data untuk fitur utama.
Jika backend gagal, UI menampilkan `ErrorState` dengan tombol coba lagi.

## State diagnosis

`DiagnosisContext` menyimpan:

- tanaman terpilih
- varietas terpilih (opsional)
- gejala terpilih
- `topN`
- hasil diagnosis terakhir

State dipersist ke `sessionStorage` dengan key `tanicare.diagnosis.v1`.
Halaman hasil membaca state ini; direct URL tanpa state menampilkan empty state.
Tombol “Ubah data” kembali ke wizard dengan state utuh; “Diagnosis tanaman lain”
mereset state.

## Service layer

- `client.ts`: base URL dari `VITE_API_BASE_URL`, timeout 15 detik,
  `AbortController`, validasi envelope, `ApiError`.
- `plants.ts`: `listPlants`, `getPlant`.
- `symptoms.ts`: `listSymptoms(plantId)`.
- `diagnosis.ts`: `submitDiagnosis`.
- `diseases.ts`: `listDiseases`, `getDisease`.
- `health.ts`: readiness check (tersedia untuk pengembangan).

## Error handling

`friendlyApiError` memetakan kode backend:

- `NETWORK_ERROR`, `REQUEST_TIMEOUT`
- `FUSEKI_UNAVAILABLE`, `REASONING_UNAVAILABLE`, `DEPENDENCY_UNAVAILABLE`
- `ONTOLOGY_MISMATCH`
- `INVALID_REQUEST`, `NOT_FOUND`, `INVALID_RESPONSE`

Pesan pengguna tidak menampilkan stack trace atau detail internal.

## Design system

Token utama mengikuti DESIGN.md:

- Canvas `#F6F5ED`, surface `#FFFFFF`, border `#E5E9E5`
- Primary `#003421`, primary container `#174B35`
- Secondary `#156C43`, accent `#A8C9A5`
- Warning `#C2410C`
- Heading Plus Jakarta Sans; body Inter
- Target sentuh minimum 48px

Komponen memakai radius 1rem/1.5rem, border tipis, dan shadow minimal.
Hasil diagnosis menampilkan hitungan bukti aturan (gejala terpilih yang
dijelaskan, gejala penyakit yang cocok, aturan yang menyala), bukan persentase
atau label keyakinan.

Halaman hasil juga menampilkan card **“Faktor risiko & pemicu”** dari field
`riskFactors` pada kandidat diagnosis. Faktor risiko hanya untuk konteks dan
tidak mengubah ranking.

## Batasan yang disengaja

- Wizard diagnosis: tanaman, varietas opsional, gejala, lalu konfirmasi.
  Tidak ada input fase pertumbuhan di UI.
- M3 memakai kuesioner lingkungan dan praktik budidaya. Pilihan lingkungan
  berasal dari `/api/conditions/options`; praktik berasal dari
  `/api/practices?plantId=`. Lingkungan memengaruhi peringkat lewat penyakit
  risiko, sedangkan praktik ditampilkan sebagai konteks. Hasil M3 menampilkan
  penjelasan per kelompok lingkungan (`explanation`, `riskDiseases`,
  `varietyImpact`, `rules`) dan alasan per varietas
  (`recommendationReasons` + detail bukti). Label aturan SWRL dipakai sebagai
  provenance, bukan sebagai teks naratif dari reasoner.
- M1 tidak memakai kondisi lingkungan; kondisi lingkungan hanya ada di M3.
- Tidak ada filter tipe patogen di katalog karena list endpoint tidak membawa
  field tersebut.
- Tidak ada foto penyakit; UI memakai ilustrasi/gradient dan data tekstual.
