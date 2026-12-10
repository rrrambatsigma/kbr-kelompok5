# Catatan Konflik Sumber

Dokumen ini mencatat klaim antarsumber yang bertentangan. Keputusan di sini
tidak mengubah artefak hasil generate secara langsung: perubahan tetap dilakukan
di tabel kurasi, lalu ontology dibangun ulang.

## Cangkuang — Penyakit Kudis Ubi Jalar

| Sumber | Klaim | Lokasi |
|---|---|---|
| DOC002 | “kultivar Cangkuang dan Sukuh (kultivar tahan)” | `DOC002_P083_B008`, hlm. 83 |
| `VEX_014` (`SRC_EXT_053`) | “Cangkuang 26,80 30,70 146 4,50 dan 3,90 Agak peka” → `rentan` | Tabel 3 |

**Keputusan:** ontology mempertahankan `rentanTerhadap` dari `VEX_014`.
Tabel respons varietas memberi penilaian langsung “Agak peka”, dan pemetaannya
ke `rentan` sudah dicatat di baris kurasi. Klaim “tahan” dari DOC002 berasal dari
studi anatomi (Pradana et al., 2017) dan tidak ditambahkan sebagai relasi kedua
agar tidak ada dua relasi berlawanan pada individu yang sama.

**Tindak lanjut:** verifikasi pakar. Bila pakar memilih DOC002, ubah baris
`VEX_014`, tambahkan baris `metadata.csv` untuk Cangkuang dari
`DOC002_P083_B008`, lalu bangun ulang ontology.

## Catatan pemetaan eksternal

- `VEX_006` Malang-2: “toleran bercak daun dan hawar daun” dipetakan `tahan`;
  catatan pemetaan ada di baris `external_varieties.csv`.
- `VEX_007` Darul Hidayah: “Agak peka … penyakit busuk jamur” dipetakan
  `rentan`; catatan pemetaan ada di baris `external_varieties.csv`.

Keduanya dipertahankan karena pemetaan sudah eksplisit dan tidak menambah klaim
di luar tabel sumber. Keduanya tetap kandidat review bila kebijakan pemetaan
diperketat.
