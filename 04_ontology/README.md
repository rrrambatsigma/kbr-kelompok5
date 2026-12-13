# Ontologi OWL 2 — Penyakit Tanaman Pangan Indonesia

Folder ini membangun ontologi OWL 2 berbahasa Indonesia untuk **tujuh tanaman
pangan** dari knowledge tables terkurasi di `03_knowledge_tables/`. TBox
didefinisikan di `kb/tbox.ttl` (dan `kb/tbox_md.ttl` untuk properti enrichment);
`tbox.py` hanya loader/derivasi. ABox dibangkitkan oleh `build_ontology.py`
dari DOC002 + DOC005, lalu divalidasi sebelum artefak ditulis.

Cakupan tanaman: **Padi, Kedelai, Jagung, Ubi Jalar, Ubi Kayu, Kacang Tanah,
Kacang Hijau**. Tanaman di luar cakupan tidak dibuat sebagai individu.

## Artefak dan angka saat ini

| Artefak | Isi |
|---|---|
| `ontology.ttl` | Turtle kanonik, **26.822 triple**, **1.660 individu** |
| `ontology.owl` | RDF/XML kanonik untuk Protégé dan owlready2 |
| `extraction_report.json` | Ringkasan build, tautan, dan data quality |
| `ontology_md.ttl` | Kanonik + enrichment + SWRL, **38.455 triple** |
| `ontology_md.owl` | RDF/XML hasil enrichment + SWRL |
| `ontology_md.rdf` | RDF/XML untuk permintaan ekstensi `.rdf` (graf sama dengan `.owl`) |
| `ontology_md_inferred.ttl` | Asserted + hasil Pellet, **44.142 triple** |
| `swrl_rules.ttl` | 37 aturan SWRL yang digabung ke `ontology_md` |
| `extraction_report_md.json` | Ringkasan build enrichment |
| `kb/*.ttl` | Katalog RDF: definisi, mapping, entity definitions |
| `kb/shapes.ttl` | Bentuk SHACL untuk header, penyakit, bukti, dan anotasi kelas |
| `demo_cases.ttl` | Kasus demo diagnosis (input SWRL) |

Ringkasan kanonik:

- **147 kelas bernama**, **47 object property** PTP, **55 data property**.
- **7 tanaman**, **53 penyakit**, **78 tautan penyakit-patogen**.
- **192 pengamatan gejala kanonik**, **0 belum dipetakan**.
- **257 baris pengendalian disease-scope + 45 baris chapter-scope**.
- **79 varietas**, **119 tautan fase pertumbuhan**.
- **3 observasi lingkungan numerik** dan **7 kondisi kualitatif**.
- **21 observasi gejala generik** memakai bagian `TidakSpesifik`.

Hasil inferensi Pellet: **PenyakitJamur 34**, **PenyakitBakteri 7**,
**PenyakitVirus 10**, **PenyakitOomycete 3**, **PenyakitFitoplasma 1**,
**PenyakitNematoda 0**. Kelas kategori penyakit tidak pernah di-assert
eksplisit; seluruhnya muncul dari `owl:equivalentClass`.

## Header dan pertanyaan kompetensi

Header `owl:Ontology` memuat `owl:versionIRI`
`http://kbr.kelompok5.org/penyakit-tanaman-pangan/1.1.0`, `owl:versionInfo`
`1.1.0`, `dcterms:creator`, `dcterms:created` (2026-10-31), `dcterms:modified`
(2026-12-11), dan `dcterms:rights`. Lisensi belum ditetapkan, jadi tidak ada
klaim lisensi yang ditulis.

Sembilan pertanyaan kompetensi ditautkan lewat properti anotasi
`kbr:competencyQuestion` dan mencakup: penyakit per tanaman, patogen dan
kelompoknya, gejala dan bagian tanaman, fase pertumbuhan, pengendalian,
varietas tahan/rentan, faktor risiko, kelengkapan bukti, serta diagnosis dari
kombinasi observasi. Bentuk SHACL di `kb/shapes.ttl` memvalidasi header,
penyakit, node bukti, dan anotasi kelas pada `ontology_md_inferred.ttl`.

## Cara menjalankan

