# Azure Node API Public — Fase 7

Dokumen hasil deployment Node API publik TaniCare.

## 1. Ringkasan

| Item | Nilai |
|---|---|
| Container App | `kbr-node-api` |
| Resource group | `rg-kbr` |
| Region | `East Asia` |
| Environment | `cae-kbr-prod` |
| Ingress | Public |
| FQDN | `kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io` |
| URL | `https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io` |
| Image | `kbrregistry.azurecr.io/node-api:62f733dc2b4cedf435132cd586aa30f5b5363474` |
| Digest | `sha256:f11ff910740041cb01e28c0209e2d11395716aeb8d834693afc62f39e29c77d3` |
| Ontology SHA-256 (image `62f733d`) | `16ec9eebebdbfb3bc8318e9c3343a3f765504699a8971c17bbdeb0b45404b488` |
| Min/max replica | 1 / 2 |
| CPU / memory | 0.5 vCPU / 1 GiB |
| Revision | `kbr-node-api--0000006` |
| Frontend | `https://purple-field-037c13200.6.azurestaticapps.net` |
| Auth | Mode C: PostgreSQL private siap, `DATABASE_URL` belum diaktifkan |

Node API adalah satu-satunya service dengan public ingress. Fuseki dan Java tetap internal.

> **Catatan 13 Des 2026.** Branch rilis `release/dev-main-merge` memuat ontology
> 1.1.0 (44.521 triple) dan mengunci line ending file ontology ke LF lewat
> `.gitattributes` (`*.ttl text eol=lf`), sehingga SHA-256 filenya menjadi
> `00d133a0a321546b36edfa74e66a77e8c847f3f790902a06934ce1f81cca6332`.
> Nilai checksum di tabel di atas adalah checksum image `62f733d` yang sedang
> berjalan; deployment berikutnya wajib melaporkan checksum baru tersebut di
> `/api/health/ontology`.

## 2. Arsitektur koneksi

```text
Browser
  |
  v
kbr-node-api (public)
  |                 \
  v                  v
kbr-fuseki       kbr-java-api
(internal)       (internal)
```

URL internal yang dipakai Node:

```text
FUSEKI_BASE_URL=https://kbr-fuseki.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
REASONING_API_URL=https://kbr-java-api.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
```

Gunakan HTTPS. HTTP internal mengembalikan `301`.

## 3. Environment Node

```env
NODE_ENV=production
HOST=0.0.0.0
PORT=3000
TRUST_PROXY=true

FUSEKI_BASE_URL=https://kbr-fuseki.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
FUSEKI_DATASET=plant-kb
FUSEKI_TIMEOUT_MS=10000

REASONING_API_URL=https://kbr-java-api.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
REASONING_TIMEOUT_MS=30000

ONTOLOGY_FILE_PATH=/app/data/ontology_md_inferred.ttl

FRONTEND_URL=https://purple-field-037c13200.6.azurestaticapps.net

SESSION_COOKIE_NAME=tanicare_session
SESSION_COOKIE_SECURE=true
SESSION_COOKIE_SAME_SITE=lax
SESSION_TTL_DAYS=7
```

Catatan:

- `FRONTEND_URL` sudah diarahkan ke Static Web App Fase 8.
- Jika custom domain frontend dipakai, ganti `FRONTEND_URL` ke origin final lalu restart revision.
- Jangan memakai wildcard CORS karena cookie memakai `credentials: true`.

## 4. Ingress dan scaling

| Service | Ingress | Public | Min | Max |
|---|---|---|---:|---:|
| `kbr-node-api` | External | Ya | 1 | 2 |
| `kbr-fuseki` | Internal | Tidak | 1 | 1 |
| `kbr-java-api` | Internal | Tidak | 1 | 1 |

Akses publik ke FQDN internal Fuseki/Java menghasilkan `404`, bukan data.

## 5. Health probe

| Probe | Path | Hasil |
|---|---|---|
| Startup | `/api/health/live` | 200 |
| Readiness | `/api/health/ready` | 200 |
| Liveness | `/api/health/live` | 200 |

Readiness mengecek:

- Fuseki
- Java Reasoning API
- checksum ontology

## 6. Hasil verifikasi publik

### 6.1 Health

| Endpoint | Hasil |
|---|---|
| `GET /api/health/live` | `UP` |
| `GET /api/health/ready` | `UP` |
| `GET /api/health/fuseki` | `UP`, 26.791 triple |
| `GET /api/health/ontology` | `OK`, checksum cocok |
| `GET /api/health/database` | `NOT_CONFIGURED` |

### 6.2 Data publik

| Endpoint | Hasil |
|---|---|
| `GET /api/plants` | 7 tanaman |
| `GET /api/diseases` | 53 penyakit |
| `GET /api/phases` | 6 fase |
| `GET /api/symptoms?plantId=Jagung` | 27 gejala |

### 6.3 Modul

| Modul | Hasil |
|---|---|
| M1 diagnosis | HTTP 200, kandidat `PenyakitHawarDaunJagung` |
| M2 identifikasi patogen | HTTP 200 |
| M3 rekomendasi varietas | HTTP 200, 28 varietas |
| M4 kerentanan fase | HTTP 200 |
| M5 rekomendasi pengendalian | HTTP 200, 5 kontrol |

Contoh M1:

```text
POST /api/modules/diagnosis
{"plantId":"Jagung","symptomIds":["BercakDaun","HawarDaun"],"topN":3}
```

Hasil: HTTP 200, kandidat utama `PenyakitHawarDaunJagung`.

## 7. Auth dan PostgreSQL

