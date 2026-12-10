# Catatan Konflik Sumber

Dokumen ini mencatat klaim antarsumber yang bertentangan. Keputusan di sini
tidak mengubah artefak hasil generate secara langsung: perubahan tetap dilakukan
di tabel kurasi, lalu ontology dibangun ulang.

## Cangkuang — Penyakit Kudis Ubi Jalar

| Sumber | Klaim | Lokasi |
|---|---|---|
| DOC002 | “kultivar Cangkuang dan Sukuh (kultivar tahan)” | `DOC002_P083_B008`, hlm. 83 |
| `VEX_014` (`SRC_EXT_053`) | “Cangkuang 26,80 30,70 146 4,50 dan 3,90 Agak peka” → `rentan` | Tabel 3 |

**Keputusan:** ontology memakai `tahanTerhadap` dari DOC002
(`DOC002_P083_B008`, hlm. 83). Sumber buku menyatakan eksplisit bahwa Cangkuang
termasuk kultivar tahan, dan kalimat itu masuk sebagai baris `metadata.csv`
dengan kutipan verbatim.

Baris `VEX_014` dihapus dari `external_varieties.csv`, bukan diubah relasinya:
kutipannya hanya “Agak peka” sehingga tidak bisa menopang klaim `tahan` tanpa
fabrikasi. Jejak penilaian tabel tetap tercatat di dokumen ini dan di `note`
baris metadata.

Sukuh tidak ditambahkan lewat DOC002 karena sudah berstatus `tahan` dari
`VEX_012` (`SRC_EXT_054`, “Sukuh ... Agak tahan boleng dan penyakit kudis”).
Kalimat DOC002 dianggap menguatkan klaim yang sudah ada, bukan klaim baru.

**Tindak lanjut:** bila pakar menilai “Agak peka” pada tabel lebih akurat,
kembalikan `VEX_014`, hapus baris metadata Cangkuang, lalu bangun ulang.

## Catatan pemetaan eksternal

- `VEX_006` Malang-2: “toleran bercak daun dan hawar daun” dipetakan `tahan`;
  catatan pemetaan ada di baris `external_varieties.csv`.
- `VEX_007` Darul Hidayah: “Agak peka … penyakit busuk jamur” dipetakan
  `rentan`; catatan pemetaan ada di baris `external_varieties.csv`.

Keduanya dipertahankan karena pemetaan sudah eksplisit dan tidak menambah klaim
di luar tabel sumber. Keduanya tetap kandidat review bila kebijakan pemetaan
diperketat.