```powershell
pip install -r 04_ontology/requirements.txt
python 02_extraction/build_doc005_chunks.py
python 03_knowledge_tables/src/build_source_gap_audit.py
python 03_knowledge_tables/src/build_external_env_facts.py
python 03_knowledge_tables/src/build_coverage_matrix.py
python 04_ontology/build_ontology.py
python 03_knowledge_tables/src/build_enrichment_facts.py
python 03_knowledge_tables/src/build_descriptions.py
python 03_knowledge_tables/src/build_external_controls.py
python 04_ontology/build_ontology_md.py
python 04_ontology/materialize_inferred.py
python 03_knowledge_tables/src/build_kb_completeness_report.py
python 03_knowledge_tables/src/build_mapping_triage.py
cd 04_ontology
python -m unittest discover -s tests -p "test_*.py"
```

Test saat ini: **165 test** (kanonik + enrichment + SWRL + reasoning Pellet),
termasuk reasoning **Pellet** lewat owlready2. Bila Java tidak tersedia, test
reasoning di-skip. Helper `reasoner_utils.py` menyiapkan Jena ARQ 2.10.0 yang
kompatibel dengan Java 21; gunakan `KBR_REASONER=hermit` untuk beralih ke HermiT.

> **Peringatan:** `build_ontology.py` menimpa `ontology.ttl` dan `ontology.owl`.
> Suntingan manual di Protégé akan hilang. Untuk enrichment, bangun ulang
> `ontology_md.ttl`/`ontology_md.owl`/`ontology_md.rdf` saja.

## Namespace dan kebijakan IRI

| Namespace | IRI | Dipakai untuk |
|---|---|---|
| `ptp:` | `http://kbr.kelompok5.org/penyakit-tanaman-pangan#` | kelas, properti, individu |
| ontologi | `http://kbr.kelompok5.org/penyakit-tanaman-pangan` | header `owl:Ontology` |
| `prov:` | `http://www.w3.org/ns/prov#` | `prov:wasDerivedFrom` |

Local name wajib PascalCase/ASCII, tanpa spasi, underscore, hash, UUID, atau ID
mentah. Label manusiawi memakai `rdfs:label`, `skos:prefLabel`, dan
`skos:altLabel` bila relevan.

- **Tanaman**: `Padi`, `Kedelai`, `Jagung`, `UbiJalar`, `UbiKayu`,
  `KacangTanah`, `KacangHijau`.
- **Penyakit**: `pascal(nama + konteks tanaman/bagian)`; duplikat nama
  disambiguasi dengan konteks, mis. `AntraknosaUbiKayuBatang` dan
  `AntraknosaUbiKayuDaun`. Suffix angka hanya dipakai bila basis nama benar-benar
  sama.
- **Patogen**: `pascal(nama ilmiah)`; tabrakan nama diberi suffix angka.
  Bila satu nama ilmiah punya taxon berbeda antardokumen, taxon yang lebih
  spesifik dipilih (mis. `Peronospora manshurica` → oomycete, bukan jamur).
- **Varietas**: `Varietas` + pascal(nama), mis. `VarietasTukadUnda`.
- **Fase**: individu spesifik, mis. `FaseAnakanTanaman`, `FaseMatangSusu`,
  `FaseVegetatifUmum`; kelasnya `FaseAnakan`, `FasePemasakan`, `FaseVegetatif`.
- **Gejala**: pengamatan adalah individu dari subclass `Gejala*`; konsep
  kanonik adalah individu `GejalaKanonik` (28 konsep).
- **Pengendalian**: aksi kanonik adalah individu dari subclass `Pengendalian*`
  (48 aksi kanonik).
- **Observasi eksternal**: ID semantik, mis.
  `SuhuPadaHawarDaunBakteriUbiKayu` dan
  `BuktiSuhuPadaHawarDaunBakteriUbiKayu`; `obs_id` di CSV tetap dipakai sebagai
  kunci provenance, bukan sebagai local name ontology.

Semua literal teks memakai tag `@id`; nilai numerik memakai `xsd:decimal` atau
`xsd:integer`. Tidak ada literal kosong: properti tidak ditulis bila data tidak
tersedia di sumber.

## Desain TBox

### Domain dan disjointness

`TOP_DOMAINS` berisi 15 domain utama dan dipasangkan `owl:disjointWith` dua arah:
`TanamanPangan`, `Penyakit`, `Gejala`, `GejalaKanonik`, `Patogen`,
`BagianTanaman`, `Pengendalian`, `FaktorRisiko`, `Referensi`, `Varietas`,
`FasePertumbuhan`, `Observasi`, `Diagnosis`, `RekomendasiPengendalian`, dan
`BuktiSumber`.

