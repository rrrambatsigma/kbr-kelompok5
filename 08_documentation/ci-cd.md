# CI/CD TaniCare — GitHub Actions

Dokumen ini menjelaskan pipeline CI/CD untuk frontend dan Node API TaniCare.

## 1. Ringkasan

| Workflow | File | Trigger | Tujuan |
|---|---|---|---|
| CI | `.github/workflows/ci.yml` | push `main`/`dev`, pull request | test backend, frontend, Java, dan build image Node API |
| Deploy frontend | `.github/workflows/deploy-frontend.yml` | tag `v*`, manual | build `dist` dan deploy ke Static Web Apps |
| Deploy Node API | `.github/workflows/deploy-node-api.yml` | tag `v*`, manual | build/push image ke ACR dan update revision ACA |
| Deploy core | `.github/workflows/deploy-core.yml` | tag `v*`, manual | build/push image Fuseki dan Java API, update revision ACA, tunggu ready |

Deploy production hanya dari tag `v*`. Pull request dan push ke `main`/`dev` tidak melakukan deploy.

Fuseki dan Java API memakai workflow `deploy-core.yml` sejak rilis `v1.1.0`
karena image keduanya memuat ontology. Urutan deploy yang aman: `deploy-core`
(core) lebih dulu, lalu Node API dan frontend, karena readiness Node API
memeriksa Fuseki, Java, dan checksum ontology. `deploy-core` menunggu Java API
ready sampai 30 menit; `deploy-node-api` menunggu readiness sampai 100 menit
agar tidak gagal saat Java masih memuat ontology.

## 2. Prasyarat Azure

### 2.1 App registration OIDC

Pipeline memakai OIDC, bukan password service principal.

- Nama app registration: `gh-kbr-deploy`
- Federated credential:
  - issuer: `https://token.actions.githubusercontent.com`
  - subject: `repo:rrrambatsigma@210817053/kbr-kelompok5@1435731135:environment:production`
  - audience: `api://AzureADTokenExchange`
- GitHub mengirim subject dengan owner/repository ID. Subject tanpa ID akan gagal
  dengan `AADSTS700213`. Ambil nilai yang benar dari log `Azure login` jika ID berubah.

Jika perlu dibuat ulang:

```bash
APP_NAME="gh-kbr-deploy"
APP_ID=$(az ad app create --display-name "$APP_NAME" --query appId -o tsv)
az ad sp create --id "$APP_ID"
```

File `federated-credential.json`:

```json
{
  "name": "github-production",
  "issuer": "https://token.actions.githubusercontent.com",
  "subject": "repo:rrrambatsigma@210817053/kbr-kelompok5@1435731135:environment:production",
  "audiences": ["api://AzureADTokenExchange"]
}
```

```bash
az ad app federated-credential create \
  --id "$APP_ID" \
  --parameters @federated-credential.json
```

### 2.2 Role assignment

```bash
ACR_ID=$(az acr show -n kbrregistry --query id -o tsv)
RG_ID=$(az group show -n rg-kbr --query id -o tsv)

az role assignment create --assignee "$APP_ID" --role AcrPush --scope "$ACR_ID"
az role assignment create --assignee "$APP_ID" --role Reader --scope "$ACR_ID"
az role assignment create --assignee "$APP_ID" --role "Container Apps Contributor" --scope "$RG_ID"
az role assignment create --assignee "$APP_ID" --role Reader --scope "$RG_ID"
```

ACR admin user tetap disabled. ACA tetap menarik image memakai managed identity `id-kbr-acr-pull`.

## 3. Konfigurasi GitHub

### 3.1 Environment

Buat environment `production` di **Settings → Environments**:

- Required reviewers: aktif
- Deployment branches and tags: `v*`
- Tambahkan `main` juga jika ingin menjalankan dry run manual dari `main`.

Workflow frontend dan Node API memakai environment ini.

### 3.2 Variables

**Settings → Secrets and variables → Actions → Variables:**

| Name | Keterangan |
|---|---|
| `AZURE_CLIENT_ID` | app ID `gh-kbr-deploy` |
| `AZURE_TENANT_ID` | tenant Azure |
| `AZURE_SUBSCRIPTION_ID` | subscription Azure |
| `VITE_API_BASE_URL` | FQDN Node API |

**Secrets:**

