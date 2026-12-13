# Daftar Sumber Data — KBR TaniCare

> Dibuat otomatis oleh `03_knowledge_tables/src/build_sources.py` pada 2026-12-13.
> Jangan diedit manual. Scope: 7 tanaman (Padi, Kedelai, Jagung, Ubi Jalar, Ubi Kayu, Kacang Tanah, Kacang Hijau).

## Ringkasan

| Kelompok | Terdaftar | Terpakai | Baris/fakta |
|---|---:|---:|---:|
| Buku dan Dokumen Lokal | 7 | 6 | 2071 |
| Artikel Jurnal | 23 | 21 | 90 |
| Publikasi Instansi / Extension | 42 | 40 | 173 |
| Basis Data | 61 | 61 | 158 |
| Repositori Akademik | 1 | 1 | 6 |
| Ontologi Rujukan | 3 | 0 | 0 |
| Kurasi Pakar | 1 | 1 | 62 |
| **Total** | **138** | **130** | **2560** |

Status verifikasi: `binary_pdf` = 1, `blocked_403` = 1, `excluded` = 1, `verified` = 134, `verified_access_vector_only` = 1

Catatan: PDF asli tidak disertakan di repo (lihat `.gitignore`). Yang tersedia adalah artefak ekstraksi teks di `02_extraction/` dan `00_sumber_data/`.

## Buku dan Dokumen Lokal

### DOC002 — Penyakit Tanaman dan Pengendaliannya

- **Sitasi:** Evan Purnama Ramdan; Lina Budiarti; Nur Kholida Wulansari; Resti Fajarfika; Riana Murti Handayani; Ratna Dwi Hirma Windriyati; Junairiah; Dwiwiyati Nurul Septariani; Arsi; Muzayyanah Rahmiyah; Wenni Tania Defriyanti; Muh. Adiwena; Akhmad Faisal Malik; Ankardiansyah Pandu Pradana; Muhammad Asril (2021). *Penyakit Tanaman dan Pengendaliannya*. Yayasan Kita Menulis. Diakses 2026-10-31.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; gejala; keparahan; lingkungan; patogen; pengendalian; penyakit; tanaman; varietas (1695 baris)
- **Artefak lokal:** `02_extraction/extracted_text/DOC002.blocks.jsonl`
- **Catatan:** Disalin dari halaman hak cipta PDF (halaman 6); ISBN 978-623-342-079-2; Cetakan 1, Mei 2021; extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC002_cost_effective_full-fb503f92_fbfce257; quality_status:warning; dipakai di: 03_knowledge_tables/auto/DOC002_md/DOC002_enrichment_facts.csv; 03_knowledge_tables/curated/DOC002/controls.csv; 03_knowledge_tables/curated/DOC002/disease_pathogen.csv; 03_knowledge_tables/curated/DOC002/diseases.csv; 03_knowledge_tables/curated/DOC002/pathogens.csv; 03_knowledge_tables/curated/DOC002/symptoms.csv; 03_knowledge_tables/curated/DOC002/ubi_kayu_tabel_5.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_practices.csv; 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### DOC003 — Tanaman Porang: Pengenalan, Budidaya, dan Pemanfaatannya

- **Sitasi:** Nasir Saleh; St. A. Rahayuningsih; Budhi Santoso Radjit; Erliana Ginting; Didik Harnowo; I Made Jana Mejaya (2015). *Tanaman Porang: Pengenalan, Budidaya, dan Pemanfaatannya*. Pusat Penelitian dan Pengembangan Tanaman Pangan. Diakses 2026-10-31.
- **Status:** `excluded`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Artefak lokal:** `02_extraction/extracted_text/DOC003.md`
- **Catatan:** Disalin dari halaman kolofon PDF (halaman 2); ISBN 978-979-1159-64-7; Penanggung jawab: Kepala Puslitbang Tanaman Pangan Dr. I Made Jana Mejaya; Halaman cetak 1 = halaman PDF 9; total 48 halaman cetak; extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC003_cost_effective_full-71122ed5_c9e9cb8e; quality_status:warning; blocks_context_missing:1; tables_with_concerns:7; Di luar cakupan 7 tanaman (porang); tidak dipakai sebagai bukti.

### DOC004 — Teknologi Produksi Tanaman Pangan

- **Sitasi:** Andi Adriani Wahditiya; Ari Kurniawan; Jeanne Ivonne Nendissa; Aulia Meyuliana; Muharama Yora; Jamilah; Dewi Jayagma Ilham; Iid Mufaidah; Ali Zainal Abidin Alaydrus; Filya Hidayati; Alex Copernikus Andaria (2024). *Teknologi Produksi Tanaman Pangan*. Yayasan Tri Edukasi Ilmiah. Diakses 2026-10-31.
- **Status:** `verified`
- **Dipakai untuk:** hara; lingkungan; praktik; pupuk; tanah (236 baris)
- **Artefak lokal:** `02_extraction/extracted_text/DOC004.md`
- **Catatan:** Disalin dari halaman kolofon PDF (halaman 3); ISBN 978-623-10-2614-9; Cetakan Pertama Agustus 2024; Editor: Dr. Alamsyah, S.Pt., M.Pt.; PDF yang tersedia hanya memuat Bab 7 (Pengelolaan Nutrisi Tanaman): halaman cetak 72-115 (PDF 12-55), daftar pustaka halaman cetak 116-123 (PDF 56-63), profil penulis halaman cetak 204 (PDF 64), dan sampul belakang (PDF 65); extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC004_cost_effective_full-e120ee97_cd3fd5fc; quality_status:warning; blocks_context_missing:22; tables_with_concerns:13; dipakai di: 03_knowledge_tables/curated/DOC004/compost.csv; 03_knowledge_tables/curated/DOC004/fertilizers.csv; 03_knowledge_tables/curated/DOC004/nutrients.csv; 03_knowledge_tables/curated/DOC004/practices.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_practices.csv

### DOC005 — Penyakit Utama Pada Tanaman: Kedelai, Kacang Tanah Dan Kacang Hijau

- **Sitasi:** Sumartini; Emerensiana Uge; Yuliantoro Baliadi (2020). *Penyakit Utama Pada Tanaman: Kedelai, Kacang Tanah Dan Kacang Hijau*. Balai Penelitian Tanaman Aneka Kacang dan Umbi. Diakses 2026-10-31.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; gejala; keparahan; patogen; pengendalian; penyakit; tanaman (113 baris)
- **Artefak lokal:** `02_extraction/extracted_text/DOC005.md`
- **Catatan:** Disalin dari halaman kolofon PDF (halaman 5); ISBN 978-602-5421-03-7; Halaman cetak 1 = halaman PDF 14; total 84 halaman PDF; Tiga inang: kedelai, kacang tanah, dan kacang hijau; extracted_with_llamaparse; parser_tier:agentic; parser_version:latest; parser_run_id:DOC005_agentic_full-d2aec48f_733d33b7; quality_status:warning; blocks_context_missing:42; tables_with_concerns:12; dipakai di: 03_knowledge_tables/auto/DOC002_md/DOC002_enrichment_facts.csv; 03_knowledge_tables/curated/DOC005/controls.csv; 03_knowledge_tables/curated/DOC005/disease_pathogen.csv; 03_knowledge_tables/curated/DOC005/diseases.csv; 03_knowledge_tables/curated/DOC005/pathogens.csv; 03_knowledge_tables/curated/DOC005/plants.csv; 03_knowledge_tables/curated/DOC005/symptoms.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_practices.csv; 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### DOC006 — Penyakit-Penyakit Tanaman Hortikultura di Indonesia

