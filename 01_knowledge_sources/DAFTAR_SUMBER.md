# Daftar Sumber Data — KBR TaniCare

> Dibuat otomatis oleh `03_knowledge_tables/src/build_sources.py` pada 2026-12-07.
> Jangan diedit manual. Scope: 7 tanaman (Padi, Kedelai, Jagung, Ubi Jalar, Ubi Kayu, Kacang Tanah, Kacang Hijau).

## Ringkasan

| Kelompok | Terdaftar | Terpakai | Baris/fakta |
|---|---:|---:|---:|
| Buku dan Dokumen Lokal | 6 | 5 | 2000 |
| Artikel Jurnal | 19 | 18 | 84 |
| Publikasi Instansi / Extension | 36 | 34 | 160 |
| Basis Data | 1 | 1 | 10 |
| Repositori Akademik | 1 | 1 | 6 |
| Ontologi Rujukan | 3 | 0 | 0 |
| Kurasi Pakar | 1 | 1 | 50 |
| Sumber Lain | 1 | 0 | 0 |
| **Total** | **68** | **60** | **2310** |

Status verifikasi: `binary_pdf` = 1, `blocked_403` = 1, `excluded` = 1, `verified` = 64, `verified_access_vector_only` = 1

Catatan: PDF asli tidak disertakan di repo (lihat `.gitignore`). Yang tersedia adalah artefak ekstraksi teks di `02_extraction/` dan `00_sumber_data/`.

## Buku dan Dokumen Lokal

### DOC002 — Penyakit Tanaman dan Pengendaliannya

- **Sitasi:** Evan Purnama Ramdan; Lina Budiarti; Nur Kholida Wulansari; Resti Fajarfika; Riana Murti Handayani; Ratna Dwi Hirma Windriyati; Junairiah; Dwiwiyati Nurul Septariani; Arsi; Muzayyanah Rahmiyah; Wenni Tania Defriyanti; Muh. Adiwena; Akhmad Faisal Malik; Ankardiansyah Pandu Pradana; Muhammad Asril (2021). *Penyakit Tanaman dan Pengendaliannya*. Yayasan Kita Menulis. Diakses 2026-10-31.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; gejala; keparahan; lingkungan; patogen; pengendalian; penyakit; tanaman (1641 baris)
- **Artefak lokal:** `02_extraction/llamaparse/baseline/DOC002.blocks.jsonl`
- **Catatan:** Disalin dari halaman hak cipta PDF (halaman 6); ISBN 978-623-342-079-2; Cetakan 1, Mei 2021; extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC002_cost_effective_full-fb503f92_fbfce257; quality_status:warning; dipakai di: 03_knowledge_tables/auto/DOC002_md/DOC002_enrichment_facts.csv; 03_knowledge_tables/curated/DOC002/controls.csv; 03_knowledge_tables/curated/DOC002/disease_pathogen.csv; 03_knowledge_tables/curated/DOC002/diseases.csv; 03_knowledge_tables/curated/DOC002/pathogens.csv; 03_knowledge_tables/curated/DOC002/symptoms.csv; 03_knowledge_tables/curated/DOC002/ubi_kayu_tabel_5.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_practices.csv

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
- **Dipakai untuk:** faktor_risiko; fase; gejala; keparahan; patogen; pengendalian; penyakit; tanaman (110 baris)
- **Artefak lokal:** `02_extraction/extracted_text/DOC005.md`
- **Catatan:** Disalin dari halaman kolofon PDF (halaman 5); ISBN 978-602-5421-03-7; Halaman cetak 1 = halaman PDF 14; total 84 halaman PDF; Tiga inang: kedelai, kacang tanah, dan kacang hijau; extracted_with_llamaparse; parser_tier:agentic; parser_version:latest; parser_run_id:DOC005_agentic_full-d2aec48f_733d33b7; quality_status:warning; blocks_context_missing:42; tables_with_concerns:12; dipakai di: 03_knowledge_tables/auto/DOC002_md/DOC002_enrichment_facts.csv; 03_knowledge_tables/curated/DOC005/controls.csv; 03_knowledge_tables/curated/DOC005/disease_pathogen.csv; 03_knowledge_tables/curated/DOC005/diseases.csv; 03_knowledge_tables/curated/DOC005/pathogens.csv; 03_knowledge_tables/curated/DOC005/plants.csv; 03_knowledge_tables/curated/DOC005/symptoms.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/plant_practices.csv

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

