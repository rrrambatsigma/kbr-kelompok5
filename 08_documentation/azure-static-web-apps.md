# Azure Static Web Apps — Fase 8

Dokumen hasil deployment frontend TaniCare ke Azure Static Web Apps.

## 1. Ringkasan

| Item | Nilai |
|---|---|
| Static Web App | `swa-kbr` |
| Resource group | `rg-kbr` |
| Region | `East Asia` |
| Plan | `Free` |
| URL | `https://purple-field-037c13200.6.azurestaticapps.net` |
| Default hostname | `purple-field-037c13200.6.azurestaticapps.net` |
| Source commit | Tag `v1.0.0` (`2d11c030440a3f62f2566514b83c6779bdc7a2c2`) |
| Branch | `main` (tag `v1.0.0`) |
| Build tool | Vite 6 |
| Output | `07_frontend/dist` |
| Ukuran artifact | ± 2,2 MB |
| API base | `https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io` |
| Node revision | `kbr-node-api--zqfex9m` |
| Custom domain | Belum dikonfigurasi (sengaja ditunda) |
| Auth | Mode C: PostgreSQL private siap, `DATABASE_URL` belum diaktifkan; auth `503` |

Frontend adalah aplikasi React SPA yang dilayani Static Web Apps. Semua request data langsung menuju Node API publik. Fuseki dan Java tetap internal.

> **Update 2026-12-05 (Mode C):** environment ACA direcreate ke `cae-kbr-prod`
> (East Asia, VNet `vnet-kbr-prod`) setelah `cae-kbr-wp` dihapus karena kuota
> Azure for Students hanya mengizinkan satu ACA environment. PostgreSQL
> private `pg-kbr-prod` aktif, schema dan user aplikasi sudah dibuat. Rilis
> production sudah dideploy dari tag `v1.0.0` melalui workflow GitHub Actions.

## 2. Arsitektur

```text
Browser
  |
  v
Static Web App (public)
  |
  v
Node API (public)
  |                 \
  v                  v
Fuseki (internal)   Java (internal)
```

Tidak ada proxy `/api` di Static Web Apps. Frontend memanggil Node API langsung, sehingga CORS dan cookie harus cocok dengan origin frontend.

## 3. Build frontend

Build dilakukan dari commit `0ace7c29e35745314979be48d8c1540a183259ec` melalui `git archive`, bukan dari working tree.

```powershell
$sha = "0ace7c29e35745314979be48d8c1540a183259ec"
$root = "C:\Users\Asus\AppData\Local\Temp\opencode\kbr-phase8-$sha"
git archive --format=zip -o "$root\source.zip" $sha 07_frontend
Expand-Archive "$root\source.zip" -DestinationPath "$root\src" -Force
cd "$root\src\07_frontend"

$env:VITE_API_BASE_URL = "https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io"
npm ci
npm test
npm run build:prod
```

Catatan P0: `npm run build:prod` mewajibkan `VITE_API_BASE_URL` HTTPS,
mengganti placeholder CSP di `dist/staticwebapp.config.json`, dan tidak perlu
`Copy-Item` manual karena config sudah berada di `public/`.

Hasil build:

```text
Commit        : 0ace7c29e35745314979be48d8c1540a183259ec
Test          : 13 files, 28 tests passed
Dist size     : ± 2,2 MB
Files         : 34
Config        : ada di dist/staticwebapp.config.json
index.html    : SHA-256 aec2fc28fc4958834835bc3e085515727c95098a4774c6a1e93909f3050cabfb
```

Catatan:

- `VITE_API_BASE_URL` ditanam saat build. Mengubah environment setelah build tidak mengubah bundle.
- `staticwebapp.config.json` harus ikut artifact agar React Router tidak 404 saat refresh.
- Folder `public/media` otomatis disalin Vite ke `dist/media`.
- Working tree `07_frontend` bersih; build tidak memakai file yang belum disetujui.

Isi artifact:

```text
dist/index.html
dist/assets/index-*.js
dist/assets/index-*.css
dist/media/plants/*.webp
dist/media/symptoms/*.webp
dist/staticwebapp.config.json
```

## 4. Konfigurasi SPA

File `07_frontend/public/staticwebapp.config.json`:

```json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": [
      "/assets/*",
      "/media/*",
      "/*.{css,js,json,png,jpg,jpeg,gif,webp,svg,ico,woff,woff2}"
    ]
  },
  "globalHeaders": {
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' __API_ORIGIN__; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Frame-Options": "DENY"
  }
}
```

`__API_ORIGIN__` diganti otomatis oleh `npm run build:prod` dari
`VITE_API_BASE_URL`. File berada di `public/` agar Vite menyalinnya ke `dist/`.

Efek:

- `/diagnosis`, `/identifikasi-patogen`, dan route lain tetap membuka `index.html`.
- Asset dan media tidak di-rewrite.
- Refresh halaman dalam tidak menghasilkan 404.
- CSP, HSTS, dan header keamanan lain dikirim Static Web Apps.

## 5. Deployment

Deployment production dilakukan oleh workflow GitHub Actions
`.github/workflows/deploy-frontend.yml` dari tag `v*`. Workflow membangun
`dist`, memverifikasi artifact, mengunggah artifact, lalu deploy ke Static Web
App. Detail pipeline ada di [`ci-cd.md`](ci-cd.md).

Deployment manual berikut tetap disimpan sebagai fallback:

```powershell
$token = az staticwebapp secrets list `
  -n swa-kbr `
  -g rg-kbr `
  --query properties.apiKey `
  -o tsv

node <swa-cli>/dist/cli/bin.js deploy ./dist `
  --deployment-token $token `
  --env production
```

Hasil:

```text
Project deployed to https://purple-field-037c13200.6.azurestaticapps.net
```

Deployment dilakukan dari folder `dist` hasil `git archive`, dengan working directory di folder build sementara agar `staticwebapp.config.json` yang dipakai berasal dari artifact commit. Token deployment tidak dicetak dan tidak disimpan di repository.

### 5.1 Kendala CDN deployment client

SWA CLI 2.1.0 gagal mengunduh metadata `StaticSitesClient` dari `https://aka.ms/swalocaldeploy` karena redirect ke `swalocaldeployv2-*.azurefd.net` di-reset oleh jaringan (`ECONNRESET`).

Workaround yang dipakai:

1. Metadata diambil dari endpoint legacy yang masih dapat diakses:
   `https://swalocaldeploy.azureedge.net/downloads/versions.json`
2. Binary Windows diunduh dari endpoint legacy:
   `https://swalocaldeploy.azureedge.net/downloads/a58ffd5ddfced557500b295844f2490acc313951/windows/StaticSitesClient.exe`
3. SHA-256 diverifikasi:
   `76fcf16ff5377a30be0e0e691a50b384509a836264904c610d0ace05893b0677`
4. Binary disimpan di:
   `C:\Users\<user>\.swa\deploy\a58ffd5ddfced557500b295844f2490acc313951\StaticSitesClient.exe`
5. Metadata lokal dibuat di:
   `C:\Users\<user>\.swa\deploy\StaticSitesClient.json`
6. URL metadata di paket SWA CLI lokal diarahkan ke endpoint legacy.

Ini hanya workaround lingkungan lokal. Tidak ada perubahan pada repository aplikasi. Jika jaringan lain tidak memblokir `aka.ms`, langkah ini tidak diperlukan.

## 6. Environment Node setelah frontend aktif

`FRONTEND_URL` di Container App diperbarui:

```text
FRONTEND_URL=https://purple-field-037c13200.6.azurestaticapps.net
```

Perintah:

```powershell
az containerapp update `
  -n kbr-node-api `
  -g rg-kbr `
  --set-env-vars FRONTEND_URL=https://purple-field-037c13200.6.azurestaticapps.net