| Name | Keterangan |
|---|---|
| `AZURE_STATIC_WEB_APPS_API_TOKEN` | deployment token Static Web App |

Tidak ada ACR password, service principal password, atau `DATABASE_URL` di GitHub.

### 3.3 Tag protection

Buat rule tag `v*` di **Settings → Tags** agar hanya maintainer yang bisa membuat tag production.

## 4. CI

File: `.github/workflows/ci.yml`

Job:

- `backend` — `npm ci`, migrasi database, typecheck, test Node API dengan PostgreSQL service.
- `frontend` — test, audit production dependencies, build `dist`.
- `reasoning` — test Spring Boot.
- `node-api-image` — build image Node API tanpa push.

CI tidak mengubah ACR, ACA, atau Static Web Apps.

## 5. Deploy Node API

File: `.github/workflows/deploy-node-api.yml`

### Trigger

- Push tag `v*`
- Manual `workflow_dispatch`

Manual dispatch memiliki input `deploy`:

- `deploy=false` (default) — hanya build dan push image.
- `deploy=true` — build, push, lalu update revision.

### Image

Image yang dipush:

```text
kbrregistry.azurecr.io/node-api:<commit-sha>
kbrregistry.azurecr.io/node-api:<tag-rilis>
```

Deploy selalu memakai tag commit SHA agar immutable.

### Deploy

```bash
az containerapp update \
  --name kbr-node-api \
  --resource-group rg-kbr \
  --image kbrregistry.azurecr.io/node-api:<commit-sha>
```

Workflow kemudian:

1. Menunggu revision baru menjadi `latestReadyRevisionName` dan image-nya
   sesuai commit SHA.
2. Menunggu `GET /api/health/ready` mengembalikan `200`.
3. Menampilkan daftar revision untuk diagnosa.

Readiness Node API mengecek Fuseki, Java, dan checksum ontology. Revision lama
tetap melayani traffic selama revision baru belum siap. Karena itu, workflow
tidak boleh hanya memanggil endpoint publik: endpoint itu bisa masih dilayani
revision lama. Gate `latestReadyRevisionName` memastikan revision baru benar-
benar aktif. Jika revision baru gagal, deploy dianggap gagal.

### Rollback

Lihat revision:

```bash
az containerapp revision list -n kbr-node-api -g rg-kbr -o table
```

Kembalikan traffic ke revision lama:

```bash
az containerapp ingress traffic set \
  -n kbr-node-api -g rg-kbr \
  --revision-weight <revision-lama>=100
```

Alternatif, deploy ulang image SHA sebelumnya:

```bash
az containerapp update \
  -n kbr-node-api -g rg-kbr \
  --image kbrregistry.azurecr.io/node-api:<sha-lama>
```

## 6. Deploy frontend

File: `.github/workflows/deploy-frontend.yml`

### Trigger

- Push tag `v*`
- Manual `workflow_dispatch`

### Proses

1. `npm ci`
2. `npm test`
3. `npm audit --omit=dev`
4. `npm run build:prod` dengan `VITE_API_BASE_URL`
5. verifikasi `dist/index.html` dan `dist/staticwebapp.config.json`
6. upload artifact `frontend-dist-<sha>`
7. deploy ke Static Web Apps
8. smoke test route utama

### Rollback

- Deploy ulang artifact `frontend-dist-<sha>` dari workflow run sebelumnya.
- Atau jalankan workflow manual dari tag lama yang masih valid.

Jangan mengubah ingress Fuseki/Java saat rollback frontend.

## 7. Checklist rilis

1. Merge PR ke `main`; CI harus hijau.
2. Buat tag `vX.Y.Z` dari `main`.
3. Push tag.
4. Approve environment `production` untuk tiga workflow: core, Node API, frontend.
5. Tunggu `Deploy core services` selesai (Fuseki lalu Java API ready), baru
   pastikan `Deploy Node API` dan `Deploy frontend` selesai.
6. Cek smoke test manual:

```bash
curl -fsS https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/live
curl -fsS https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/ready
curl -fsS https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/fuseki
curl -fsS https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/health/ontology
curl -fsS https://kbr-node-api.wittyhill-7f7bc515.eastasia.azurecontainerapps.io/api/plants
```

   Pastikan `/api/health/ontology` melaporkan checksum
   `00d133a0a321546b36edfa74e66a77e8c847f3f790902a06934ce1f81cca6332`
   (ontology 1.1.0, 44.521 triple),
   dan `latestReadyRevisionName` sama dengan `latestRevisionName`.

