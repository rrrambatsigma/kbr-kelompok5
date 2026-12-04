# Media Entitas

Foto tanaman dan gejala untuk UI TaniCare.

- `entity_images.csv` — registry sumber foto per ID ontology.
- `ATTRIBUTION.md` — daftar atribusi lengkap.

File gambar disimpan di `07_frontend/public/media/`.

## Aturan

- Hanya foto dengan lisensi CC0, Public Domain, CC BY, atau CC BY-SA.
- Setiap foto harus punya `alt_text`, kredit, lisensi, dan URL halaman sumber.
- Foto dengan lisensi tidak jelas tidak dipakai.
- Entitas tanpa foto valid tetap memakai fallback ikon di UI.
- Jika foto diganti, perbarui `file_path`, `source_page`, `credit`, dan `license`.

## Cakupan saat ini

- 7 tanaman.
- 24 gejala kanonik (beberapa memakai foto representatif yang sama untuk gejala
  serumpun).
- 4 gejala belum punya foto valid: `KerdilTanaman`, `MalaiKosong`,
  `MalaiPatah`, `PertumbuhanTerhambat`.