```

Saat eksekusi, nilainya sudah sama dengan URL Static Web App, sehingga tidak dibuat revision baru. Revision aktif: `kbr-node-api--zqfex9m`, healthy, menerima 100% traffic.

## 7. Hasil verifikasi

### 7.1 Frontend

| Pemeriksaan | Hasil |
|---|---|
| `GET /` | HTTP 200, `text/html` |
| `GET /modul` | HTTP 200, fallback SPA |
| `GET /diagnosis` | HTTP 200, fallback SPA |
| `GET /diagnosis/result` | HTTP 200, fallback SPA |
| `GET /identifikasi-patogen` | HTTP 200, fallback SPA |
| `GET /identifikasi-patogen/result` | HTTP 200, fallback SPA |
| `GET /rekomendasi-varietas` | HTTP 200, fallback SPA |
| `GET /rekomendasi-varietas/result` | HTTP 200, fallback SPA |
| `GET /kerentanan-fase` | HTTP 200, fallback SPA |
| `GET /kerentanan-fase/result` | HTTP 200, fallback SPA |
| `GET /rekomendasi-pengendalian` | HTTP 200, fallback SPA |
| `GET /rekomendasi-pengendalian/result` | HTTP 200, fallback SPA |
| `GET /knowledge-base` | HTTP 200, fallback SPA |
| `GET /knowledge-base/PenyakitHawarDaunJagung` | HTTP 200, fallback SPA |
| `GET /masuk`, `GET /daftar` | HTTP 200, fallback SPA |
| Asset JS | HTTP 200, `text/javascript` |
| Asset CSS | HTTP 200, `text/css` |
| 30 file media tanaman/gejala | 30/30 HTTP 200 |
| Hash `index.html` deployed | sama dengan artifact build |
| Bundle JS memuat URL Node | Ya |
| Bundle JS memuat `localhost:3000` | Tidak |
| Halaman beranda di browser | Tampil |
| Halaman diagnosis di browser | Tampil, 7 tanaman dari API |
| Halaman M2–M5 di browser | Tampil |
| Console error CORS | Tidak ada |

### 7.2 CORS

Preflight dari origin frontend:

```text
OPTIONS /api/modules/diagnosis
Origin: https://purple-field-037c13200.6.azurestaticapps.net
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type
```

Hasil:

```text
HTTP/1.1 204 No Content
access-control-allow-origin: https://purple-field-037c13200.6.azurestaticapps.net
access-control-allow-credentials: true
access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE
access-control-allow-headers: content-type
```

Request aktual:

```text
GET /api/plants
HTTP/1.1 200 OK
access-control-allow-origin: https://purple-field-037c13200.6.azurestaticapps.net
access-control-allow-credentials: true
```

### 7.3 Node API

| Endpoint | Hasil |
|---|---|
| `GET /api/health/live` | 200 |
| `GET /api/health/ready` | 200 |
| `GET /api/health/fuseki` | 200 |
| `GET /api/health/ontology` | 200 |
| `GET /api/health/database` | 200, `NOT_CONFIGURED` |
| `GET /api/auth/me` | 401 |
| `POST /api/auth/register` | 503 |
| `POST /api/auth/login` | 503 |

Auth tetap nonaktif karena `DATABASE_URL` sengaja belum diaktifkan. PostgreSQL private `pg-kbr-prod` sudah siap.

### 7.4 Integrasi M1–M5

| Modul | Endpoint | Hasil |
|---|---|---|
| M1 Diagnosis | `POST /api/modules/diagnosis` | 200; kandidat `PenyakitHawarDaunJagung`, skor 0,675, 2 gejala cocok |
| M2 Identifikasi Patogen | `GET /api/modules/identifikasi-patogen?diseaseId=PenyakitHawarDaunJagung` | 200; 1 patogen, 4 gejala, 1 tanaman inang |
| M3 Rekomendasi Varietas | `POST /api/modules/rekomendasi-varietas` | 200; 28 varietas untuk Jagung |
| M4 Kerentanan Fase | `GET /api/modules/kerentanan-fase?plantId=Jagung` | 200; 4 fase, 5 penyakit terhubung |
| M5 Rekomendasi Pengendalian | `GET /api/modules/rekomendasi-pengendalian?diseaseId=PenyakitHawarDaunJagung` | 200; 5 kontrol |

Semua request modul memakai origin Static Web App dan berhasil melewati CORS.

## 8. Auth dan cookie

Status: **Mode C - PostgreSQL siap, auth belum diaktifkan**.

- Modul publik tetap berjalan.
- Login/register mengembalikan `503`.
- `SESSION_COOKIE_SECURE=true`.
- `SESSION_COOKIE_SAME_SITE=lax`.
- `DATABASE_URL` belum direferensikan di Node; secret `database-url` sudah tersimpan.
- Auth baru diaktifkan setelah custom domain tersedia.

Dengan URL default Static Web Apps dan Node API di domain Azure yang berbeda, cookie lintas site berisiko tidak terkirim saat auth diaktifkan. Sebelum auth production, gunakan custom domain satu registrable domain:

```text
https://app.<domain>   -> Static Web App
https://api.<domain>   -> Node API
```

## 9. Custom domain

Belum dikonfigurasi.

Langkah yang diperlukan jika domain dipakai:

1. Tambahkan `app.<domain>` di Static Web App.
2. Buat CNAME:
   `app.<domain> -> purple-field-037c13200.6.azurestaticapps.net`.
3. Tunggu validasi dan sertifikat SSL.
4. Tambahkan `api.<domain>` di Container App `kbr-node-api`.
5. Update `FRONTEND_URL` ke `https://app.<domain>`.
6. Rebuild frontend dengan `VITE_API_BASE_URL=https://api.<domain>`.
7. Deploy ulang artifact.

