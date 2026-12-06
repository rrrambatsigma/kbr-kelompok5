# Audit Anotasi Ontology

Sumber: `04_ontology/ontology_md_inferred.ttl` (runtime).

| Kelompok | Jumlah | Field belum lengkap |
|---|---:|---|
| Kelas | 147 | lengkap |
| Object property | 50 | lengkap |
| Data property | 48 | lengkap |
| Praktik | 249 | lengkap |
| Bukti | 1158 | lengkap |

## Temuan

- Bukti tanpa halaman/locator: 0.
- `dcterms:source "Dokumentasi TBox"`: 0.
- Anotasi tanpa tag bahasa: 0.
- Kelas dengan `definition` sama dengan `comment`: 133.

## Catatan

Duplikasi `skos:definition` dan `rdfs:comment` pada kelas yang belum
punya definisi formal terpisah didokumentasikan sebagai gap authoring;
komentar tersebut sudah berupa definisi deskriptif dari TBox, bukan
kutipan sumber baru.
