# Audit Runtime Ontology

Dihitung dari artefak asserted dan inferred. Audit kelengkapan default
memakai inferred; asserted hanya untuk audit authoring.

| Metrik | Asserted | Inferred |
|---|---:|---:|
| Triple | 27549 | 33182 |
| Named individual | 1951 | 1951 |
| Kelas | 155 | 155 |
| Object property | 50 | 50 |
| Data property | 47 | 47 |
| Kelas kosong | 74 | 58 |
| Object property tidak terpakai | 15 | 5 |
| BuktiSumber | 239 | 239 |
| BuktiSumber tanpa halaman/locator | 184 | 184 |
| Evidence turunan | 909 | 909 |
| Evidence turunan tanpa halaman/locator | 222 | 222 |
| Praktik | 249 | 249 |
| Praktik tanpa `didukungOleh` | 249 | 249 |
| `menyerangBagian` | 80 | 92 |
| Inverse tidak lengkap | 56 | 0 |
| Transitive closure kurang | 14 | 0 |

## Kesimpulan

- Artefak runtime adalah `04_ontology/ontology_md_inferred.ttl`.
- Semua skrip audit memakai inferred secara default.
- Gunakan opsi `--asserted` hanya untuk memeriksa hasil authoring.
