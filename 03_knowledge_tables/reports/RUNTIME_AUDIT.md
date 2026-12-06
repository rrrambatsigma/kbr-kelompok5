# Audit Runtime Ontology

Dihitung dari artefak asserted dan inferred. Audit kelengkapan default
memakai inferred; asserted hanya untuk audit authoring.

| Metrik | Asserted | Inferred |
|---|---:|---:|
| Triple | 32943 | 38578 |
| Named individual | 2200 | 2200 |
| Kelas | 156 | 156 |
| Object property | 50 | 50 |
| Data property | 48 | 48 |
| Kelas kosong | 74 | 58 |
| Object property tidak terpakai | 15 | 5 |
| BuktiSumber | 239 | 239 |
| BuktiSumber tanpa halaman/locator | 0 | 0 |
| Evidence turunan | 1158 | 1158 |
| Evidence turunan tanpa halaman/locator | 0 | 0 |
| Praktik | 249 | 249 |
| Praktik tanpa `didukungOleh` | 0 | 0 |
| `menyerangBagian` | 80 | 92 |
| Inverse tidak lengkap | 56 | 0 |
| Transitive closure kurang | 14 | 0 |

## Kesimpulan

- Artefak runtime adalah `04_ontology/ontology_md_inferred.ttl`.
- Semua skrip audit memakai inferred secara default.
- Gunakan opsi `--asserted` hanya untuk memeriksa hasil authoring.
