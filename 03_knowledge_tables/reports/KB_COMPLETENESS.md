# Audit Kelengkapan KB

Sumber: `04_ontology/ontology_md_inferred.ttl`

## Ringkasan

| Dimensi | Gap |
|---|---:|
| Penyakit | 53 |
| Tanaman | 7 |
| Tanpa bukti lingkungan | 0 |
| Tanpa patogen | 0 |
| Patogen tanpa takson | 0 unik |
| Tanpa pengendalian spesifik | 0 |
| Memakai fallback pengendalian tanaman | 0 |
| Tanpa pengendalian sama sekali | 0 |
| Tanpa bagian tanaman | 0 |
| Tanpa severity | 32 |
| Tanpa fase | 0 |
| Tanaman tanpa fase pertumbuhan | 0 |
| Tanpa varietas tahan | 40 |
| Tanpa deskripsi penyakit | 0 |
| Tanpa nama Inggris | 0 |
| Tanaman tanpa kondisi tumbuh | 0 |
| Penyakit tanpa gejala | 0 |
| Penyakit tanpa pengendalian | 0 |

## Klasifikasi gap

| Jenis gap | Jumlah | Sifat | Sumber | Tindakan |
|---|---:|---|---|---|
| Tanpa bukti lingkungan | 0 | Inti | DOC002/DOC005 | Isi dari kutipan sumber |
| Tanpa patogen | 0 | Inti | DOC002/DOC005 | Lengkapi tautan patogen |
| Patogen tanpa takson | 0 | Inti | DOC002/DOC005 | Lengkapi takson |
| Tanpa pengendalian sama sekali | 0 | Inti | DOC002/DOC005 | Isi aksi pengendalian |
| Tanpa bagian tanaman | 0 | Inti | DOC002/DOC005 | Isi bagian tanaman |
| Tanaman tanpa kondisi tumbuh | 0 | Inti | DOC002/DOC005/EXTERNAL_ENV | Isi kondisi tumbuh |
| Penyakit tanpa gejala | 0 | Mapping | DOC002/DOC005 | Triage lalu petakan/exception |
| Penyakit tanpa pengendalian | 0 | Mapping | DOC002/DOC005 | Triage lalu petakan/exception |
| Tanpa severity | 32 | Best-effort | DOC002/DOC005 | Isi bila sumber eksplisit |
| Tanpa fase | 0 | Best-effort | DOC002/DOC005 | Isi bila sumber eksplisit |
| Tanaman tanpa fase pertumbuhan | 0 | Best-effort | DOC002/DOC005/EXTERNAL_ENV | Isi fase pertumbuhan tanaman |
| Tanpa varietas tahan | 40 | Best-effort | DOC002/DOC005 | Isi bila sumber eksplisit |
| Tanpa nama Inggris | 0 | Best-effort | DOC002/DOC005/eksternal | Isi bila sumber eksplisit |

## Status per tanaman

| Tanaman | Penyakit | Kondisi tumbuh | Pengendalian umum | Fase |
|---|---:|---:|---:|---:|
| Padi | 5 | 3 | 0 | 3 |
| Kedelai | 15 | 6 | 0 | 6 |
| Jagung | 5 | 3 | 0 | 4 |
| UbiJalar | 4 | 3 | 0 | 2 |
| UbiKayu | 17 | 5 | 11 | 4 |
| KacangTanah | 4 | 3 | 12 | 4 |
| KacangHijau | 3 | 3 | 0 | 4 |

## Matriks per penyakit