- **Sitasi:** Bhusal K; Sagar GC; Bhattarai K (2019). *A Review of Rice Tungro Virus in Nepal*. Journal of Plant Sciences and Crop Protection / Annex Publishers. https://annexpublishers.co/full-text/JPSCP/2101/A-Review-of-Rice-Tungro-Virus-in-Nepal.php. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; Epidemiology section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_025 — Effect of temperature on sweet potato virus disease symptom expression

- **Sitasi:** Sseremba G; Mukasa S; Kyamanywa S (2017). *Effect of temperature on sweet potato virus disease symptom expression*. African Journal of Agricultural Research. https://academicjournals.org/journal/AJAR/article-full-text/2EE2FF565086. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; SPVD temperature result used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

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

### SRC_EXT_036 — PENYAKIT ”LELES” PADA TANAMAN UBIKAYU BIOEKOLOGI DAN CARA PENGENDALIANNYA

- **Sitasi:** Rahayu M; Saleh N (2013). *PENYAKIT ”LELES” PADA TANAMAN UBIKAYU BIOEKOLOGI DAN CARA PENGENDALIANNYA*. Buletin Palawija / Kementerian Pertanian. https://garuda.kemdiktisaintek.go.id/documents/detail/621267. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (8 baris)
- **Catatan:** Abstract HTML accessible; original repository.pertanian.go.id DNS unavailable; root/stem rot and high-humidity/rainy-season sentence used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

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

- **Sitasi:** Atman (2011). *Dukungan Teknologi Pengembangan Ubi Kayu di Sumatera Barat*. Jurnal Penelitian Pertanian Terapan. https://jurnal.polinela.ac.id/jppt/article/download/224/189/432. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (7 baris)
- **Catatan:** Tabel 2 ketahanan varietas ubi kayu.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_053 — Ketersediaan Teknologi dan Potensi Pengembangan Ubi Jalar di Papua

- **Sitasi:** Jermia Limbongan; Alberth Soplanit (2007). *Ketersediaan Teknologi dan Potensi Pengembangan Ubi Jalar di Papua*. Jurnal Litbang Pertanian. https://repository.pertanian.go.id/bitstreams/df1126df-d63b-4ef0-8913-315af6f825c0/download. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (4 baris)
- **Catatan:** Tabel 3 ketahanan kudis ubi jalar.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_055 — Seleksi ubi kayu berdasarkan perbedaan waktu panen dan inisiasi kultur in vitro

- **Sitasi:** Nurhamidar Rahman; Hani Fitriani; Hartati; N. Sri Hartati (2015). *Seleksi ubi kayu berdasarkan perbedaan waktu panen dan inisiasi kultur in vitro*. Pros Sem Nas Masy Biodiv Indon. doi:10.13057/psnmbi/m010803. https://www.smujo.id/psnmbi/article/download/1365/1321/1293. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Fase vegetatif dan pengisian umbi ubi kayu.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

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

### SRC_EXT_008 — Corn Diseases

- **Sitasi:** Tanpa penulis (t.t.). *Corn Diseases*. University of Missouri Extension. https://extension.missouri.edu/media/wysiwyg/Extensiondata/Pub/pdf/agguides/pests/ipm1002.pdf. Diakses 2026-11-14.
- **Status:** `blocked_403`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** GET returned 403; not used for evidence.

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
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML mirror accessible; Why and where it occurs section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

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

- **Sitasi:** Ames T (t.t.). *Fusarium wilt*. Lucidcentral / Sweetpotato Diagnotes. https://keys.lucidcentral.org/keys/sweetpotato/key/Sweetpotato%20Diagnotes/Media/Html/TheProblems/DiseasesFungal/FusariumWilt/fusarium%20wilt.htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (6 baris)
- **Catatan:** Full HTML accessible; Biology and ecology section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_024 — Diseases of Forage Crops

