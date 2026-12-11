# TaniCare Frontend

Frontend TaniCare — sistem pakar identifikasi penyakit tanaman pangan tropis.

Stack: React 19, Vite 6, TypeScript, React Router, Tailwind CSS.

## Menjalankan

```powershell
npm install
copy .env.example .env
npm run dev
```

Buka `http://localhost:5173`. Backend Node harus berjalan di
`http://localhost:3000` (lihat `06_backend/README.md`).

## Halaman

- `/` — homepage
- `/diagnosis` — wizard diagnosis
- `/diagnosis/result` — hasil reasoning
- `/knowledge-base` — katalog penyakit
- `/knowledge-base/:id` — detail penyakit

## Dokumentasi

- `DESIGN.md` — token dan aturan visual
- `../08_documentation/frontend-architecture.md`
- `../08_documentation/frontend-api-integration-map.md`
- `../08_documentation/frontend-integration-test.md`
- `../08_documentation/frontend-setup.md`

## Perintah

```powershell
npm run build
npm test
npm run preview
```

## Build production

`npm run build:prod` mewajibkan `VITE_API_BASE_URL` berupa origin HTTPS tanpa
path, lalu mengganti placeholder CSP di `dist/staticwebapp.config.json`.

```powershell
$env:VITE_API_BASE_URL = "https://api.<domain>"
npm run build:prod
```

`staticwebapp.config.json` berada di `public/` agar otomatis ikut ke `dist/`.
Jangan menyalin file itu secara manual.