- **Sitasi:** Haryono Semangun (1994). *Penyakit-Penyakit Tanaman Hortikultura di Indonesia*. Gadjah Mada University Press.
- **Status:** `verified`
- **Dipakai untuk:** glosarium (7 baris)
- **Artefak lokal:** `00_sumber_data/06_PenyakitTanamanHorti.md`
- **Catatan:** Dipakai untuk glosarium istilah penyakit tanaman.; PDF asli tidak disertakan di repo; teks Markdown tersedia di 00_sumber_data/06_PenyakitTanamanHorti.md.; dipakai di: 04_ontology/ontology.ttl

### SRC_EXT_056 — Cassava Superelongation Disease in the Caribbean

- **Sitasi:** Angela T. Alleyne (2017). *Cassava Superelongation Disease in the Caribbean*. IntechOpen. https://www.intechopen.com/chapters/57611. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** pengendalian (6 baris)
- **Artefak lokal:** `-`
- **Catatan:** Open access chapter; disease management and fungicide sections used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_controls.csv

### SRC_EXT_120 — Penyakit-Penyakit Penting pada Ubi Kayu: Deskripsi, Bioekologi, dan Pengendaliannya

- **Sitasi:** Nasir Saleh; Didik Harnowo; I Made Jana Mejaya (2016). *Penyakit-Penyakit Penting pada Ubi Kayu: Deskripsi, Bioekologi, dan Pengendaliannya*. Balai Penelitian Tanaman Aneka Kacang dan Umbi. https://repository.pertanian.go.id/bitstreams/80590d8b-e265-4c87-b9cf-f547cc008595/download. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (14 baris)
- **Artefak lokal:** `-`
- **Catatan:** Buku; kutipan halaman dicantumkan per patogen.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

## Artikel Jurnal

### SRC_EXT_001 — Cassava diseases caused by Xanthomonas phaseoli pv. manihotis and Xanthomonas cassavae

- **Sitasi:** Zárate-Chaves CA; Gómez de la Cruz D; Verdier V; López CE; Bernal A; Szurek B (2021). *Cassava diseases caused by Xanthomonas phaseoli pv. manihotis and Xanthomonas cassavae*. Molecular Plant Pathology / Wiley. doi:10.1111/mpp.13094. https://pmc.ncbi.nlm.nih.gov/articles/PMC8578842/. Diakses 2026-11-14.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (14 baris)
- **Catatan:** Full text HTML accessible; section 2.3 Ecology of the pathogen used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_002 — A Review: Bacterial Pustule of Soybean Caused by Xanthomonas Axonopodis Pv. Glycines: Epidemiology Economic Impact and Status in Indonesia

- **Sitasi:** Haqiki ZT; Hadiwiyono H (2025). *A Review: Bacterial Pustule of Soybean Caused by Xanthomonas Axonopodis Pv. Glycines: Epidemiology Economic Impact and Status in Indonesia*. Journal of Biodiversity and Biotechnology UNS. doi:10.20961/jbb.v5i2.112954. https://jurnal.uns.ac.id/jbb/article/view/112954. Diakses 2026-11-14.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Abstract HTML accessible; full PDF not extracted.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_005 — Penyakit Hawar Pelepah (Rhizoctonia solani) pada Padi dan Taktik Pengelolaannya

- **Sitasi:** Nuryanto B (2017). *Penyakit Hawar Pelepah (Rhizoctonia solani) pada Padi dan Taktik Pengelolaannya*. Jurnal Perlindungan Tanaman Indonesia / UGM. doi:10.22146/jpti.22494. https://journal.ugm.ac.id/jpti/article/view/22494. Diakses 2026-11-14.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Abstract HTML accessible; no numeric temperature or humidity values reported.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_006 — Influence of Cassava Morphological Traits and Environmental Conditions on Field Populations of Bemisia tabaci

- **Sitasi:** Katono K; et al. (2021). *Influence of Cassava Morphological Traits and Environmental Conditions on Field Populations of Bemisia tabaci*. Insects / MDPI. doi:10.3390/insects12070604. https://pmc.ncbi.nlm.nih.gov/articles/PMC8306399/. Diakses 2026-11-14.
- **Status:** `verified_access_vector_only`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Bemisia tabaci field population study; not direct CBSD or CMBs disease environment.

### SRC_EXT_009 — Prevalence and severity of bacterial blight and anthracnose diseases of cassava in different agro-ecological zones of Nigeria

- **Sitasi:** Onyeka TJ; Owolade OF; Ogunjobi AA; Dixon AGO; Okechukwu R; Bandyopadhyay R; Bamkefa B (2012). *Prevalence and severity of bacterial blight and anthracnose diseases of cassava in different agro-ecological zones of Nigeria*. International Scholars Journals. https://internationalscholarsjournals.org/articles/pdf/8013541306012012. Diakses 2026-11-14.
- **Status:** `binary_pdf`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Teks PDF berhasil diekstrak untuk bibliografi; tidak dipakai sebagai bukti (0 fakta). | Bibliografi diambil dari teks PDF: African Journal of Virology Research 6(3):1-8, Maret 2012; judul dikoreksi; penerbit tidak menerbitkan DOI.

### SRC_EXT_013 — Anthracnose: An Economic Disease of Cassava in Africa

- **Sitasi:** C. N. Fokunang; A. G. O. Dixon; T. Ikotun; E. A. Tembe; C. N. Akem; R. Asiedu (2001). *Anthracnose: An Economic Disease of Cassava in Africa*. Pakistan Journal of Biological Sciences. doi:10.3923/pjbs.2001.920.925. https://scialert.net/fulltext/?doi=pjbs.2001.920.925. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; epidemiology section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_015 — Effects of Peanut Rust Disease (Puccinia arachidis Speg.) on Agricultural Production: Current Control Strategies and Progress in Breeding for Resistance

- **Sitasi:** Yu You; Junhua Liao; Zemin He; Muhammad Khurshid; Chaohuan Wang; Zhenzhen Zhang; Jinxiong Mao; Youlin Xia (2024). *Effects of Peanut Rust Disease (Puccinia arachidis Speg.) on Agricultural Production: Current Control Strategies and Progress in Breeding for Resistance*. Genes / MDPI. doi:10.3390/genes15010102. https://pmc.ncbi.nlm.nih.gov/articles/PMC10815183/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; section 3.1 Epidemiology used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_019 — A Review of Rice Tungro Virus in Nepal

- **Sitasi:** Bhusal K; Sagar GC; Bhattarai K (2019). *A Review of Rice Tungro Virus in Nepal*. Journal of Plant Sciences and Crop Protection / Annex Publishers. doi:10.15744/2639-9288.1.106. https://annexpublishers.co/full-text/JPSCP/2101/A-Review-of-Rice-Tungro-Virus-in-Nepal.php. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; Epidemiology section used. | DOI dan tanggal terbit (7 Agustus 2019) dari metadata halaman Annex Publishers.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_025 — Effect of temperature on sweet potato virus disease symptom expression

- **Sitasi:** Sseremba G; Mukasa S; Kyamanywa S (2017). *Effect of temperature on sweet potato virus disease symptom expression*. African Journal of Agricultural Research. doi:10.5897/ajar2017.12442. https://academicjournals.org/journal/AJAR/article-full-text/2EE2FF565086. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; SPVD temperature result used. | DOI dari Crossref (African Journal of Agricultural Research 12(27):2295-2309).; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_027 — Effect of relative humidity temperature and fungicide on germination of conidia of Cercospora canescens caused the Cercospora leaf spot disease in mungbean