## 10. Rollback

Simpan artifact `dist` atau commit yang terakhir berhasil.

Rollback frontend:

```powershell
# build ulang commit sebelumnya tanpa mengubah working tree
$sha = "<commit-lama>"
$root = "C:\Users\Asus\AppData\Local\Temp\opencode\kbr-phase8-rollback-$sha"
git archive --format=zip -o "$root\source.zip" $sha 07_frontend
Expand-Archive "$root\source.zip" -DestinationPath "$root\src" -Force
cd "$root\src\07_frontend"
$env:VITE_API_BASE_URL = "https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io"
npm ci
npm run build:prod
node <swa-cli>/dist/cli/bin.js deploy ./dist --deployment-token $token --env production
```

Rollback CORS:

```powershell
az containerapp update `
  -n kbr-node-api `
  -g rg-kbr `
  --set-env-vars FRONTEND_URL=<origin-sebelumnya>
```

Jangan mengubah ingress Fuseki/Java saat rollback frontend.

## 11. Biaya dan keamanan

- Static Web Apps Free: tanpa biaya tetap untuk demo.
- Tidak ada token deployment di repository atau dokumen.
- Deployment token hanya dipakai dari environment variable.
- Node API tetap satu-satunya API publik.
- Fuseki dan Java tetap internal.
- `FRONTEND_URL` tidak memakai wildcard karena cookie memakai credentials.

## 12. Yang belum selesai

- Custom domain frontend dan API (ditunda; auth tetap `503`).
- Aktivasi auth setelah domain; PostgreSQL private dan user aplikasi sudah siap.
- End-to-end login dari browser.
- Cleanup `vnet-kbr-prod-my` dan DNS link `link-kbr-prod-my` (butuh approval).
- Monitoring/alerting dan budget alert (P1).

## 13. Acceptance checklist

- [x] Static Web App dibuat.
- [x] Build production dari tag `v1.0.0` melalui workflow GitHub Actions.
- [x] Test frontend 28/28 lulus.
- [x] Frontend public dapat diakses.
- [x] SPA fallback berjalan di semua route.
- [x] Asset JS/CSS termuat.
- [x] 30/30 media tanaman dan gejala termuat.
- [x] Frontend memakai Node API public.
- [x] CORS origin frontend benar.
- [x] `FRONTEND_URL` Node sesuai URL Static Web App.
- [x] Node revision `--zqfex9m` healthy.
- [x] Halaman M1–M5 tampil di browser.
- [x] API M1–M5 merespons 200.
- [x] PostgreSQL private, migrasi schema, dan user `kbr_app` siap.
- [x] Secret `database-url` tersimpan tanpa mengaktifkan `DATABASE_URL`.
- [x] Auth tetap 503; database sengaja belum diaktifkan.
- [ ] Custom domain.
- [ ] Aktivasi auth setelah domain.
- [x] CI/CD dan GitHub secret/variable.
- [x] Deployment dari `main`/tag (`v1.0.0`).
- [ ] Cleanup VNet Malaysia West.
- [x] Commit P0/docs dan rilis production.
