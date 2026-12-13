# Kandidat Metadata Penyakit

Dibuat otomatis oleh `03_knowledge_tables/src/build_metadata_candidates.py`.
**Tidak ada baris yang otomatis masuk `curated/metadata.csv`.**

## Ringkasan

| Status | Jumlah | Arti |
|---|---:|---|
| `available` | 24 | sumber tampak memuat nilai; tetap verifikasi manual |
| `partial` | 30 | sumber menyebut topik, nilai belum jelas |
| `absent` | 18 | tidak ada di sumber; biarkan gap |

## Status Review

| Keputusan | Jumlah | Arti |
|---|---:|---|
| `rejected_no_variety_name` | 25 | Tanpa nama varietas konkret |
| `rejected_no_metric` | 23 | Tidak ada angka eksplisit |
| `rejected_absent` | 18 | Tidak ada di sumber |
| `rejected_no_relation` | 3 | Tidak ada kata tahan/rentan |
| `applied` | 1 | Sudah masuk metadata dan terverifikasi |
| `rejected_mixed_response` | 1 | Respons varietas campuran |
| `rejected_wrong_disease` | 1 | Kutipan milik penyakit lain |

Semua baris sudah ditinjau. Yang berstatus `rejected_*` tidak dipaksakan masuk ontology; gap-nya tetap dicatat di `KB_COMPLETENESS.md`.

## Daftar Kerja