- **Sitasi:** Kumar R; Pandey M; Chandra R (2011). *Effect of relative humidity temperature and fungicide on germination of conidia of Cercospora canescens caused the Cercospora leaf spot disease in mungbean*. Archives of Phytopathology and Plant Protection / Taylor & Francis. doi:10.1080/03235408.2010.548968. https://www.livivo.de/app/search/search?RELATED=AGRICOLAIND500754911. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Abstract accessible via AGRIS/LIVIVO; full text paywalled.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_031 — Cassava mosaic disease in South and Southeast Asia: current status and prospects

- **Sitasi:** Hareesh PS; Resmi TR; Sheela MN; Makeshkumar T (2023). *Cassava mosaic disease in South and Southeast Asia: current status and prospects*. Frontiers in Sustainable Food Systems. doi:10.3389/fsufs.2023.1086660. https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2023.1086660/full. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; CMD whitefly and climate section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_032 — Characterization of the Cassava Mycobiome in Symptomatic Leaf Tissues Displaying Cassava Superelongation Disease

- **Sitasi:** Alleyne A; Mason S; Vallès Y (2023). *Characterization of the Cassava Mycobiome in Symptomatic Leaf Tissues Displaying Cassava Superelongation Disease*. Journal of Fungi / MDPI. doi:10.3390/jof9121130. https://pmc.ncbi.nlm.nih.gov/articles/PMC10743849/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; rainy-season internode elongation sentence used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_033 — Expansion and impact of cassava brown streak and cassava mosaic diseases in Africa: A review

- **Sitasi:** Chikoti PC; Tembo M (2022). *Expansion and impact of cassava brown streak and cassava mosaic diseases in Africa: A review*. Frontiers in Sustainable Food Systems. doi:10.3389/fsufs.2022.1076364. https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2022.1076364/full. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; CBSD symptom expression section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_035 — Status of Cassava Witches’ Broom Disease in the Philippines and Identification of Potential Pathogens by Metagenomic Analysis

- **Sitasi:** Landicho DM; Montañez RJM; Camagna M; Neang S; Bulasag AS; Magdaraog PM; Sato I; Takemoto D; Maejima K; Pinili MS; Chiba S (2024). *Status of Cassava Witches’ Broom Disease in the Philippines and Identification of Potential Pathogens by Metagenomic Analysis*. Biology (Basel) / MDPI. doi:10.3390/biology13070522. https://pmc.ncbi.nlm.nih.gov/articles/PMC11273669/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (3 baris)
- **Catatan:** Full HTML accessible; CWBD dry-season symptom expression sentence used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_036 — Penyakit “Leles” pada Tanaman Ubikayu: Bioekologi dan Cara Pengendaliannya

- **Sitasi:** Rahayu M; Saleh N (2013). *Penyakit “Leles” pada Tanaman Ubikayu: Bioekologi dan Cara Pengendaliannya*. Buletin Palawija / Kementerian Pertanian. https://garuda.kemdiktisaintek.go.id/documents/detail/621267. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (8 baris)
- **Catatan:** Abstract HTML accessible; original repository.pertanian.go.id DNS unavailable; root/stem rot and high-humidity/rainy-season sentence used. | Judul/penulis/tahun dari halaman Garuda (Buletin Palawija No. 26, 2013; Mudji Rahayu, Nasir Saleh); tidak ditemukan DOI di Crossref maupun halaman sumber.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_037 — Deteksi dan Sebaran Soybean Mosaic Virus (SMV) dan Soybean Stunt Virus (SSV) di Berbagai Sentra Produksi Kedelai di Indonesia

- **Sitasi:** Sulandari S; Hartono S; Maryudani YMS; Paradisa YB (2014). *Deteksi dan Sebaran Soybean Mosaic Virus (SMV) dan Soybean Stunt Virus (SSV) di Berbagai Sentra Produksi Kedelai di Indonesia*. Jurnal Perlindungan Tanaman Indonesia / UGM. doi:10.22146/jpti.15606. https://journal.ugm.ac.id/jpti/article/view/15606. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full text HTML accessible; SSV/SMV vector and field-condition sentences used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_039 — Exploring Bemisia tabaci Middle East-Asia Minor I and Mediterranean Cryptic Species Relationship with Cowpea Mild Mottle Virus and Their Dynamics in Soybean Fields

- **Sitasi:** Barreto da Silva F; Raposo RS; Campos SF; Uzan J; Marubayashi JM; Ribeiro-Junior MR; Nogueira AM; Martines CC; Bello VH; Muller C; Sartori MMP; Krause-Sakate R (2024). *Exploring Bemisia tabaci Middle East-Asia Minor I and Mediterranean Cryptic Species Relationship with Cowpea Mild Mottle Virus and Their Dynamics in Soybean Fields*. Insects / MDPI. doi:10.3390/insects15080624. https://pmc.ncbi.nlm.nih.gov/articles/PMC11354603/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; CPMMV whitefly vector and weather-related population sentence used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_052 — Dukungan Teknologi Pengembangan Ubi Kayu di Sumatera Barat

- **Sitasi:** Atman (2011). *Dukungan Teknologi Pengembangan Ubi Kayu di Sumatera Barat*. Jurnal Penelitian Pertanian Terapan. doi:10.25181/jppt.v11i2.224. https://jurnal.polinela.ac.id/jppt/article/download/224/189/432. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (7 baris)
- **Catatan:** Tabel 2 ketahanan varietas ubi kayu. | DOI dari halaman jurnal (Jurnal Penelitian Pertanian Terapan 11(2), 2011).; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_053 — Ketersediaan Teknologi dan Potensi Pengembangan Ubi Jalar di Papua

- **Sitasi:** Jermia Limbongan; Alberth Soplanit (2007). *Ketersediaan Teknologi dan Potensi Pengembangan Ubi Jalar di Papua*. Jurnal Litbang Pertanian. https://repository.pertanian.go.id/bitstreams/df1126df-d63b-4ef0-8913-315af6f825c0/download. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (3 baris)
- **Catatan:** Tabel 3 ketahanan kudis ubi jalar. | Jurnal Litbang Pertanian 26(4):131-138, 2007; tidak ditemukan DOI di Crossref.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_055 — Seleksi ubi kayu berdasarkan perbedaan waktu panen dan inisiasi kultur in vitro

- **Sitasi:** Nurhamidar Rahman; Hani Fitriani; Hartati; N. Sri Hartati (2015). *Seleksi ubi kayu berdasarkan perbedaan waktu panen dan inisiasi kultur in vitro*. Pros Sem Nas Masy Biodiv Indon. doi:10.13057/psnmbi/m010803. https://www.smujo.id/psnmbi/article/download/1365/1321/1293. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Fase vegetatif dan pengisian umbi ubi kayu.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_125 — Expanded range of cassava superelongation disease in the Caribbean island archipelago

- **Sitasi:** Tropical Agriculture (2025). *Expanded range of cassava superelongation disease in the Caribbean island archipelago*. Tropical Agriculture. https://journals.sta.uwi.edu/ojs/index.php/ta/article/view/9946. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Tidak ditemukan DOI di halaman jurnal; URL artikel.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_128 — Varietas Unggul Baru Padi untuk Mengantisipasi Ledakan Penyakit Tungro