Status saat ini: **Mode C — PostgreSQL siap, auth belum diaktifkan**.

| Endpoint | Status |
|---|---|
| `POST /api/auth/register` | `503` |
| `POST /api/auth/login` | `503` |
| `GET /api/auth/me` | `401` |

Ini sesuai aturan auth opsional:

- modul publik tetap berjalan;
- auth tidak memblokir diagnosis;
- `/api/health/database` = `NOT_CONFIGURED`.

PostgreSQL Azure **sudah dibuat** sebagai private Flexible Server `pg-kbr-prod`
di VNet `vnet-kbr-prod`. Schema `users`/`sessions` dan user aplikasi `kbr_app`
sudah disiapkan. Auth tetap `503` karena `DATABASE_URL` sengaja belum
direferensikan di Node; secret `database-url` sudah tersimpan.

Auth baru diaktifkan setelah custom domain tersedia, dengan `DATABASE_URL`
diarahkan ke secret tersebut.

## 8. CORS

Preflight diuji dengan origin Static Web App Fase 8:

```text
OPTIONS /api/plants
Origin: https://purple-field-037c13200.6.azurestaticapps.net
```

Hasil:

```text
HTTP/1.1 204 No Content
access-control-allow-origin: https://purple-field-037c13200.6.azurestaticapps.net
access-control-allow-credentials: true
access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE
access-control-allow-headers: content-type
```

Jika origin frontend berubah, update `FRONTEND_URL`.

## 9. Cookie

Konfigurasi:

```text
SESSION_COOKIE_NAME=tanicare_session
SESSION_COOKIE_SECURE=true
SESSION_COOKIE_SAME_SITE=lax
```

- `HttpOnly` diatur oleh aplikasi.
- `Secure` aktif karena production HTTPS.
- `SameSite=Lax` cocok jika frontend dan API berada di satu registrable domain.
- Jika memakai domain default Azure yang berbeda site, cookie dapat gagal. Gunakan custom domain satu site.

## 10. Keamanan

- Hanya `kbr-node-api` yang public.
- Fuseki dan Java tetap internal.
- ACR pull memakai managed identity `id-kbr-acr-pull`.
- Tidak ada ACR admin user.
- Tidak ada `DATABASE_URL` atau password di image/repository.
- Log tidak memuat secret.
- `TRUST_PROXY=true` agar rate limit dan cookie memakai IP/protokol yang benar.

## 11. Observability

Lihat log:

```powershell
az containerapp logs show -n kbr-node-api -g rg-kbr --tail 100
```

Lihat revision:

```powershell
az containerapp revision list -n kbr-node-api -g rg-kbr -o table
```

Health publik:

```powershell
Invoke-RestMethod "https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/ready"
```

## 12. Deploy, restart, dan rollback

### Deploy otomatis

Deploy production Node API dilakukan oleh workflow GitHub Actions
`.github/workflows/deploy-node-api.yml` dari tag `v*`. Workflow membangun image,
push ke ACR dengan tag commit SHA, memperbarui revision Container App, lalu
menunggu revision baru menjadi `latestReadyRevisionName` dan
`/api/health/ready` mengembalikan `200`. Detail pipeline ada di
[`ci-cd.md`](ci-cd.md).

Deploy manual masih bisa dipakai sebagai fallback:

```powershell
az containerapp update `
  -n kbr-node-api `
  -g rg-kbr `
  --image kbrregistry.azurecr.io/node-api:<commit-sha>
```

### Restart revision

Restart revision:

```powershell
az containerapp revision restart `
  -n kbr-node-api `
  -g rg-kbr `
  --revision kbr-node-api--0000006
```

Rollback traffic:

```powershell
az containerapp ingress traffic set `
  -n kbr-node-api `
  -g rg-kbr `
  --revision-weight <revision-lama>=100
```

Migration `001_auth.sql` sudah dijalankan; auth tetap belum diaktifkan.

## 13. Biaya

Komponen utama:

- `kbr-node-api`: 0.5 vCPU / 1 GiB, min 1, max 2.
- `kbr-fuseki`: 1 vCPU / 2 GiB, min 1.
- `kbr-java-api`: 1 vCPU / 2 GiB, min 1.
- Log Analytics.

Gunakan budget alert dan review replica. Node dapat diturunkan ke min 0 jika cold start dapat diterima.

## 14. Yang belum selesai

- Aktivasi auth setelah custom domain (PostgreSQL private sudah siap).
- Custom domain frontend `app.<domain>` dan API `api.<domain>`.
- End-to-end login dari browser.
- Cleanup resource Malaysia West (butuh approval).

## 15. Acceptance checklist

- [x] Node API public ingress.
- [x] Target port 3000.
- [x] Min 1 / max 2.
- [x] Health live/ready 200.
- [x] Fuseki dan Java tetap internal.
- [x] Modul publik M1–M5 berjalan.
- [x] Auth mengembalikan 503; database sengaja belum diaktifkan.
- [x] CORS memakai origin frontend Static Web App.
- [x] Cookie production dikonfigurasi.
- [x] Log tidak memuat secret.
- [x] Dokumentasi dibuat.
- [x] Frontend origin sementara dari Static Web App.
- [x] PostgreSQL private, migrasi schema, dan user aplikasi siap.
- [x] Secret `database-url` tersimpan tanpa mengaktifkan `DATABASE_URL`.
- [ ] Aktivasi auth setelah domain.
- [ ] Custom domain.
- [x] CI/CD dan GitHub secret/variable.
- [x] Deployment dari `main`/tag (`v1.0.0`).