- **Sitasi:** Tanpa penulis (t.t.). *Diseases of Forage Crops*. National Agriculture and Food Research Organization (NARO). https://www.naro.go.jp/org/nilgs/diseases/contents/de3.htm. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; sheath blight section used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_026 — Bacterial wilt of potatoes

- **Sitasi:** Department of Energy Environment and Climate Action (t.t.). *Bacterial wilt of potatoes*. Agriculture Victoria. https://agriculture.vic.gov.au/biosecurity/plant-diseases/vegetable-diseases/bacterial-wilt-of-potatoes. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; environmental conditions and host list used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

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

- **Sitasi:** Tanpa penulis (t.t.). *White Leaf Spot of Cassava*. Plantix. https://plantix.net/en/library/plant-diseases/100218/white-leaf-spot-of-cassava/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; disease-favouring environmental conditions used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_034 — Cassava (manioc)

- **Sitasi:** Tanpa penulis (t.t.). *Cassava (manioc)*. PlantVillage / Penn State. https://plantvillage.psu.edu/topics/cassava-manioc/infos. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; lingkungan (2 baris)
- **Catatan:** Full HTML accessible; white leaf spot and root rot sections used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_038 — Fusarium Wilt of Soybean

- **Sitasi:** Rodriguez RG; Thiessen L (t.t.). *Fusarium Wilt of Soybean*. NC State Extension. https://content.ces.ncsu.edu/fusarium-wilt-of-soybean. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (4 baris)
- **Catatan:** Full HTML accessible; conditions favoring disease development used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

### SRC_EXT_040 — Rice crop production guide

- **Sitasi:** Tamil Nadu Agricultural University (t.t.). *Rice crop production guide*. Tamil Nadu Agricultural University. https://tnagriculture.in/dashboard/CPG/01_Rice.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (1 baris)
- **Catatan:** Full PDF accessible; climate and rainfall requirements used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_041 — NCH-40 Corn Production

- **Sitasi:** Purdue University Cooperative Extension Service (t.t.). *NCH-40 Corn Production*. Purdue Extension. https://www.extension.purdue.edu/extmedia/NCh/NCH-40.html. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full HTML accessible; temperature requirements used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_042 — Sweetpotato

- **Sitasi:** James S; Polomski RF; Williamson J (2022). *Sweetpotato*. Clemson Home and Garden Information Center. https://hgic.clemson.edu/factsheet/sweet-potato/. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full HTML accessible; soil requirement used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_043 — Groundnut cropping guide

- **Sitasi:** Tanpa penulis (t.t.). *Groundnut cropping guide*. ICRISAT / African Soil Health Consortium. https://oar.icrisat.org/10832/1/562-ASHC-English-Groundnut-A4-bw-lowres.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full PDF accessible; temperature requirement used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_044 — Mungbean seed production training manual

- **Sitasi:** Tanpa penulis (t.t.). *Mungbean seed production training manual*. LIFT / USAID. https://lift-fund.org/sites/lift-fund.org/files/publication/Mungbean_seed%20production%20training%20manual.pdf. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Full PDF accessible; climate requirement used.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_045 — Pertumbuhan Tanaman Padi

- **Sitasi:** Dinas Pertanian Kabupaten Buleleng (2019). *Pertumbuhan Tanaman Padi*. Dinas Pertanian Kabupaten Buleleng. https://distan.bulelengkab.go.id/informasi/detail/artikel/pertumbuhan-tanaman-padi-78. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (3 baris)
- **Catatan:** Fase vegetatif/reproduktif/pematangan IR64.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_047 — Perakitan Varietas Unggul Jagung Fungsional

- **Sitasi:** Tanpa penulis (t.t.). *Perakitan Varietas Unggul Jagung Fungsional*. Pusat Standardisasi Instrumen Tanaman Pangan. https://repository.pertanian.go.id/bitstreams/c34ce5be-0269-4039-9ecf-991f3cae2134/download. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Stadia pertumbuhan jagung VE-R6.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_048 — Budidaya dan Aneka Olahan Singkong

- **Sitasi:** Endah Wahyurini; Dyah Sugandini (t.t.). *Budidaya dan Aneka Olahan Singkong*. UPN Veteran Yogyakarta. http://eprints.upnyk.ac.id/34905/1/BUKU%20Budidaya%20dan%20Aneka%20Olahan%20Singkong.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Umur panen ubi kayu genjah dan dalam.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_049 — Budidaya Ubi Jalar Lokal Unggulan di Dataran Tinggi Rejang Lebong