| Tanaman | Penyakit | Lingkungan | Patogen | Kendali | Bagian | Severity | Fase | Gejala | Varietas | Deskripsi |
|---|---|---:|---|---|---:|---|---|---:|---:|---|
| UbiKayu | Antraknosa | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Antraknosa | 1 | ok | specific | 1 | - | ya | 3 | 0 | ya |
| UbiKayu | Bercak daun baur | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Bercak daun Coklat | 1 | ok | specific | 1 | - | ya | 2 | 2 | ya |
| UbiKayu | Bercak daun putih | 2 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Busuk akar dan umbi | 1 | ok | specific | 2 | - | ya | 2 | 0 | ya |
| UbiKayu | Busuk akar | 1 | ok | specific | 1 | - | ya | 4 | 0 | ya |
| UbiKayu | Busuk pangkal batang | 2 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Busuk Umbi | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Cassava Brown Streak Disease (CBSD) | 2 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Cassava Mosaic Begomovirus (CMBs) | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Hawar bakteri | 3 | ok | specific | 2 | - | ya | 2 | 0 | ya |
| UbiKayu | Hawar daun bakteri | 3 | ok | specific | 1 | - | ya | 4 | 4 | ya |
| UbiJalar | layu fusarium | 3 | ok | specific | 3 | - | ya | 8 | 0 | ya |
| UbiKayu | Nekrosis pada titik tunas (Cassava bud necrosis) | 2 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| Kedelai | Penyakit Antraknosa | 1 | ok | specific | 3 | - | ya | 7 | 0 | ya |
| Kedelai | Penyakit Bakteri Pustul | 2 | ok | specific | 2 | - | ya | 4 | 0 | ya |
| KacangTanah | Penyakit Belang (Mottle) | 2 | ok | specific | 2 | - | ya | 4 | 0 | ya |
| Kedelai | Penyakit Bercak Biji Ungu | 1 | ok | specific | 1 | - | ya | 4 | 0 | ya |
| KacangHijau | Penyakit Bercak Daun | 2 | ok | specific | 1 | ya | ya | 3 | 0 | ya |
| KacangTanah | Penyakit Bercak Daun | 4 | ok | specific | 1 | ya | ya | 7 | 6 | ya |
| Kedelai | Penyakit Bercak Daun Mata Katak (Frogeye Leaf Spot) | 2 | ok | specific | 1 | ya | ya | 2 | 0 | ya |
| UbiJalar | Penyakit bercak kuning | 1 | ok | specific | 3 | - | ya | 7 | 5 | ya |
| Kedelai | Penyakit Bercak Target | 1 | ok | specific | 2 | - | ya | 3 | 0 | ya |
| Padi | Penyakit Blas | 2 | ok | specific | 2 | ya | ya | 3 | 0 | ya |
| Jagung | Penyakit Bulai | 2 | ok | specific | 2 | ya | ya | 4 | 3 | ya |
| UbiJalar | Penyakit busuk hitam (black rot) | 1 | ok | specific | 3 | - | ya | 3 | 0 | ya |
| Jagung | Penyakit Busuk Pelepah | 2 | ok | specific | 3 | ya | ya | 2 | 0 | ya |
| Kedelai | Penyakit Embun Palsu (Downy mildew) | 2 | ok | specific | 3 | ya | ya | 7 | 0 | ya |
| KacangHijau | Penyakit Embun Tepung | 2 | ok | specific | 1 | ya | ya | 2 | 5 | ya |
| Kedelai | Penyakit Embun Tepung (Powdery Mildew) | 2 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| Kedelai | Penyakit Hawar Bakteri (Bacterial Blight) | 1 | ok | specific | 3 | ya | ya | 6 | 0 | ya |
| Padi | Penyakit Hawar Daun Bakteri | 6 | ok | specific | 1 | ya | ya | 8 | 0 | ya |
| Jagung | Penyakit Hawar Daun | 4 | ok | specific | 1 | ya | ya | 4 | 0 | ya |
| Padi | Penyakit Hawar Pelepah Daun | 2 | ok | specific | 1 | ya | ya | 3 | 0 | ya |
| Jagung | Penyakit Karat Daun | 3 | ok | specific | 1 | ya | ya | 2 | 25 | ya |
| KacangTanah | Penyakit Karat Daun | 2 | ok | specific | 1 | ya | ya | 5 | 2 | ya |
| Kedelai | Penyakit Karat Daun | 3 | ok | specific | 1 | ya | ya | 6 | 6 | ya |
| Kedelai | Penyakit Kerdil Kedelai (Soybean Stunt Virus) | 1 | ok | specific | 2 | - | ya | 3 | 0 | ya |
| Padi | Penyakit Kerdil Rumput dan Kerdil Hampa | 1 | ok | specific | 2 | - | ya | 4 | 0 | ya |
| UbiJalar | Penyakit kudis | 2 | ok | specific | 2 | ya | ya | 3 | 12 | ya |
| KacangTanah | Penyakit Layu Bakteri | 2 | ok | specific | 2 | ya | ya | 2 | 0 | ya |
| Kedelai | Penyakit Layu Fusarium | 2 | ok | specific | 2 | - | ya | 4 | 0 | ya |
| KacangHijau | Penyakit Layu | 2 | ok | specific | 3 | - | ya | 3 | 2 | ya |
| Jagung | Penyakit Layu Stewart | 1 | ok | specific | 2 | ya | ya | 4 | 0 | ya |
| Kedelai | Penyakit Mosaik Kedelai (Soybean Mosaic Virus) | 1 | ok | specific | 3 | - | ya | 5 | 0 | ya |
| Kedelai | Penyakit Rebah Kecambah | 1 | ok | specific | 4 | - | ya | 7 | 0 | ya |
| Kedelai | Penyakit Rebah Semai | 1 | ok | specific | 2 | ya | ya | 4 | 6 | ya |
| Kedelai | Penyakit Samar Kacang Tunggak (Cowpea Mild Mottle Virus) | 1 | ok | specific | 2 | ya | ya | 4 | 0 | ya |
| Padi | Penyakit Tungro | 1 | ok | specific | 3 | - | ya | 4 | 4 | ya |
| UbiKayu | Sapu setan (Witches broom) | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |
| UbiKayu | Superelongasi | 1 | ok | specific | 2 | ya | ya | 2 | 0 | ya |
| UbiKayu | Tanaman kerdil (stunt) | 1 | ok | specific | 1 | - | ya | 2 | 0 | ya |