`owl:AllDisjointClasses` dipakai untuk kelompok eksklusif:

- `Serealia`, `Legum`, `UmbiUmbian`;
- tujuh kelas patogen utama;
- enam kategori pengendalian;
- `FaktorLingkungan`, `FaktorBudidaya`, `FaktorLahan`;
- tujuh kategori fase;
- `VarietasUnggul`, `VarietasLokal`;
- empat subclass `Referensi`.

Kelas bagian gejala **tidak** di-disjoint karena satu pengamatan dapat
menyebut lebih dari satu bagian tanaman. Kategori penyakit juga **tidak**
di-disjoint karena satu penyakit dapat memiliki lebih dari satu kelompok
patogen.

### Pola kelas dan individu

- Spesifik tanaman adalah individu dari kelas nominal `Serealia`, `Legum`,
  atau `UmbiUmbian` (`owl:oneOf`).
- Penyakit spesifik adalah individu `Penyakit`. Kategori seperti
  `PenyakitJamur` adalah kelas hasil inferensi dari
  `Penyakit ⊓ (disebabkanOleh some Jamur)`.
- Pengamatan gejala adalah individu `Gejala*`. Pengamatan yang berhasil
  dinormalisasi dihubungkan ke satu `GejalaKanonik` lewat
  `memilikiGejalaKanonik`; sisanya tetap sebagai pengamatan belum dipetakan.
- Aksi pengendalian adalah individu dari subclass `Pengendalian*`.
- Setiap pernyataan sumber dapat memiliki node `BuktiSumber` dengan
  `kutipanSumber`, `kutipanNormalisasi`, `dokumenSumber`, `halamanSumber`,
  `idChunkSumber`, dan `prov:wasDerivedFrom` ke `BukuDOC002`/`BukuDOC005`.

### Profil SROIQ(D)

| Huruf | Axiom | Implementasi |
|---|---|---|
| **S** | Transitive role & role hierarchy | `bagianDari` transitive (`Daun → Pucuk → Batang`); `dikendalikanDengan`, `pengendalianUmum`, `merekomendasikanPengendalian` ⊑ `berkaitanPengendalian` |
| **R** | Property chain | `memilikiGejala ∘ terdapatPada ⊑ menyerangBagian` |
| **O** | Nominal | `Serealia ≡ {Padi, Jagung}`, `Legum ≡ {Kedelai, KacangTanah, KacangHijau}`, `UmbiUmbian ≡ {UbiKayu, UbiJalar}` |
| **I** | Inverse | 8 pasang `owl:inverseOf` |
| **Q** | Qualified cardinality | `Penyakit ⊑ (memilikiReferensi min 1 Referensi)`; `Buku ⊑ (tahunTerbit exactly 1 xsd:integer)` |
| **D** | Data range | `xsd:string`, `xsd:integer`, `xsd:decimal`, `xsd:anyURI`, `rdf:PlainLiteral` |

Restriksi kunci:

- `Penyakit ⊑ menyerangTanaman some TanamanPangan`
- `Penyakit ⊑ memilikiGejala some Gejala`
- `Penyakit ⊑ disebabkanOleh only Patogen`
- `Penyakit ⊑ memilikiReferensi min 1 Referensi`
- `BuktiSumber ⊑ prov:wasDerivedFrom some Referensi`
- `Buku ⊑ tahunTerbit exactly 1 xsd:integer`

## Ekstraksi ABox

- **Gejala**: 240 baris diproses; pengamatan dikelompokkan per
  `(penyakit, konsep kanonik)` dan dihubungkan ke bagian tanaman. 58 baris
  belum cocok dengan kosakata kanonik dan dicatat di laporan.
- **Pengendalian**: aksi kanonik dipilih dari 48 tindakan; baris
  disease-scope dan chapter-scope dibedakan. 37 baris belum dipetakan ke aksi
  kanonik dan tetap menyimpan bukti.
- **Patogen**: 78 tautan; 0 kelompok patogen masih `unknown`. Taxon yang lebih
  spesifik menang bila ada konflik antardokumen.
- **Lingkungan**: 3 observasi numerik (suhu/kelembapan) dengan `nilaiMin`,
  `nilaiMaks`, atau `nilaiTunggal`, operator, satuan, dan bukti; 7 kondisi
  kualitatif seperti `KondisiMusimHujan`/`KondisiSuhuRendah`.
