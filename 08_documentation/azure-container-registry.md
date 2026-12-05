# Azure Container Registry — TaniCare Phase 5

Dokumen ini mencatat build, smoke test, push, dan verifikasi image untuk rilis `v1.0.0`.

## Registry

| Item | Nilai |
|---|---|
| Nama ACR | `kbrregistry` |
| Login server | `kbrregistry.azurecr.io` |
| Resource group | `rg-kbr` |
| Region | `eastasia` |
| SKU aktual | `Standard` |
| Admin user | Tidak dipakai |
| Autentikasi | `az acr login` |

Catatan: SKU yang terbaca dari Azure saat verifikasi adalah **Standard**, bukan Basic.

## Baseline

| Item | Nilai |
|---|---|
| Branch build | `deploy/azure` |
| Commit SHA | `0ace7c29e35745314979be48d8c1540a183259ec` |
| Release | `v1.0.0` |
| Platform | `linux/amd64` |
| Tanggal build | 2026-12-04 |

## Image

| Image | Repository | Tag commit | Tag rilis | Digest | Ukuran lokal |
|---|---|---|---|---|---|
| Node API | `node-api` | `0ace7c29e35745314979be48d8c1540a183259ec` | `v1.0.0` | `sha256:11d90ccd3cd1f24e0ef0be36563a2c32d81828f6b1e41594d97e3d9daf4bff99` | 255 MB |
| Java API | `java-api` | `0ace7c29e35745314979be48d8c1540a183259ec` | `v1.0.0` | `sha256:32d1d72a3c0d0fb9aae68f2870b52b9840f57ea1377cc4be3373fd661836407e` | 556 MB |
| Fuseki | `fuseki` | `0ace7c29e35745314979be48d8c1540a183259ec` | `v1.0.0` | `sha256:535d0aadf68fad8e82fa499beaba363ee97abb071f992669bcec6f704b1ef1db` | 670 MB |

Image frontend tidak dipush pada fase ini karena production frontend memakai Azure Static Web Apps.

## Smoke test

### Node API

- Image dijalankan pada network Compose.
- Environment DB, Fuseki, dan Java diarahkan ke service Compose.
- `/api/health/ready` → `UP`
- `/api/health/database` → `UP`
- Container tidak crash saat startup.

### Java API

- Image dijalankan terpisah.
- Ontology berhasil dimuat.
- Klasifikasi Openllet berhasil:
  - Jamur 34
  - Bakteri 7
  - Virus 10
  - Oomycete 1
  - Fitoplasma 1
- `/api/ontology/status` → HTTP 200.
- Startup container lebih lambat dari host, sekitar 2–4 menit pada mesin uji.
- Health check production harus memakai startup probe panjang.

### Fuseki

- Image dijalankan dengan volume TDB2.
- Ontology dimuat: 28.721 tuple.
- `/$/ping` → HTTP 200.
- Query `COUNT(*)` mengembalikan **26.791** triple.
- Data tetap tersedia setelah restart.

## Push

Semua image berhasil dipush:

```text
kbrregistry.azurecr.io/node-api:v1.0.0
kbrregistry.azurecr.io/node-api:0ace7c29e35745314979be48d8c1540a183259ec

kbrregistry.azurecr.io/java-api:v1.0.0
kbrregistry.azurecr.io/java-api:0ace7c29e35745314979be48d8c1540a183259ec

kbrregistry.azurecr.io/fuseki:v1.0.0
kbrregistry.azurecr.io/fuseki:0ace7c29e35745314979be48d8c1540a183259ec
```

## Pull verification

Perintah `docker pull` untuk ketiga tag `v1.0.0` berhasil. Manifest ACR menunjukkan tag commit dan tag rilis mengarah ke digest yang sama.

## Cara memakai di Phase 6

Gunakan tag immutable berbasis commit SHA untuk deployment:

```text
kbrregistry.azurecr.io/node-api:0ace7c29e35745314979be48d8c1540a183259ec
kbrregistry.azurecr.io/java-api:0ace7c29e35745314979be48d8c1540a183259ec
kbrregistry.azurecr.io/fuseki:0ace7c29e35745314979be48d8c1540a183259ec
```

Jika memakai tag rilis:

```text
kbrregistry.azurecr.io/node-api:v1.0.0
kbrregistry.azurecr.io/java-api:v1.0.0
kbrregistry.azurecr.io/fuseki:v1.0.0
```

Untuk production, prioritaskan digest atau tag SHA agar revision tidak berubah diam-diam.

## Catatan keamanan

- ACR admin user tidak dipakai.
- Credential tidak disimpan di repository.
- Image tidak memuat `.env`.
- Fuseki dan Java tetap harus memakai internal ingress di ACA.
- Frontend production memakai Static Web Apps.