| # | Penyakit | Gap | Status | Review | Kandidat | Sumber | Halaman |
|---:|---|---|---|---|---|---|---:|
| 1 | AntraknosaUbiKayuBatang | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 2 | AntraknosaUbiKayuDaun | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 3 | BercakDaunBaurUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 4 | BercakDaunCoklatUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 5 | BercakDaunPutihUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 6 | BusukAkarDanUmbiUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 7 | BusukAkarUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 8 | BusukPangkalBatangUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 9 | BusukUmbiUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 10 | CassavaBrownStreakDiseaseCBSDUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 11 | CassavaMosaicBegomovirusCMBsUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 12 | HawarBakteriUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 13 | HawarDaunBakteriUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 14 | NekrosisPadaTitikTunasCassavaBudNecrosisUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 15 | PenyakitBercakBijiUnguKedelai | `severity` | `available` | `rejected_no_metric` | Penyakit bercak biji ungu atau hawar daun Cercospora merupakan penyakit yang penting juga pada tanaman kedelai karena dapat menyebabkan kehilangan hasil. | DOC002_P053_B004 | 53 |
| 16 | PenyakitBercakKuningUbiJalar | `severity` | `available` | `rejected_no_metric` | Kejadian penyakit akibat SPFMV pun dapat berbeda tergantung daerah agrioekologinya (Tugume, Mukasa and Valkonen, 2008). | DOC002_P086_B003 | 86 |
| 17 | PenyakitLayuKacangHijau | `severity` | `available` | `rejected_no_metric` | Kelembapan tanah juga mempengaruhi kejadian penyakit di lapang. | DOC005_C064_01 | 64 |
| 18 | PenyakitRebahKecambahKedelai | `severity` | `available` | `rejected_wrong_disease` | Hasil penelitian yang dilakukan oleh Fitria and Masnilah, (2020) pada beberapa varietas kedelai terhadap patogen S. rolfsii diketahui bahwa Varietas Dena 1 t... | DOC002_P040_B002 | 40 |
| 19 | SapuSetanWitchesBroomUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 20 | TanamanKerdilStuntUbiKayu | `severity` | `available` | `rejected_no_metric` | Salah satunya yaitu dengan tujuan mengurangi kehilangan hasil, khususnya kehilangan hasil yang disebabkan oleh serangan penyakit tanaman. | DOC002_P090_B003 | 90 |
| 21 | PenyakitAntraknosaKedelai | `severity` | `partial` | `rejected_no_metric` | Benih terinfeksi berakibat kehilangan hasil lebih tinggi, dibandingkan infeksi pada batang. | DOC005_C031_01 | 31 |
| 22 | PenyakitBakteriPustulKedelai | `severity` | `partial` | `rejected_no_metric` | Gejala selanjutnya adalah daun yang terinfeksi akan rontok akibat intensitas serangan yang tinggi sehingga akan mengganggu proses fotosintesis dan berpengaru... | DOC002_P056_B007 | 56 |
| 23 | PenyakitBelangMottleKacangTanah | `severity` | `partial` | `rejected_no_metric` | Selain itu, upaya untuk mengurangi intensitas serangan PStV yaitu dengan menggunakan mulsa mengkilap. | DOC002_P074_B002 | 74 |
| 24 | PenyakitBusukHitamBlackRotUbiJalar | `severity` | `partial` | `rejected_no_metric` | Penyakit busuk hitam (black rot) disebabkan oleh jamur Ceratocystis fimbriata menjadi salah satu ancaman produksi pada ubi jalar di dunia (Muramoto et al., 2... | DOC002_P087_B004 | 87 |
| 25 | LayuFusariumUbiJalar | `severity` | `absent` | `rejected_absent` | - | - | - |
| 26 | PenyakitBercakTargetKedelai | `severity` | `absent` | `rejected_absent` | - | - | - |
| 27 | PenyakitEmbunTepungPowderyMildewKedelai | `severity` | `absent` | `rejected_absent` | - | - | - |
| 28 | PenyakitKerdilKedelaiSoybeanStuntVirusKedelai | `severity` | `absent` | `rejected_absent` | - | - | - |
| 29 | PenyakitKerdilRumputDanKerdilHampaPadi | `severity` | `absent` | `rejected_absent` | - | - | - |
| 30 | PenyakitLayuFusariumKedelai | `severity` | `absent` | `rejected_absent` | - | - | - |
| 31 | PenyakitMosaikKedelaiSoybeanMosaicVirusKedelai | `severity` | `absent` | `rejected_absent` | - | - | - |
| 32 | PenyakitTungroPadi | `severity` | `absent` | `rejected_absent` | - | - | - |
| 33 | PenyakitHawarDaunBakteriPadi | `variety` | `available` | `rejected_no_variety_name` | Selain itu penanaman varietas tahan yang sesuai dengan patotipe patogen (Sudir et al. (2012). | DOC002_P028_B004 | 28 |
| 34 | PenyakitHawarDaunJagung | `variety` | `available` | `rejected_no_variety_name` | Selain itu juga dapat dilakukan dengan menggunakan varietas tahan terhadap hawar daun. | DOC002_P102_B005 | 102 |
| 35 | PenyakitRebahKecambahKedelai | `variety` | `available` | `rejected_no_variety_name` | Pengendalian dengan varietas tahan menjadi salah satu pengendalian yang efektif. | DOC002_P040_B002 | 40 |
| 36 | PenyakitSamarKacangTunggakCowpeaMildMottleVirusKedelai | `variety` | `available` | `rejected_no_relation` | Hal ini dipengaruhi oleh faktor varietas tanaman yang ditanam, umur tanaman yang terinfeksi dan | DOC002_P059_B011 | 59 |
| 37 | AntraknosaUbiKayuBatang | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 38 | AntraknosaUbiKayuDaun | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 39 | BercakDaunBaurUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 40 | BercakDaunPutihUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 41 | BusukAkarDanUmbiUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 42 | BusukAkarUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 43 | BusukPangkalBatangUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 44 | BusukUmbiUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 45 | CassavaBrownStreakDiseaseCBSDUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 46 | CassavaMosaicBegomovirusCMBsUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 47 | HawarBakteriUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 48 | LayuFusariumUbiJalar | `variety` | `partial` | `rejected_no_variety_name` | Ubi jalar yang terserang F. oxysporum f.sp. batatas terjadi degradasi atau pengurangan klorofil pada genotipe yang rentan dan sangat rentan (Mousa et al., 20... | DOC002_P081_B009 | 81 |
| 49 | NekrosisPadaTitikTunasCassavaBudNecrosisUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 50 | PenyakitAntraknosaKedelai | `variety` | `partial` | `rejected_no_variety_name` | Penentuan varietas yang digunakan sebaiknya merujuk pada sejarah lahan, jika lahan tersebut merupakan lahan endemik C. truncatum, maka pemilihan benih sehat ... | DOC005_C031_01 | 31 |
| 51 | PenyakitBelangMottleKacangTanah | `variety` | `partial` | `rejected_no_variety_name` | Penanaman varietas kacang tanah tahan PStV merupakan cara pengendalian yang efektif, murah, dan dapat dikombinasikan dengan cara pengendalian yang lain. | DOC002_P073_B006 | 73 |
| 52 | PenyakitBercakDaunKacangHijau | `variety` | `partial` | `rejected_no_variety_name` | Pada varietas rentan menyebabkan gejala defoliasi prematur pengurangan ukuran polong dan biji (Grewal et al. 1980). | DOC005_C059_01 | 59 |
| 53 | PenyakitBercakDaunMataKatakFrogeyeLeafSpotKedelai | `variety` | `partial` | `rejected_no_variety_name` | Pengendalian penyakit ini dapat dilakukan dengan menanam varietas yang tahan terhadap patogen C. sojina (Giesler, 2013). | DOC002_P048_B005 | 48 |
| 54 | PenyakitBlasPadi | `variety` | `partial` | `rejected_no_relation` | Adapun bentuk, warna dan ukuran dari bercak dapat bervariasi tergantung dari umur dan ketahanan varietas tanaman serta umur dari bercak (Ou 1985). | DOC002_P030_B002 | 30 |
| 55 | PenyakitBusukHitamBlackRotUbiJalar | `variety` | `partial` | `rejected_no_variety_name` | Sterilisasi akar atau bahan sebelum ditanam di persemaian, sterilisasi tanah dan rotasi tanaman efektif untuk pencegahan menggunakan kultivar yang tahan (Oka... | DOC002_P087_B008 | 87 |
| 56 | PenyakitEmbunTepungPowderyMildewKedelai | `variety` | `partial` | `applied` | Varietas Anjasmoro dan Mahameru merupakan varietas yang rentan terhadap patogen | DOC002_P045_B007 | 45 |
| 57 | PenyakitKerdilKedelaiSoybeanStuntVirusKedelai | `variety` | `partial` | `rejected_no_relation` | Pada penularan virus dipengaruhi oleh beberapa faktor seperti strain virus yang menginfeksi tanaman, varietas dan jenis tanaman akan memengaruhi | DOC002_P061_B006 | 61 |
| 58 | PenyakitLayuBakteriKacangTanah | `variety` | `partial` | `rejected_no_variety_name` | Kacang tanah umumnya kurang rentan dibandingkan tomat, kentang, tembakau dan terung. | DOC002_P074_B008 | 74 |
| 59 | PenyakitLayuStewartJagung | `variety` | `partial` | `rejected_mixed_response` | Varietas jagung bersari bebas (Lamuru, Srikandi dan Arjuna) dan hibrida (Pioneer 21, Bima 5, Bisi 16, Dekal b) menunjukkan respons yang beragam yaitu dari ag... | DOC002_P108_B003 | 108 |
| 60 | SapuSetanWitchesBroomUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 61 | SuperelongasiUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 62 | TanamanKerdilStuntUbiKayu | `variety` | `partial` | `rejected_no_variety_name` | Upaya untuk mengurangi kehilangan hasil panen atau penurunan produktivitas akibat serangan penyakit pada tanaman ubi kayu yaitu di antaranya dapat dilakukan ... | DOC002_P096_B008 | 96 |
| 63 | PenyakitBakteriPustulKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 64 | PenyakitBercakBijiUnguKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 65 | PenyakitBercakTargetKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 66 | PenyakitBusukPelepahJagung | `variety` | `absent` | `rejected_absent` | - | - | - |
| 67 | PenyakitEmbunPalsuDownyMildewKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 68 | PenyakitHawarBakteriBacterialBlightKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 69 | PenyakitHawarPelepahDaunPadi | `variety` | `absent` | `rejected_absent` | - | - | - |
| 70 | PenyakitKerdilRumputDanKerdilHampaPadi | `variety` | `absent` | `rejected_absent` | - | - | - |
| 71 | PenyakitLayuFusariumKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
| 72 | PenyakitMosaikKedelaiSoybeanMosaicVirusKedelai | `variety` | `absent` | `rejected_absent` | - | - | - |