- **Sitasi:** Haryuni; Dodi Aprianto; Hefri Oktoyoki; Fitri Lestari (2021). *Budidaya Ubi Jalar Lokal Unggulan di Dataran Tinggi Rejang Lebong*. Universitas Bengkulu. https://agriculture.unib.ac.id/wp-content/uploads/2024/03/Buku-Budidaya-Ubi-Jalar-Lokal-Unggulan-Haryuni-dkk.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (2 baris)
- **Catatan:** Pembentukan ubi sekitar 3 MST.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_050 — Teknologi Budidaya Kacang Tanah

- **Sitasi:** Tanpa penulis (t.t.). *Teknologi Budidaya Kacang Tanah*. BRMP Banten. https://banten.brmp.pertanian.go.id/storage/assets/uploads/file/m9AONBGRCC0Tb8erW2BakeVg1NbfF7TDsT6KIkX1.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Periode kritis air dan umur panen kacang tanah.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_051 — Teknologi Budidaya Tanaman Kacang Hijau

- **Sitasi:** Yulia Pradana (t.t.). *Teknologi Budidaya Tanaman Kacang Hijau*. BRMP Banten. https://banten.brmp.pertanian.go.id/storage/assets/uploads/file/sLkrvxddp5lydn26EqiVW8XVyLkF23GPpjDCgr7T.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (4 baris)
- **Catatan:** Umur tanaman dan periode kritis kacang hijau.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

### SRC_EXT_054 — 38 Varietas Unggul: Ubi Jalar

- **Sitasi:** Tanpa penulis (t.t.). *38 Varietas Unggul: Ubi Jalar*. Ayosebar. https://www.ayosebar.com/38-varietas-unggul/308-ubi-jalar. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** varietas (3 baris)
- **Catatan:** Deskripsi varietas Sukuh; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/external_varieties.csv

### SRC_EXT_057 — Weather and Rice

- **Sitasi:** Tanpa penulis (t.t.). *Weather and Rice*. International Rice Research Institute. http://books.irri.org/9711041782_content.pdf. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (1 baris)
- **Catatan:** Rice temperature requirement.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_058 — Karakteristik Tanaman Kedelai

- **Sitasi:** Tanpa penulis (t.t.). *Karakteristik Tanaman Kedelai*. Universitas Muhammadiyah Yogyakarta. http://repository.umy.ac.id/bitstream/handle/123456789/30357/6.%20BAB%20II.pdf?sequence=6. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (2 baris)
- **Catatan:** Soybean temperature and rainfall requirements.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

### SRC_EXT_059 — Karakteristik Tanaman Ubi Kayu

- **Sitasi:** Tanpa penulis (t.t.). *Karakteristik Tanaman Ubi Kayu*. Universitas Muhammadiyah Yogyakarta. http://repository.umy.ac.id/bitstream/handle/123456789/30385/6.%20Bab%20II.pdf?sequence=6&isAllowed=y. Diakses 2026-12-04.
- **Status:** `verified`
- **Dipakai untuk:** lingkungan; tanah (3 baris)
- **Catatan:** Cassava temperature, rainfall, and soil requirements.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_conditions.csv

## Basis Data

### SRC_EXT_018 — Xanthomonas oryzae pv. oryzae (XANTOR) datasheet

- **Sitasi:** Tanpa penulis (2022). *Xanthomonas oryzae pv. oryzae (XANTOR) datasheet*. EPPO Global Database. https://gd.eppo.int/taxon/XANTOR/datasheet. Diakses 2026-11-15.
- **Status:** `verified`
- **Dipakai untuk:** faktor_risiko; fase; lingkungan (10 baris)
- **Catatan:** Full HTML accessible; BIOLOGY section used for bacterial leaf blight.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/environment_observations.csv; 03_knowledge_tables/curated/EXTERNAL_ENV/evidence_cards.csv

## Repositori Akademik

### SRC_EXT_046 — Karakteristik Tanaman Kedelai