- **Varietas/fase**: 79 item varietas dan 119 tautan fase. Tautan `tahanTerhadap`
  hanya ditulis bila sumber menyatakan tahan/toleran tanpa penanda rentan.
- **Metadata terkurasi**: 63 baris eksplisit di
  `03_knowledge_tables/curated/metadata.csv` mengisi severity, fase, nama
  Inggris, dan relasi varietas tahan/rentan; setiap baris membawa kutipan sumber.

Data quality yang sengaja dilaporkan, bukan disembunyikan:

- `fragment_quotes`: **224**
- `unmapped_symptoms`: **0**
- `unmapped_controls`: **37**
- `unknown_pathogens`: **0**
- `diseases_without_explicit_part`: **0**
- Penyakit tanpa patogen: **0**
- Tidak ada observasi pH numerik; observasi lingkungan numerik masih sparse.

## Enrichment — `ontology_md.ttl`

`ontology_md.ttl` adalah graf berdiri sendiri: seluruh isi `ontology.ttl`
ditambah TBox/ABox enrichment. Kanonik tidak pernah ditulis ulang.

| Item | Nilai |
|---|---|
| Triple total | **38.380** = base **26.803** + tambahan **11.577** |
| Fakta enrichment | **1.745** (internal 81 + external 878 + fase 108 + varietas 26 + kontrol 304 + praktik 249 + kebutuhan lingkungan 99) |
| Entitas yang dirujuk fakta | **659** (internal 92; external 220; varietas 13; kontrol 38; fase 27; praktik 249; kebutuhan lingkungan 20) |
| Deskripsi `rdfs:comment` | **593** (internal 457 + external 136; `auto_ok` 292, `needs_review` 165, `verified` 136) |
| Individu `owl:NamedIndividual` | **2.532** |
| Kelas dengan deskripsi | **147 dari 147** kelas PTP |
| Individu tanpa deskripsi | **91** (lihat `reports/DOC002_description_gaps.md`) |
| TBox tambahan | `memilikiKondisiTumbuh`, `memilikiInang`, dan properti profil patogen |

Predikat utama pada `ontology_md`: `deskripsiPenyakit` 53, `deskripsiTanaman` 7,
`dipengaruhiOleh` 94, `memilikiKondisiTumbuh` 26, `tingkatKeparahan` 21.
External menambahkan 878 fakta dari 68 observasi lingkungan, termasuk
`menggambarkanKondisi` 92, `klasifikasiTurunan` 115, `didukungOleh` 1.872,
`memengaruhiPenyakit` 90, dan `memilikiKondisiTumbuh` 26.

### Profil patogen

Profil naratif dan taksonomi patogen disimpan sebagai tabel terkurasi, bukan
ditulis manual di Turtle:

- `03_knowledge_tables/curated/PATHOGEN/pathogen_profiles.csv` — deskripsi,
  nama umum, dan enam peringkat taksonomi.
- `03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv` — satu
  baris bukti per klaim, berisi `source_id`, locator, dan kutipan verbatim.

`build_ontology.py` hanya menerapkan profil dengan `review_status` `verified`
atau `auto_ok`. Klaim masuk sebagai `deskripsiPatogen`, `skos:altLabel`,
`kerajaanPatogen` … `genusPatogen`, lalu setiap baris bukti menjadi node
`BuktiPatogen` yang ditautkan lewat `didukungOleh`. Profil yang belum punya
sumber terverifikasi tetap menjadi gap; nilainya tidak dikarang.

Inang patogen tidak diisi manual. Aturan SWRL `RulePatogenInang` menurunkan
`memilikiInang` dari `menyebabkanPenyakit` + `menyerangTanaman`. Hasilnya
dipakai backend M2 untuk menampilkan inang pada dialog detail patogen.

Status seluruh 64 patogen lokal dicatat di
`03_knowledge_tables/reports/PATHOGEN_PROFILE_COVERAGE.md`; seluruhnya sudah
punya profil terverifikasi. Patogen yang belum punya bukti tetap akan muncul
sebagai `gap`, bukan klaim kosong.