7. Cek halaman frontend:

```text
https://purple-field-037c13200.6.azurestaticapps.net/
https://purple-field-037c13200.6.azurestaticapps.net/modul
https://purple-field-037c13200.6.azurestaticapps.net/diagnosis
```

8. Catat revision ACA dan tag image di release notes.
9. Jika gagal, rollback Node API dan/atau frontend.

## 8. Status auth

Auth tetap `503` selama `DATABASE_URL` belum diaktifkan.

| Endpoint | Status |
|---|---|
| `POST /api/auth/register` | `503` |
| `POST /api/auth/login` | `503` |
| `GET /api/auth/me` | `401` |
| `GET /api/health/database` | `NOT_CONFIGURED` |

Pipeline CI/CD tidak boleh menambahkan `DATABASE_URL` atau mengubah env auth. Aktivasi auth adalah perubahan terpisah dan membutuhkan keputusan domain/cookie.

## 9. Troubleshooting

### Azure login gagal

- Pastikan environment job `production`.
- Pastikan subject federated credential cocok dengan subject di log:
  `repo:rrrambatsigma@210817053/kbr-kelompok5@1435731135:environment:production`.
- Error `AADSTS700213` berarti subject di Azure masih memakai format tanpa ID
  owner/repository. Perbarui federated credential, lalu jalankan ulang workflow.
- Pastikan `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, dan `AZURE_SUBSCRIPTION_ID` benar.
- Tunggu 1–2 menit setelah role assignment.

### Push ke ACR ditolak

- Pastikan service principal punya `AcrPush` pada scope ACR.
- Pastikan ACR login server `kbrregistry.azurecr.io`.
- Jangan mengaktifkan ACR admin user.

### Revision tidak sehat

```bash
az containerapp logs show -n kbr-node-api -g rg-kbr --tail 200
az containerapp revision list -n kbr-node-api -g rg-kbr -o table
```

- Cek `FUSEKI_BASE_URL` dan `REASONING_API_URL`.
- Pastikan Fuseki dan Java sehat.
- Rollback ke revision sebelumnya jika perlu.

### Revision baru gagal, tetapi endpoint publik masih 200

Gejala: `latestReadyRevisionName` tetap revision lama, revision baru berstatus
`ActivationFailed`, dan `/api/health/ready` publik masih 200 karena dilayani
revision lama. Ini bukan deploy sukses.

- Workflow sekarang menunggu `latestReadyRevisionName == latestRevisionName`
  sebelum menerima hasil.
- Cek checksum ontology Node dan Java:
  `GET /api/health/ontology` harus melaporkan
  `00d133a0a321546b36edfa74e66a77e8c847f3f790902a06934ce1f81cca6332`.
- File `04_ontology/ontology_md_inferred.ttl` dikunci LF di `.gitattributes`
  (`*.ttl text eol=lf`). Jangan commit ulang dengan CRLF dan jangan mengubah
  aturan itu menjadi `-text`: byte file harus identik di Windows dan Linux,
  karena perbedaan line ending mengubah SHA-256 dan membuat revision baru
  gagal readiness.
- Setelah mengubah ontology, deploy ulang Node API; jangan menganggap revision
  lama sebagai hasil deploy baru.

### Frontend masih memakai API lama

- `VITE_API_BASE_URL` ditanam saat build; mengubah variable setelah build tidak mengubah bundle.
- Jalankan ulang workflow frontend dari tag yang benar.
- Cek bundle tidak memuat `localhost:3000`.

### Tag deploy ditolak

- Pastikan tag dibuat dari `main`.
- Workflow Node API memeriksa `git merge-base --is-ancestor` terhadap `origin/main`.
- Pastikan tag protection mengizinkan maintainer.

## 10. Keamanan

- Tidak ada password Azure atau ACR di repository.
- OIDC federated credential dibatasi ke environment `production`.
- ACR admin user disabled.
- `FRONTEND_URL` tidak memakai wildcard.
- Image memakai tag SHA, bukan `latest`.
- Fuseki dan Java tetap internal.
- Secret hanya disimpan di GitHub Actions secrets/Azure secrets.
