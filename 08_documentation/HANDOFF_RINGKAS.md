# Ringkasan Handoff — TaniCare (2 halaman)

> Versi ringkas untuk sidang/demo. Versi lengkap: `08_documentation/HANDOFF_BELAJAR.md`.
> Status: 13 Desember 2026, rilis `v1.1.0`, ontology 44.521 triple.

## 1. Apa yang dibangun

Sistem pakar diagnosis penyakit **7 tanaman pangan** (padi, jagung, kedelai, ubi
jalar, ubi kayu, kacang tanah, kacang hijau) berbasis **ontology OWL 2 + SWRL +
SPARQL**, dengan lima modul:

| Modul | Fungsi |
|---|---|
| M1 | Diagnosis dari gejala (skor `rule-match-v2`) |
| M2 | Identifikasi patogen (profil terverifikasi + bukti) |
| M3 | Rekomendasi varietas + kecocokan lingkungan |
| M4 | Kerentanan penyakit per fase tumbuh |
| M5 | Rekomendasi pengendalian |

## 2. Arsitektur

```text
React (Vite) -> Node API (Express) -> Fuseki (SPARQL) + Java API (Openllet)
                     ^
                     +-- ontology_md_inferred.ttl (44.521 triple, 1 file untuk semua)
```

- Satu-satunya service publik: `kbr-node-api`.
- Fuseki dan Java internal (ingress internal, akses publik 404).
- Deploy: GitHub Actions (tag `v*`) → ACR → Azure Container Apps + Static Web App.

## 3. Angka kunci (siap disebut)

| Item | Nilai |
|---|---|
| Ontology final | 44.521 triple, versi 1.1.0, checksum `00d133a0…` |
| Struktur runtime | 159 kelas, 2.698 individual, 52 object property, 55 data property |
| Cakupan domain | 7 tanaman, 53 penyakit, 79 varietas, 192 pengamatan gejala kanonik |
| Kategori penyakit (Openllet) | Jamur 34, Bakteri 7, Virus 10, Oomycete 1, Fitoplasma 1, Nematoda 0; unclassified 0 |
| SWRL | 37 aturan; 25 menghasilkan fakta; 12 `inactive-no-data` |
| Profil patogen | 64/64 terverifikasi, 0 gap |
| Relasi varietas | 87 relasi; 72 `ok`, 15 `ok-list`, 0 tanpa bukti |
| Cakupan varietas | 17 dari 53 kombinasi punya data; 36 gap `sumber belum ditemukan` |
| HPP `needs_review` | 4 baris |
| Test | knowledge 156 (8 skip), ontology 165 (1 skip), Node 80, frontend 33, Java 4 |

## 4. Evaluasi diagnosis (sebut versinya!)

Artefak **38.578 triple** (`d5cf3cfa…`, 6 Desember 2026), bukan ontology final:

| Metrik | Baseline | `rule-match-v2` | Ambang |
|---|---:|---:|---:|
| Top-1 fokus (22) | 0,636 | 0,864 | ≥ 0,70 |
| Top-3 fokus | 0,909 | 1,000 | ≥ 0,90 |
| MRR fokus | 0,750 | 0,924 | ≥ 0,80 |
| Top-1 ambiguous (8) | 0,000 | 0,625 | ≥ 0,50 |

Tiga kasus masih peringkat 2/3/2 (Bulai Jagung, HDB Padi, Karat Daun Kacang
Tanah) dan semuanya masih top-3. Kasus `gold` di-seed dari ontology → belum
akurasi klinis.

## 5. Alur demo 5 menit

1. Buka frontend: `https://purple-field-037c13200.6.azurestaticapps.net`.
2. Tunjukkan `/api/health/ontology`: checksum `00d133a0…` sama di file & Java,
   Fuseki 44.521 triple.
3. M1: pilih Jagung + gejala → tunjukkan kandidat, skor, bukti, dan penjelasan.
4. M2: buka detail patogen → tunjukkan taksonomi + sumber.
5. M3: pilih Padi + penyakit → tunjukkan varietas + badge cakupan data.
6. M4/M5: fase rentan dan pengendalian.
7. Tutup dengan batasan: gap data ditandai, evaluasi masih pada 38.578 triple.

## 6. Keputusan yang paling sering ditanya

| Pertanyaan penguji | Jawaban singkat |
|---|---|
| Kenapa SWRL tidak dipanggil runtime? | Opsi B: SWRL dijalankan saat build, runtime pakai query mentah → cepat & deterministik |
| Kenapa kategori tidak di-assert? | Kategori diturunkan dari patogen via `owl:equivalentClass`; kalau di-assert bisa "dikarang" |
| Kenapa M2 tidak menautkan varietas? | Varietas relevan di M3; M2 fokus patogen + pengendalian |
| Apa yang terjadi jika Java mati? | Diagnosis tetap 200 `DEGRADED`, kategori `null` |
| Jika Fuseki mati? | `503 FUSEKI_UNAVAILABLE` |
| Kenapa checksum dicek? | Memastikan file, Java, dan Fuseki memakai ontology yang sama |
| Kenapa LF dikunci? | Windows/Linux harus menghasilkan byte & checksum identik |
| Kenapa Java 4 GiB? | Memuat + klasifikasi 44.521 triple butuh memori; 2 GiB OOM |

## 7. Batasan (sebut sendiri, jangan ditanya)

- Cakupan varietas 17/53; 36 gap ditandai `sumber belum ditemukan`.
- 4 baris HPP `needs_review`; 12 aturan SWRL belum aktif.
- Evaluasi belum diulang pada ontology final 44.521.
- Auth belum aktif (503); Postgres siap tapi dimatikan.
- Single region, tanpa HA; belum ada budget/readiness alert.

## 8. Perintah darurat saat demo

```powershell
# cek produksi
curl https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/ready

# kalau Java/Fuseki restart, tunggu readiness (Java ±5-8 menit)
# kalau perlu rollback image:
az containerapp update -n kbr-node-api -g rg-kbr --image kbrregistry.azurecr.io/node-api:62f733dc2b4cedf435132cd586aa30f5b5363474
```