- **Sitasi:** Fausiah T. Ladja; I Nyoman Widiarta (2012). *Varietas Unggul Baru Padi untuk Mengantisipasi Ledakan Penyakit Tungro*. IPTEK Tanaman Pangan. https://repository.pertanian.go.id/server/api/core/bitstreams/3bdd9da5-b440-48c0-a750-b12fae27e2e7/content. Diakses 2026-12-13.
- **Status:** `verified`
- **Dipakai untuk:** varietas (2 baris)
- **Catatan:** Full PDF accessible; data HDB Tukad Unda dan Tukad Balian pada hlm. 21; tidak ditemukan DOI di artikel.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_129 — Pengendalian Penyakit Tanaman Padi Berwawasan Lingkungan melalui Pengelolaan Komponen Epidemik

- **Sitasi:** Bambang Nuryanto (2018). *Pengendalian Penyakit Tanaman Padi Berwawasan Lingkungan melalui Pengelolaan Komponen Epidemik*. Jurnal Penelitian dan Pengembangan Pertanian / IAARD. doi:10.21082/jp3.v37n1.2018.p1-8. https://www.academia.edu/103555804/Pengendalian_Penyakit_Tanaman_Padi_Berwawasan_Lingkungan_Melalui_Pengelolaan_Komponen_Epidemik. Diakses 2026-12-13.
- **Status:** `verified`
- **Dipakai untuk:** varietas (4 baris)
- **Catatan:** Metadata artikel dan kutipan Tabel 1 terverifikasi; full text memerlukan akses Academia/DOI.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

## Publikasi Instansi / Extension

### SRC_EXT_003 — An Overview of Northern Corn Leaf Blight

- **Sitasi:** Wise K; Bergstrom G; Price T; Robertson A; Tenuta A (2023). *An Overview of Northern Corn Leaf Blight*. Crop Protection Network. doi:10.31274/cpn-20230425-0. https://cropprotectionnetwork.org/publications/an-overview-of-northern-corn-leaf-blight. Diakses 2026-11-14.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; Conditions that Favor Disease used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_004 — Northern Corn Leaf Blight

- **Sitasi:** Salgado JD; Schoenhals J; Paul PA (2016). *Northern Corn Leaf Blight*. Ohioline / Ohio State University Extension. https://ohioline.osu.edu/factsheet/plpath-cer-10. Diakses 2026-11-14.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Full HTML accessible; Disease Cycle and Epidemiology used.

### SRC_EXT_007 — Stewart's Wilt of Corn

- **Sitasi:** UMass Extension Vegetable Program (2013). *Stewart's Wilt of Corn*. UMass Extension. https://www.umass.edu/agriculture-food-environment/vegetable/fact-sheets/corn-stewarts-wilt. Diakses 2026-12-07.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Full HTML accessible via browser fetch 2026-12-07; Introduction/Identification used for phase claim.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv

### SRC_EXT_008 — Soybean Diseases

- **Sitasi:** Sweets LE; Wrather A (2008). *Soybean Diseases*. University of Missouri Extension. https://extension.missouri.edu/media/wysiwyg/Extensiondata/Pub/pdf/agguides/pests/ipm1002.pdf. Diakses 2026-11-14.
- **Status:** `blocked_403`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** GET returned 403; not used for evidence. | Bibliografi diverifikasi dari halaman MU Extension IPM1002 (arsip 2020): Laura E. Sweets dan Allen Wrather, revisi Juni 2008; judul dikoreksi dari 'Corn Diseases'.

### SRC_EXT_010 — Frogeye Leaf Spot of Soybean

- **Sitasi:** Abdullah Nahiyan; Lindsey Thiessen (2020). *Frogeye Leaf Spot of Soybean*. NC State Extension. https://content.ces.ncsu.edu/frogeye-leaf-spot-of-soybean-1. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; Disease Cycle and Conditions Favorable for Disease used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_011 — Target Spot of Soybean

- **Sitasi:** Andrew Ernst; Lindsey Thiessen (2020). *Target Spot of Soybean*. NC State Extension. https://content.ces.ncsu.edu/target-spot-of-soybean. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; Disease Cycle and Favorable Conditions for Disease used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_012 — Soybean Disease Diagnostic Series (PP1867)

- **Sitasi:** Samuel Markell; Richard Wade Webster; Dean Malvick (2024). *Soybean Disease Diagnostic Series (PP1867)*. North Dakota State University Extension. https://www.ndsu.edu/agriculture/extension/publications/soybean-disease-diagnostic-series. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (13 baris)
- **Catatan:** Full HTML accessible; Powdery mildew factors favoring development used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_014 — Cassava brown leaf spot (095)

- **Sitasi:** Helen Tsatsia; Grahame Jackson (2019). *Cassava brown leaf spot (095)*. Pacific Pests & Pathogens. https://apps.lucidcentral.org/ppp/text/web_full/entities/cassava_brown_leaf_spot_095.htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; Symptoms & Life Cycle used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_016 — Peanut Leaf Spots

- **Sitasi:** Barbara Shew (2020). *Peanut Leaf Spots*. NC State Extension. https://content.ces.ncsu.edu/early-leaf-spot-of-peanut-1. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; Disease Cycle and Factors That Favor Disease used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_017 — How to best manage powdery mildew in your mungbeans

- **Sitasi:** Lisa Kelly; Levente Kiss; Kirsty Owen; Neil Robinson (2025). *How to best manage powdery mildew in your mungbeans*. The Beatsheet / Queensland DPI. https://thebeatsheet.com.au/how-to-best-manage-powdery-mildew-in-your-mungbeans/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; closing disease-favouring conditions paragraph used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_020 — Ragged stunt (Rice Ragged Stunt Virus)

- **Sitasi:** IRRI; ACIAR; University of Queensland (2014). *Ragged stunt (Rice Ragged Stunt Virus)*. IRRI Rice Knowledge Bank / Lucidcentral. https://keyserver.lucidcentral.org/key-server/data/0e090d01-0209-460e-810c-0d060708030c/media/Html/Ragged_stunt_(Rice_Ragged_Stunt_Virus).htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan; patogen (3 baris)
- **Catatan:** Full HTML mirror accessible; Why and where it occurs section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv; 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_021 — Sweet Corn Diseases and Control Measures

- **Sitasi:** McGrath MT (2021). *Sweet Corn Diseases and Control Measures*. Cornell University. https://www.vegetables.cornell.edu/pest-management/disease-factsheets/sweet-corn-diseases-and-control-measures/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; Stewart's wilt favorable conditions used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_022 — Black Rot of Sweetpotato

- **Sitasi:** Quesada-Ocampo L (2023). *Black Rot of Sweetpotato*. NC State Extension. https://content.ces.ncsu.edu/black-rot-of-sweetpotato. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; favorable environmental conditions section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_023 — Fusarium wilt

- **Sitasi:** Ames T (n.d.). *Fusarium wilt*. Lucidcentral / Sweetpotato Diagnotes. https://keys.lucidcentral.org/keys/sweetpotato/key/Sweetpotato%20Diagnotes/Media/Html/TheProblems/DiseasesFungal/FusariumWilt/fusarium%20wilt.htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; Biology and ecology section used. | Tahun terbit tidak tercantum pada halaman Lucid Sweetpotato Diagnotes; penulis halaman: Teresa Ames.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_024 — Diseases of Corn (3)

- **Sitasi:** National Agriculture and Food Research Organization (NARO) (n.d.). *Diseases of Corn (3)*. National Agriculture and Food Research Organization (NARO). https://www.naro.go.jp/org/nilgs/diseases/contents/de3.htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; sheath blight section used. | Halaman NARO tidak mencantumkan tahun; judul dikoreksi dari 'Diseases of Forage Crops'.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_026 — Bacterial wilt of potatoes