## Patogen tanpa takson

Tidak ada.

## Penyakit berbagi patogen

- Begomovirus: CassavaMosaicBegomovirusCMBsUbiKayu, TanamanKerdilStuntUbiKayu
- FusariumSpp: BusukUmbiUbiKayu, PenyakitLayuFusariumKedelai
- RhizoctoniaSolani: PenyakitBusukPelepahJagung, PenyakitHawarPelepahDaunPadi, PenyakitRebahKecambahKedelai
- SclerotiumRolfsii: PenyakitLayuKacangHijau, PenyakitRebahSemaiKedelai
- XanthomonasCampestrisPvManihotis, XanthomonasCampestrispvManihotis: HawarBakteriUbiKayu, HawarDaunBakteriUbiKayu

## Label duplikat

- `antraknosa`: AntraknosaUbiKayuBatang, AntraknosaUbiKayuDaun, PenyakitAntraknosaKedelai
- `bercak daun`: PenyakitBercakDaunKacangHijau, PenyakitBercakDaunKacangTanah
- `hawar daun bakteri`: HawarDaunBakteriUbiKayu, PenyakitHawarDaunBakteriPadi
- `karat daun`: PenyakitKaratDaunJagung, PenyakitKaratDaunKacangTanah, PenyakitKaratDaunKedelai
- `layu fusarium`: LayuFusariumUbiJalar, PenyakitLayuFusariumKedelai

## Catatan audit

- `TanamanKerdilStuntUbiKayu` berbagi patogen Begomovirus dengan `CassavaMosaicBegomovirusCMBsUbiKayu`; perlu keputusan merge/alias sebelum dipaksa punya bukti lingkungan.
- `PenyakitRebahSemaiKedelai` (Sclerotium rolfsii) dan `PenyakitRebahKecambahKedelai` (Rhizoctonia solani) adalah dua penyakit berbeda; jangan digabung.
- Pengendalian UbiKayu tersedia sebagai `pengendalianUmum` level tanaman; fallback ini dihitung sebagai jalur rekomendasi yang sah.
- Spike SWRL/Pellet berhasil: Pellet 2.3.1 lewat owlready2 dapat menginfer object property dari SWRL dengan `infer_property_values=True`.
- Empat aturan SWRL sudah digabung ke ontology_md: kandidat gejala, kandidat lingkungan, rekomendasi spesifik, dan fallback pengendalian umum.
- Kondisi tumbuh 7/7 tanaman diisi dari sumber eksternal; 5 fakta baru ditambahkan ke ontology_md.
- Severity, fase, varietas, dan nama Inggris tetap best-effort; nilainya tidak dipaksakan bila sumber tidak menyatakan.
- `00_sumber_data/02_PenyakitTanamanPangan.md` hanya preview/truncated; teks lengkap DOC002 yang dipakai audit ada di `02_extraction/llamaparse/baseline/DOC002.blocks.jsonl`.
- Audit sumber per gap ada di `03_knowledge_tables/reports/SOURCE_GAP_AUDIT.md`; triage mapping ada di `03_knowledge_tables/reports/MAPPING_TRIAGE.md`.