- **Sitasi:** Tanpa penulis (t.t.). *Karakteristik Tanaman Kedelai*. Universitas Brawijaya Repository. https://repository.ub.ac.id/id/eprint/4874/2/BAB%20II.pdf. Diakses 2026-11-25.
- **Status:** `verified`
- **Dipakai untuk:** fase (6 baris)
- **Catatan:** Fase VE-R8 dan umur hst kedelai.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/plant_growth_phases.csv

## Ontologi Rujukan

### SRC_ONTO_GRIP — GRIP Disease Management Ontology

- **Sitasi:** Tanpa penulis (t.t.). *GRIP Disease Management Ontology*. Kansas State University. https://gwsp.cs.ksu.edu/disease-management/. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/disease-management.ttl; used for SKOS alignment

### SRC_ONTO_PSO — Plant Stress Ontology (PSO)

- **Sitasi:** Tanpa penulis (t.t.). *Plant Stress Ontology (PSO)*. OBO Foundry. http://purl.obolibrary.org/obo/pso.owl. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/pso.owl; used for SKOS alignment

### SRC_ONTO_RICEDO — Rice Disease Ontology (RiceDO) v1.2

- **Sitasi:** Tanpa penulis (t.t.). *Rice Disease Ontology (RiceDO) v1.2*. AIT. http://www.ait.ac.th/riceman/RiceDO/v1.2. Diakses 2026-11-26.
- **Status:** `verified`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** Local artifact 07_existing_kb/RiceDO.owl; used for SKOS alignment

## Kurasi Pakar

### KURASI_PAKAR — Kurasi pakar tim TaniCare

- **Sitasi:** Tim TaniCare Kelompok 5 (2026). *Kurasi pakar tim TaniCare*. Tim TaniCare Kelompok 5.
- **Status:** `verified`
- **Dipakai untuk:** fase (50 baris)
- **Artefak lokal:** `03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv`
- **Catatan:** Pemetaan fase penyakit hasil kurasi pakar, bukan klaim dari dokumen sumber.; dipakai di: 03_knowledge_tables/curated/EXTERNAL_ENV/disease_phases.csv

## Sumber Lain

### SRC_EXT_009 — Cassava anthracnose review (PDF)

- **Sitasi:** Tanpa penulis (t.t.). *Cassava anthracnose review (PDF)*. International Scholars Journals. https://internationalscholarsjournals.org/articles/pdf/8013541306012012. Diakses 2026-11-14.
- **Status:** `binary_pdf`
- **Dipakai untuk:** belum dipakai (0 baris)
- **Catatan:** PDF binary; metadata and full text not verified.

## Sumber yang Dikecualikan / Tidak Dipakai sebagai Bukti

| Sumber | Status | Alasan |
|---|---|---|
| DOC003 | `excluded` | Disalin dari halaman kolofon PDF (halaman 2); ISBN 978-979-1159-64-7; Penanggung jawab: Kepala Puslitbang Tanaman Pangan Dr. I Made Jana Mejaya; Halaman cetak 1 = halaman PDF 9; total 48 halaman cetak; extracted_with_llamaparse; parser_tier:cost_effective; parser_version:2026-09-28; parser_run_id:DOC003_cost_effective_full-71122ed5_c9e9cb8e; quality_status:warning; blocks_context_missing:1; tables_with_concerns:7; Di luar cakupan 7 tanaman (porang); tidak dipakai sebagai bukti. |
| SRC_EXT_006 | `verified_access_vector_only` | Bemisia tabaci field population study; not direct CBSD or CMBs disease environment. |
| SRC_EXT_008 | `blocked_403` | GET returned 403; not used for evidence. |
| SRC_EXT_009 | `binary_pdf` | PDF binary; metadata and full text not verified. |

## Sumber Terverifikasi yang Belum Dipakai

Sumber berikut terdaftar dan lolos verifikasi, tetapi belum menjadi bukti fakta mana pun.

| Sumber | Judul |
|---|---|
| SRC_EXT_004 | Northern Corn Leaf Blight |
| SRC_ONTO_GRIP | GRIP Disease Management Ontology |
| SRC_ONTO_PSO | Plant Stress Ontology (PSO) |
| SRC_ONTO_RICEDO | Rice Disease Ontology (RiceDO) v1.2 |