- **Sitasi:** Department of Energy, Environment and Climate Action (DEECA), Victoria (2026). *Bacterial wilt of potatoes*. Agriculture Victoria. https://agriculture.vic.gov.au/biosecurity/plant-diseases/vegetable-diseases/bacterial-wilt-of-potatoes. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; environmental conditions and host list used. | Halaman Agriculture Victoria: 'Page last updated: 30 Oct 2026'.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_028 — Southern blight, southern stem blight, white mold

- **Sitasi:** Mullen J (2001). *Southern blight, southern stem blight, white mold*. The American Phytopathological Society. doi:10.1094/PHI-I-2001-0104-01. https://www.apsnet.org/edcenter/pdlessons/Pages/SouthernBlight.aspx. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; epidemiology section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_029 — Guide to Identification and Control of Cassava Diseases

- **Sitasi:** Moses E; Asafu-Agyei JN; Adubofour K; Adusei A (2007). *Guide to Identification and Control of Cassava Diseases*. International Society for Plant Pathology (ISPP). https://www.isppweb.org/foodsecurity_casava_diseases.asp. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan; pengendalian (46 baris)
- **Catatan:** Full HTML accessible; bud necrosis and root rot sections used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/external_controls.csv

### SRC_EXT_030 — White Leaf Spot of Cassava

- **Sitasi:** Plantix (PEAT GmbH) (n.d.). *White Leaf Spot of Cassava*. Plantix. https://plantix.net/en/library/plant-diseases/100218/white-leaf-spot-of-cassava/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; disease-favouring environmental conditions used. | Tidak ada tanggal terbit pada halaman Plantix; penulis korporat PEAT GmbH.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_034 — Cassava (manioc)

- **Sitasi:** PlantVillage, Penn State University (n.d.). *Cassava (manioc)*. PlantVillage / Penn State. https://plantvillage.psu.edu/topics/cassava-manioc/infos. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; white leaf spot and root rot sections used. | Halaman PlantVillage tidak mencantumkan tanggal terbit.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_038 — Fusarium Wilt of Soybean

- **Sitasi:** Rodriguez RG; Thiessen L (2020). *Fusarium Wilt of Soybean*. NC State Extension. https://content.ces.ncsu.edu/fusarium-wilt-of-soybean. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; conditions favoring disease development used. | Tanggal publikasi 4 September 2020 dari halaman NC State Extension.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_040 — Rice crop production guide

- **Sitasi:** Tamil Nadu Agricultural University (n.d.). *Rice crop production guide*. Tamil Nadu Agricultural University. https://tnagriculture.in/dashboard/CPG/01_Rice.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (3 baris)
- **Catatan:** Full PDF accessible; climate and rainfall requirements used. | PDF 'Crop Production Guide' tidak memuat tahun terbit; PDF dibuat 8 Februari 2021.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_041 — Growing Season Characteristics and Requirements in the Corn Belt (NCH-40)

- **Sitasi:** Neild RE; Newman JE (1990). *Growing Season Characteristics and Requirements in the Corn Belt (NCH-40)*. Purdue Extension. https://www.extension.purdue.edu/extmedia/NCh/NCH-40.html. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full HTML accessible; temperature requirements used. | Penulis dan tahun (RR 4/90) dari teks NCH-40; judul dikoreksi dari 'NCH-40 Corn Production'.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_042 — Sweetpotato

- **Sitasi:** James S; Polomski RF; Williamson J (2022). *Sweetpotato*. Clemson Home and Garden Information Center. https://hgic.clemson.edu/factsheet/sweet-potato/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full HTML accessible; soil requirement used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_043 — Groundnut cropping guide

- **Sitasi:** Desmae H; Sones K (2017). *Groundnut cropping guide*. ICRISAT / African Soil Health Consortium. https://oar.icrisat.org/10832/1/562-ASHC-English-Groundnut-A4-bw-lowres.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full PDF accessible; temperature requirement used. | Dari halaman hak cipta PDF: 'Haile Desmae and Keith Sones (2017) Groundnut cropping guide', CAB International/ASHC, CC BY 3.0.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_044 — Mungbean seed production training manual

- **Sitasi:** Nair RM (n.d.). *Mungbean seed production training manual*. LIFT / USAID. https://lift-fund.org/sites/lift-fund.org/files/publication/Mungbean_seed%20production%20training%20manual.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full PDF accessible; climate requirement used. | PDF 'Mungbean Seed Production Training Manual' (AVRDC) disusun oleh Ramakrishnan M. Nair; tahun terbit tidak tercantum.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_045 — Pertumbuhan Tanaman Padi

- **Sitasi:** Dinas Pertanian Kabupaten Buleleng (2019). *Pertumbuhan Tanaman Padi*. Dinas Pertanian Kabupaten Buleleng. https://distan.bulelengkab.go.id/informasi/detail/artikel/pertumbuhan-tanaman-padi-78. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (3 baris)
- **Catatan:** Fase vegetatif/reproduktif/pematangan IR64.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_047 — Perakitan Varietas Unggul Jagung Fungsional

- **Sitasi:** Yasin HG M; Sumarno; Nur A (2014). *Perakitan Varietas Unggul Jagung Fungsional*. Pusat Standardisasi Instrumen Tanaman Pangan. https://repository.pertanian.go.id/bitstreams/c34ce5be-0269-4039-9ecf-991f3cae2134/download. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Stadia pertumbuhan jagung VE-R6. | Dari halaman hak cipta PDF: M. Yasin HG, Sumarno, Amin Nur (2014), IAARD Press.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_048 — Budidaya dan Aneka Olahan Singkong

- **Sitasi:** Endah Wahyurini; Dyah Sugandini (n.d.). *Budidaya dan Aneka Olahan Singkong*. UPN Veteran Yogyakarta. http://eprints.upnyk.ac.id/34905/1/BUKU%20Budidaya%20dan%20Aneka%20Olahan%20Singkong.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Umur panen ubi kayu genjah dan dalam. | Tahun terbit tidak dapat diverifikasi karena server repositori UPNYK menolak koneksi; penulis dari metadata PDF.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_049 — Budidaya Ubi Jalar Lokal Unggulan di Dataran Tinggi Rejang Lebong

- **Sitasi:** Haryuni; Dodi Aprianto; Hefri Oktoyoki; Fitri Lestari (2021). *Budidaya Ubi Jalar Lokal Unggulan di Dataran Tinggi Rejang Lebong*. Universitas Bengkulu. https://agriculture.unib.ac.id/wp-content/uploads/2024/03/Buku-Budidaya-Ubi-Jalar-Lokal-Unggulan-Haryuni-dkk.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Pembentukan ubi sekitar 3 MST.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_050 — Teknologi Budidaya Kacang Tanah

- **Sitasi:** BRMP Banten (n.d.). *Teknologi Budidaya Kacang Tanah*. BRMP Banten. https://banten.brmp.pertanian.go.id/storage/assets/uploads/file/m9AONBGRCC0Tb8erW2BakeVg1NbfF7TDsT6KIkX1.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Periode kritis air dan umur panen kacang tanah. | Dokumen tidak mencantumkan penulis/tahun; penulis korporat BRMP Banten.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_051 — Teknologi Budidaya Tanaman Kacang Hijau

- **Sitasi:** Yulia Pradana (n.d.). *Teknologi Budidaya Tanaman Kacang Hijau*. BRMP Banten. https://banten.brmp.pertanian.go.id/storage/assets/uploads/file/sLkrvxddp5lydn26EqiVW8XVyLkF23GPpjDCgr7T.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Umur tanaman dan periode kritis kacang hijau. | Tahun terbit tidak tercantum pada dokumen; penulis dari metadata PDF (Yulia Pradana).; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_054 — 38 Varietas Unggul: Ubi Jalar