`swrl_rules.ttl` menambahkan 37 aturan SWRL: kandidat dari gejala kanonik,
kandidat dari faktor lingkungan, kandidat kuat, rekomendasi pengendalian
spesifik, rekomendasi praktik budidaya, rekomendasi varietas tahan, risiko
lingkungan, fallback pengendalian umum tanaman, penyakit rentan pada fase,
patogen kandidat, varietas rentan, penyakit pada fase pertumbuhan terpilih,
dan inang patogen dari penyakit yang disebabkan.
Hasilnya tertulis di `ontology_md_inferred.ttl` (793 rekomendasi pengendalian,
396 rekomendasi varietas, 1.921 rekomendasi praktik, 70 penanda risiko,
114 kandidat kuat). Builder menandai setiap node body/head sebagai
`swrl:AtomList` agar SWRL terbaca Protégé/OWLAPI. Pellet dipakai sebagai
reasoner utama; daftar aturan ada di `swrl_rules.ttl` dan
`tests/test_swrl_rule_inventory.py`.

Deskripsi internal berasal dari
`03_knowledge_tables/auto/DOC002_md/DOC002_descriptions.csv`; deskripsi external
dari `03_knowledge_tables/auto/EXTERNAL_ENV/EXTERNAL_ENV_descriptions.csv`.
Subjek tanpa sumber tidak diisi teks karangan; daftar gap ada di
`03_knowledge_tables/reports/DOC002_description_gaps.md`.

## Membuka dan mendemokan di Protégé

1. Buka Protégé 5.6+, **File → Open…**, pilih `ontology.owl` atau
   `ontology_md.owl`.
2. Tab **Entities** menampilkan 147 kelas; tab **Object Properties** menampilkan
   properti PTP + `prov:wasDerivedFrom`.
3. Tab **Data Properties** menampilkan 55 properti, termasuk nilai lingkungan
   `xsd:decimal` dan properti profil patogen.
4. Tab **Reasoner** → **Pellet** (plugin) atau **HermiT** → **Synchronize Reasoner**.
5. Cek kelas inferensi: `PenyakitJamur` 34, `PenyakitBakteri` 7,
   `PenyakitVirus` 10, `PenyakitOomycete` 3, `PenyakitFitoplasma` 1.
6. Cek nominal: `Serealia` = Padi/Jagung, `Legum` = Kedelai/KacangTanah/
   KacangHijau, `UmbiUmbian` = UbiKayu/UbiJalar.
7. DL Query contoh:
   `Penyakit and (disebabkanOleh some Jamur)` → 34 hasil;
   `Varietas and (tahanTerhadap some Penyakit)` → varietas tahan.

## Demo SWRL

37 aturan di `swrl_rules.ttl` hanya ada di `ontology_md.ttl`/`.owl`, bukan
di artefak kanonik. Semua aturan bekerja pada individu `Diagnosis`; hasilnya
adalah properti inferensi, jadi jangan mengharapkan triple tersebut sudah
tertulis di file Turtle. Empat aturan inti ditunjukkan di bawah; daftar lengkap
ada di `swrl_rules.ttl`.

| Aturan | Badan aturan | Kepala aturan | Uji cepat |
|---|---|---|---|
| `RuleKandidatGejala` | Diagnosis punya tanaman dan observasi; observasi punya gejala kanonik; penyakit menyerang tanaman dan punya gejala kanonik yang sama | `menghasilkanPenyakit` | `DiagnosisUjiBlas` + `Padi` + `PengamatanPenyakitBlasPadiBercakDaun` → `PenyakitBlasPadi` |
| `RuleKandidatLingkungan` | Diagnosis punya observasi lingkungan dengan `klasifikasiTurunan`; penyakit `dipengaruhiOleh` entitas lingkungan dengan klasifikasi yang sama | `menghasilkanPenyakit` | `DiagnosisUjiLingkungan` + `UbiKayu` + observasi `Suhu` → `HawarDaunBakteriUbiKayu` |
| `RuleRekomendasiSpesifik` | Penyakit kandidat punya `dikendalikanDengan` aksi | `merekomendasikanPengendalian` | Diagnosis blas → pengendalian spesifik blas |
| `RuleRekomendasiUmum` | Penyakit kandidat menyerang tanaman; tanaman punya `pengendalianUmum` | `merekomendasikanPengendalian` | `DiagnosisUjiUbiKayu` → `PemupukanBerimbang` |

Langkah demo di Protégé:

1. Buka `ontology_md.owl`, aktifkan **Pellet**, lalu **Synchronize Reasoner**.
2. Buat individu `DiagnosisUjiBlas` dari kelas `Diagnosis`.
3. Isi `memilikiTanaman` = `Padi` dan `memilikiObservasi` =
   `PengamatanPenyakitBlasPadiBercakDaun`.
4. Jalankan reasoner lagi; `menghasilkanPenyakit` harus memuat
   `PenyakitBlasPadi`, lalu `merekomendasikanPengendalian` terisi otomatis.
5. Untuk demo fallback, buat `DiagnosisUjiUbiKayu`, isi `menghasilkanPenyakit`
   = `TanamanKerdilStuntUbiKayu`, jalankan reasoner, dan cek
   `merekomendasikanPengendalian` = `PemupukanBerimbang`.

Verifikasi otomatis yang setara ada di `tests/test_swrl_reasoning.py`:

```powershell
cd 04_ontology
python -m unittest tests.test_swrl_reasoning -v
```

Test membutuhkan Java dan `owlready2`; tanpa Java, seluruh kelas SWRL di-skip.
Jika Pellet tidak tersedia, gunakan `KBR_REASONER=hermit` seperti pada test
kanonik.

## Data yang sengaja kosong

| Properti/individu | Alasan |
|---|---|
| `deskripsiTanaman`, `deskripsiPenyakit` di kanonik | diisi di `ontology_md.ttl` dari enrichment |
| `tingkatKeparahan` di kanonik | diisi di `ontology_md.ttl` bila sumber menyatakan |
| `namaPengendalian` | sumber tidak punya nama per metode |
| Individu `FaktorBudidaya`/`FaktorLahan` | tidak ada pasangan eksplisit in-scope |
| `JurnalIlmiah`/`ArtikelIlmiah`/`PublikasiInstansi` | hanya dua buku dalam cakupan |
| `namaIlmiah` Padi/Jagung/KacangHijau/KacangTanah | scientific name kosong di sumber |

Penyakit tanpa patogen: **0**. Tautan untuk Belang Mottle, Bud Necrosis, dan
Kerdil Rumput/Hampa sudah diisi; takson patogen yang belum diketahui juga
**0**. Pengendalian 17 penyakit UbiKayu: **17 punya tautan spesifik**;
fallback `pengendalianUmum` tingkat tanaman tetap tersedia bila tautan
spesifik tidak ada.
Kontrol eksternal tersimpan dengan bukti dan URL referensi.

## Struktur generator

- `tbox.py` — seluruh kelas, properti, disjointness, domain/range, restriksi,
  nominal, property chain, dan `build_md_tbox()`.
- `knowledge.py` - loader katalog/mapping RDF (`kb/catalog.ttl`, `kb/mappings.ttl`, `kb/entity_definitions.ttl`).
- `definitions.py` - loader definisi/sinonim/nama Inggris dari `kb/definitions.ttl`.
- `build_ontology.py` — baca CSV DOC002/DOC005 → ekstraksi → `Builder` ABox →
  validasi struktural → tulis `ontology.ttl`, `ontology.owl`,
  `extraction_report.json`.
- `build_external_controls.py` - validasi/ekspor kontrol eksternal UbiKayu dari `curated/EXTERNAL_ENV/external_controls.csv`.
- `build_ontology_md.py` — baca `ontology.ttl` (hanya baca), tambahkan TBox
  enrichment, entitas, fakta, deskripsi, kondisi tumbuh eksternal, dan SWRL →
  tulis `ontology_md.ttl`, `ontology_md.owl`, `ontology_md.rdf`,
  `extraction_report_md.json`.
- `tests/test_ontology.py` — test: snapshot dinamis, IRI hygiene, bukti,
  disjointness, SROIQ(D) termasuk transitive `bagianDari`, build gate, dan Pellet.
- `tests/test_ontology_md.py` — test enrichment: properti, cakupan tanaman,
  fakta, bahasa literal, konsistensi laporan, deskripsi, kanonik tidak
  tercemari, dan Pellet.
- `tests/test_swrl_reasoning.py` — 14 test SWRL: rule termuat, kandidat gejala,
  kandidat lingkungan, rekomendasi spesifik, fallback umum, transitive
  `bagianDari`, dan artefak md-only.

Test tidak mengunci jumlah triple/individu lama. Angka diverifikasi terhadap
`extraction_report.json`/`extraction_report_md.json` dan invarian graf, sehingga
perubahan data yang sah tidak memerlukan pembaruan snapshot manual.