- **Sitasi:** Ayosebar (n.d.). *38 Varietas Unggul: Ubi Jalar*. Ayosebar. https://www.ayosebar.com/38-varietas-unggul/308-ubi-jalar. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (3 baris)
- **Catatan:** Deskripsi varietas Sukuh, Sari, Papua Solossa, Sawentar, Antin 1. | Halaman web tidak mencantumkan penulis/tanggal; konten varietas dirujuk dari Berita BPTP Sulawesi Selatan.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_057 — Weather and Rice

- **Sitasi:** International Rice Research Institute (IRRI) (1987). *Weather and Rice*. International Rice Research Institute. http://books.irri.org/9711041782_content.pdf. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Rice temperature requirement. | Dari halaman judul PDF: 'Weather and Rice', Proceedings 7-10 Apr 1986, IRRI, 1987.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_058 — Karakteristik Tanaman Kedelai

- **Sitasi:** Universitas Muhammadiyah Yogyakarta (n.d.). *Karakteristik Tanaman Kedelai*. Universitas Muhammadiyah Yogyakarta. http://repository.umy.ac.id/bitstream/handle/123456789/30357/6.%20BAB%20II.pdf?sequence=6. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Soybean temperature and rainfall requirements. | Metadata pengarang tidak dapat diambil (Cloudflare 403 pada repositori UMY); berkas yang dipakai adalah BAB II tesis.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_059 — Pengetahuan, Sikap, dan Tindakan Petani dalam Pengelolaan Hama dan Penyakit Tanaman Ubi Kayu (Manihot esculenta) di Kecamatan Ponjong, Kabupaten Gunungkidul, Yogyakarta

- **Sitasi:** Prasetyo FD (2019). *Pengetahuan, Sikap, dan Tindakan Petani dalam Pengelolaan Hama dan Penyakit Tanaman Ubi Kayu (Manihot esculenta) di Kecamatan Ponjong, Kabupaten Gunungkidul, Yogyakarta*. Universitas Muhammadiyah Yogyakarta. http://repository.umy.ac.id/bitstream/handle/123456789/30385/6.%20Bab%20II.pdf?sequence=6&isAllowed=y. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (3 baris)
- **Catatan:** Cassava temperature, rainfall, and soil requirements. | Dari halaman repositori UMY (arsip 2019): Febrian Dwi Prasetyo, 11 Oktober 2019; berkas yang dipakai adalah BAB II.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_062 — Cercospora Leaf Blight of Soybean

- **Sitasi:** Sarah Cochran; Lindsey Thiessen (2020). *Cercospora Leaf Blight of Soybean*. NC State Extension. https://content.ces.ncsu.edu/cercospora-blight-of-soybean. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Pathogen, disease cycle, and management sections.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_063 — Cercospora leaf blight and purple seed stain on soybean

- **Sitasi:** Dean Malvick (2018). *Cercospora leaf blight and purple seed stain on soybean*. University of Minnesota Extension. https://extension.umn.edu/agriculture/crop-production/soybean/cercospora-leaf-blight-and-purple-seed-stain-on-soybean. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Causal pathogen, symptoms, conditions, and management; reviewed 2018.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_121 — Post-harvest deterioration of cassava

- **Sitasi:** Food and Agriculture Organization of the United Nations (FAO) (n.d.). *Post-harvest deterioration of cassava*. FAO. https://www.fao.org/4/v4510e/V4510E04.htm. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Bagian Microbial deterioration of cassava: organisms involved.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_122 — Diseases of Soybean

- **Sitasi:** Glen L. Hartman (collator); American Phytopathological Society (2015). *Diseases of Soybean*. American Phytopathological Society (APS). https://www.apsnet.org/edcenter/resources/commonnames/Pages/Soybean.aspx. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Daftar nama penyakit kedelai; dipakai untuk sinonim Soybean stunt virus.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_123 — Rice grassy stunt

- **Sitasi:** International Rice Research Institute (IRRI) (n.d.). *Rice grassy stunt*. IRRI Rice Knowledge Bank. http://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/rice-grassy-stunt. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Fact sheet; what it does and why it matters.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_126 — Anthracnose of Soybean

- **Sitasi:** NC State Extension (n.d.). *Anthracnose of Soybean*. NC State Extension. https://content.ces.ncsu.edu/anthracnose-of-soybean. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Bagian Pathogen dan Symptoms.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

## Basis Data

### SRC_EXT_018 — Xanthomonas oryzae pv. oryzae (XANTOR) datasheet

- **Sitasi:** EPPO (2022). *Xanthomonas oryzae pv. oryzae (XANTOR) datasheet*. EPPO Global Database. https://gd.eppo.int/taxon/XANTOR/datasheet. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (10 baris)
- **Catatan:** Full HTML accessible; BIOLOGY section used for bacterial leaf blight. | Penulis korporat: EPPO (European and Mediterranean Plant Protection Organization).; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_060 — Cercospora kikuchii (CERCKI)

- **Sitasi:** EPPO (2026). *Cercospora kikuchii (CERCKI)*. EPPO Global Database. https://gd.eppo.int/taxon/CERCKI. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Overview: taxonomy and common names.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_061 — Cercospora kikuchii (Tak. Matsumoto & Tomoy.) M.W. Gardner

- **Sitasi:** Index Fungorum; Royal Botanic Gardens, Kew (2026). *Cercospora kikuchii (Tak. Matsumoto & Tomoy.) M.W. Gardner*. Index Fungorum. https://www.indexfungorum.org/Names/NamesRecord.asp?RecordID=252873. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Position in classification and basionym.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_064 — EPPO Global Database: Begomovirus (1BEGOG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Begomovirus (1BEGOG)*. EPPO Global Database. https://gd.eppo.int/taxon/1BEGOG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_065 — EPPO Global Database: Botryodiplodia (1BOTDG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Botryodiplodia (1BOTDG)*. EPPO Global Database. https://gd.eppo.int/taxon/1BOTDG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_066 — EPPO Global Database: Cercospora (1CERCG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Cercospora (1CERCG)*. EPPO Global Database. https://gd.eppo.int/taxon/1CERCG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_067 — EPPO Global Database: Colletotrichum (1COLLG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Colletotrichum (1COLLG)*. EPPO Global Database. https://gd.eppo.int/taxon/1COLLG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_068 — EPPO Global Database: Diplodia (1DIPDG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Diplodia (1DIPDG)*. EPPO Global Database. https://gd.eppo.int/taxon/1DIPDG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_069 — EPPO Global Database: Fusarium (1FUSAG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Fusarium (1FUSAG)*. EPPO Global Database. https://gd.eppo.int/taxon/1FUSAG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_070 — EPPO Global Database: Ipomovirus (1IPOMG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Ipomovirus (1IPOMG)*. EPPO Global Database. https://gd.eppo.int/taxon/1IPOMG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_071 — EPPO Global Database: Phytoplasma (1PHYPG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Phytoplasma (1PHYPG)*. EPPO Global Database. https://gd.eppo.int/taxon/1PHYPG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_072 — EPPO Global Database: Phytophthora (1PHYTG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Phytophthora (1PHYTG)*. EPPO Global Database. https://gd.eppo.int/taxon/1PHYTG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_073 — EPPO Global Database: Peronosclerospora (1PRSCG)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Peronosclerospora (1PRSCG)*. EPPO Global Database. https://gd.eppo.int/taxon/1PRSCG. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_074 — EPPO Global Database: Potyvirus phaseovulgaris (BCMV00)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Potyvirus phaseovulgaris (BCMV00)*. EPPO Global Database. https://gd.eppo.int/taxon/BCMV00. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_075 — EPPO Global Database: Ceratocystis fimbriata (CERAFI)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Ceratocystis fimbriata (CERAFI)*. EPPO Global Database. https://gd.eppo.int/taxon/CERAFI. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_076 — EPPO Global Database: Passalora manihotis (CERCCB)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Passalora manihotis (CERCCB)*. EPPO Global Database. https://gd.eppo.int/taxon/CERCCB. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_077 — EPPO Global Database: Cercospora canescens (CERCCN)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Cercospora canescens (CERCCN)*. EPPO Global Database. https://gd.eppo.int/taxon/CERCCN. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_078 — EPPO Global Database: Cercospora sojina (CERCSO)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Cercospora sojina (CERCSO)*. EPPO Global Database. https://gd.eppo.int/taxon/CERCSO. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_079 — EPPO Global Database: Cucumovirus CMV (CMV000)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Cucumovirus CMV (CMV000)*. EPPO Global Database. https://gd.eppo.int/taxon/CMV000. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_080 — EPPO Global Database: Bipolaris maydis (COCHHE)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Bipolaris maydis (COCHHE)*. EPPO Global Database. https://gd.eppo.int/taxon/COCHHE. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_081 — EPPO Global Database: Colletotrichum truncatum (COLLDU)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Colletotrichum truncatum (COLLDU)*. EPPO Global Database. https://gd.eppo.int/taxon/COLLDU. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_082 — EPPO Global Database: Colletotrichum gloeosporioides sensu lato (COLLGL)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Colletotrichum gloeosporioides sensu lato (COLLGL)*. EPPO Global Database. https://gd.eppo.int/taxon/COLLGL. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_083 — EPPO Global Database: Corynespora cassiicola (CORYCA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Corynespora cassiicola (CORYCA)*. EPPO Global Database. https://gd.eppo.int/taxon/CORYCA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_084 — EPPO Global Database: Carlavirus vignae (CPMMV0)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Carlavirus vignae (CPMMV0)*. EPPO Global Database. https://gd.eppo.int/taxon/CPMMV0. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_085 — EPPO Global Database: Elsinoë batatas (ELSIBA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Elsinoë batatas (ELSIBA)*. EPPO Global Database. https://gd.eppo.int/taxon/ELSIBA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (6 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_086 — EPPO Global Database: Erysiphe polygoni (ERYSPO)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Erysiphe polygoni (ERYSPO)*. EPPO Global Database. https://gd.eppo.int/taxon/ERYSPO. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_087 — EPPO Global Database: Fusarium oxysporum (FUSAOX)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Fusarium oxysporum (FUSAOX)*. EPPO Global Database. https://gd.eppo.int/taxon/FUSAOX. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_088 — EPPO Global Database: Laetiporus sulphureus (LAETSU)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Laetiporus sulphureus (LAETSU)*. EPPO Global Database. https://gd.eppo.int/taxon/LAETSU. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_089 — EPPO Global Database: Erysiphe diffusa (MCRSDI)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Erysiphe diffusa (MCRSDI)*. EPPO Global Database. https://gd.eppo.int/taxon/MCRSDI. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_090 — EPPO Global Database: Cercospora arachidicola (MYCOAR)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Cercospora arachidicola (MYCOAR)*. EPPO Global Database. https://gd.eppo.int/taxon/MYCOAR. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_091 — EPPO Global Database: Nothopassalora personata (MYCOBE)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Nothopassalora personata (MYCOBE)*. EPPO Global Database. https://gd.eppo.int/taxon/MYCOBE. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_092 — EPPO Global Database: Pseudocercospora cruenta (MYCOCR)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Pseudocercospora cruenta (MYCOCR)*. EPPO Global Database. https://gd.eppo.int/taxon/MYCOCR. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_093 — EPPO Global Database: Clarohilum henningsii (MYCOMH)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Clarohilum henningsii (MYCOMH)*. EPPO Global Database. https://gd.eppo.int/taxon/MYCOMH. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (6 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_094 — EPPO Global Database: Potyvirus arachidis (PEMOV0)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Potyvirus arachidis (PEMOV0)*. EPPO Global Database. https://gd.eppo.int/taxon/PEMOV0. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_095 — EPPO Global Database: Peronospora manshurica (PEROMA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Peronospora manshurica (PEROMA)*. EPPO Global Database. https://gd.eppo.int/taxon/PEROMA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_096 — EPPO Global Database: Phakopsora meibomiae (PHAKME)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Phakopsora meibomiae (PHAKME)*. EPPO Global Database. https://gd.eppo.int/taxon/PHAKME. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_097 — EPPO Global Database: Phakopsora pachyrhizi (PHAKPA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Phakopsora pachyrhizi (PHAKPA)*. EPPO Global Database. https://gd.eppo.int/taxon/PHAKPA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (5 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_098 — EPPO Global Database: Pantoea stewartii (PNTOST)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Pantoea stewartii (PNTOST)*. EPPO Global Database. https://gd.eppo.int/taxon/PNTOST. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_099 — EPPO Global Database: Peronosclerospora maydis (PRSCMA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Peronosclerospora maydis (PRSCMA)*. EPPO Global Database. https://gd.eppo.int/taxon/PRSCMA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_100 — EPPO Global Database: Pseudomonas syringae (PSDMSX)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Pseudomonas syringae (PSDMSX)*. EPPO Global Database. https://gd.eppo.int/taxon/PSDMSX. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_101 — EPPO Global Database: Puccinia arachidis (PUCCAR)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Puccinia arachidis (PUCCAR)*. EPPO Global Database. https://gd.eppo.int/taxon/PUCCAR. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_102 — EPPO Global Database: Puccinia polysora (PUCCPY)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Puccinia polysora (PUCCPY)*. EPPO Global Database. https://gd.eppo.int/taxon/PUCCPY. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_103 — EPPO Global Database: Pyricularia grisea (PYRIGR)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Pyricularia grisea (PYRIGR)*. EPPO Global Database. https://gd.eppo.int/taxon/PYRIGR. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (5 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_104 — EPPO Global Database: Pyricularia oryzae (PYRIOR)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Pyricularia oryzae (PYRIOR)*. EPPO Global Database. https://gd.eppo.int/taxon/PYRIOR. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_105 — EPPO Global Database: Ralstonia solanacearum (RALSSL)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Ralstonia solanacearum (RALSSL)*. EPPO Global Database. https://gd.eppo.int/taxon/RALSSL. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_106 — EPPO Global Database: Tenuivirus oryzabrevis (RGSV00)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Tenuivirus oryzabrevis (RGSV00)*. EPPO Global Database. https://gd.eppo.int/taxon/RGSV00. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_107 — EPPO Global Database: Rhizoctonia solani (RHIZSO)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Rhizoctonia solani (RHIZSO)*. EPPO Global Database. https://gd.eppo.int/taxon/RHIZSO. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_108 — EPPO Global Database: Oryzavirus oryzae (RRSV00)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Oryzavirus oryzae (RRSV00)*. EPPO Global Database. https://gd.eppo.int/taxon/RRSV00. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_109 — EPPO Global Database: Tungrovirus oryzae (RTBV00)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Tungrovirus oryzae (RTBV00)*. EPPO Global Database. https://gd.eppo.int/taxon/RTBV00. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_110 — EPPO Global Database: Waikavirus oryzae (RTSV00)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Waikavirus oryzae (RTSV00)*. EPPO Global Database. https://gd.eppo.int/taxon/RTSV00. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_111 — EPPO Global Database: Athelia rolfsii (SCLORO)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Athelia rolfsii (SCLORO)*. EPPO Global Database. https://gd.eppo.int/taxon/SCLORO. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_112 — EPPO Global Database: Potyvirus glycitessellati (SMV000)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Potyvirus glycitessellati (SMV000)*. EPPO Global Database. https://gd.eppo.int/taxon/SMV000. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_113 — EPPO Global Database: Carlavirus chloroipomoeae (SPCFV0)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Carlavirus chloroipomoeae (SPCFV0)*. EPPO Global Database. https://gd.eppo.int/taxon/SPCFV0. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_114 — EPPO Global Database: Potyvirus batataplumei (SPFMV0)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Potyvirus batataplumei (SPFMV0)*. EPPO Global Database. https://gd.eppo.int/taxon/SPFMV0. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_115 — EPPO Global Database: Elsinoë brasiliensis (SPHAMA)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Elsinoë brasiliensis (SPHAMA)*. EPPO Global Database. https://gd.eppo.int/taxon/SPHAMA. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_116 — EPPO Global Database: Ipomovirus lenisbatatae (SPMMV0)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Ipomovirus lenisbatatae (SPMMV0)*. EPPO Global Database. https://gd.eppo.int/taxon/SPMMV0. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (3 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_117 — EPPO Global Database: Xanthomonas phaseoli pv. manihotis (XANTMN)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Xanthomonas phaseoli pv. manihotis (XANTMN)*. EPPO Global Database. https://gd.eppo.int/taxon/XANTMN. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (6 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_118 — EPPO Global Database: Xanthomonas oryzae (XANTOZ)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Xanthomonas oryzae (XANTOZ)*. EPPO Global Database. https://gd.eppo.int/taxon/XANTOZ. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_119 — EPPO Global Database: Xanthomonas axonopodis (XANTXX)

- **Sitasi:** EPPO (2026). *EPPO Global Database: Xanthomonas axonopodis (XANTXX)*. EPPO Global Database. https://gd.eppo.int/taxon/XANTXX. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Taksonomi dan nama umum; diakses 12 Des 2026.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_124 — Phakopsora meibomiae (soybean rust)

- **Sitasi:** CABI (2021). *Phakopsora meibomiae (soybean rust)*. CABI Compendium. doi:10.1079/cpc.40018.20210100404. https://doi.org/10.1079/cpc.40018.20210100404. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (1 baris)
- **Catatan:** Abstract: P. meibomiae is a rust native to tropical and subtropical Americas.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

### SRC_EXT_127 — NCBI Taxonomy: Fungi

- **Sitasi:** National Center for Biotechnology Information (NCBI) (2026). *NCBI Taxonomy: Fungi*. National Center for Biotechnology Information. https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=4751. Diakses 2026-12-12.
- **Status:** `verified`
- **Dipakai untuk:** patogen (2 baris)
- **Catatan:** Lineage taksonomi Fungi.; dipakai di: 03_knowledge_tables/curated/PATHOGEN/pathogen_profile_evidence.csv

## Repositori Akademik

### SRC_EXT_046 — Pengaruh Kombinasi Jenis dan Ketebalan Mulsa pada Tanaman Kedelai (Glycine max (L.) Merill)

- **Sitasi:** Sari MY (2017). *Pengaruh Kombinasi Jenis dan Ketebalan Mulsa pada Tanaman Kedelai (Glycine max (L.) Merill)*. Universitas Brawijaya Repository. https://repository.ub.ac.id/id/eprint/4874/2/BAB%20II.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (6 baris)
- **Catatan:** Fase VE-R8 dan umur hst kedelai. | Dari halaman repositori UB: Maria Yunita Sari (2017), skripsi Sarjana, Universitas Brawijaya; berkas yang dipakai adalah BAB II.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

## Ontologi Rujukan

### SRC_ONTO_GRIP — GRIP Disease Management Ontology

- **Sitasi:** GRIP, Kansas State University (n.d.). *GRIP Disease Management Ontology*. Kansas State University. https://gwsp.cs.ksu.edu/disease-management/. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/disease-management.ttl; used for SKOS alignment | Metadata ontologi: dcterms:creator 'GRIP, Kansas State University'; tahun tidak tercantum.

### SRC_ONTO_PSO — Plant Stress Ontology (PSO)

- **Sitasi:** Planteome (2026). *Plant Stress Ontology (PSO)*. OBO Foundry. http://purl.obolibrary.org/obo/pso.owl. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/pso.owl; used for SKOS alignment | Versi 2026-01-08; kontak OBO Foundry: Laurel Cooper (Planteome).

### SRC_ONTO_RICEDO — Rice Disease Ontology (RiceDO) v1.2

- **Sitasi:** Asian Institute of Technology (AIT) (2020). *Rice Disease Ontology (RiceDO) v1.2*. AIT. http://www.ait.ac.th/riceman/RiceDO/v1.2. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/RiceDO.owl; used for SKOS alignment | Metadata ontologi: oboInOwl#date 18:06:2020.

## Kurasi Pakar

### KURASI_PAKAR — Kurasi pakar tim TaniCare

- **Sitasi:** Tim TaniCare Kelompok 5 (2026). *Kurasi pakar tim TaniCare*. Tim TaniCare Kelompok 5.
- **Status:** `verified`
- **Dipakai untuk:** fase; intensitas (62 baris)
- **Artefak lokal:** `03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv`
- **Catatan:** Pemetaan fase penyakit hasil kurasi pakar, bukan klaim dari dokumen sumber.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/M3/practice_frequency.csv

## Sumber yang Dikecualikan / Tidak Dipakai sebagai Bukti

| Sumber | Status | Alasan |
|---|---|---|
| DOC003 | `excluded` | Disalin dari halaman kolofon PDF (halaman 2); ISBN 978-979-1159-64-7; Penanggung jawab: Kepala Puslitbang Tanaman Pangan Dr. I Made Jana Mejaya; Halaman cetak 1 = halaman PDF 9; total 48 halaman cetak; extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC003_cost_effective_full-71122ed5_c9e9cb8e; quality_status:warning; blocks_context_missing:1; tables_with_concerns:7; Di luar cakupan 7 tanaman (porang); tidak dipakai sebagai bukti. |
| SRC_EXT_006 | `verified_access_vector_only` | Bemisia tabaci field population study; not direct CBSD or CMBs disease environment. |
| SRC_EXT_008 | `blocked_403` | GET returned 403; not used for evidence. | Bibliografi diverifikasi dari halaman MU Extension IPM1002 (arsip 2020): Laura E. Sweets dan Allen Wrather, revisi Juni 2008; judul dikoreksi dari 'Corn Diseases'. |
| SRC_EXT_009 | `binary_pdf` | Teks PDF berhasil diekstrak untuk bibliografi; tidak dipakai sebagai bukti (0 fakta). | Bibliografi diambil dari teks PDF: African Journal of Virology Research 6(3):1-8, Maret 2012; judul dikoreksi; penerbit tidak menerbitkan DOI. |

## Sumber Terverifikasi yang Belum Dipakai

Sumber berikut terdaftar dan lolos verifikasi, tetapi belum menjadi bukti fakta mana pun.

| Sumber | Judul |
|---|---|
| SRC_EXT_004 | Northern Corn Leaf Blight |
| SRC_ONTO_GRIP | GRIP Disease Management Ontology |
| SRC_ONTO_PSO | Plant Stress Ontology (PSO) |
| SRC_ONTO_RICEDO | Rice Disease Ontology (RiceDO) v1.2 |
