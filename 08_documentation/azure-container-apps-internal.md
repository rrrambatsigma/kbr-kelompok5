# Azure Container Apps — Internal Services

Dokumen hasil deployment Fase 6 untuk Apache Jena Fuseki dan Java Spring Boot Reasoning API.

## 1. Resource Azure

| Item | Nilai |
|---|---|
| Subscription | Azure for Students |
| Resource group | `rg-kbr` |
| Region | `East Asia` |
| Container Apps Environment | `cae-kbr-prod` |
| Environment mode | WorkloadProfiles |
| Log Analytics | `log-kbr` |
| Fuseki app | `kbr-fuseki` |
| Java app | `kbr-java-api` |
| ACR | `kbrregistry.azurecr.io` |
| Identity | `id-kbr-acr-pull` |
| Storage account | `stkbrfsk12050017` |
| Azure Files share | `fuseki-data` |

Catatan: environment awal `cae-kbr` dan `cae-kbr-std` dibuat dalam mode Express dan tidak mendukung Azure Files, sehingga dihapus. Deployment final memakai `cae-kbr-prod` dengan mode WorkloadProfiles.

## 2. Image

| Service | Image | Digest |
|---|---|---|
| Fuseki | `kbrregistry.azurecr.io/fuseki:0ace7c29e35745314979be48d8c1540a183259ec` | `sha256:535d0aadf68fad8e82fa499beaba363ee97abb071f992669bcec6f704b1ef1db` |
| Java | `kbrregistry.azurecr.io/java-api:0ace7c29e35745314979be48d8c1540a183259ec` | `sha256:32d1d72a3c0d0fb9aae68f2870b52b9840f57ea1377cc4be3373fd661836407e` |

ACR pull memakai user-assigned managed identity `id-kbr-acr-pull` dengan role `AcrPull`. Admin user ACR tidak dipakai.

## 3. Fuseki

### Konfigurasi

| Item | Nilai |
|---|---|
| Container App | `kbr-fuseki` |
| Ingress | Internal |
| Target port | `3030` |
| Min replicas | 1 |
| Max replicas | 1 |
| CPU | 1.0 vCPU |
| Memory | 2 GiB |
| Health path | `/$/ping` |
| Dataset | `plant-kb` |
| Internal FQDN | `kbr-fuseki.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io` |

### Persistent storage

Azure Files `fuseki-data` dimount ke `/data`.

TDB2 tidak dijalankan langsung di SMB karena lock file TDB2 menghasilkan `Permission denied` setelah restart. Solusi yang dipakai:

1. Dataset TDB2 disimpan di Azure Files.
2. Saat startup, dataset disalin dari `/data` ke local disk `/tmp/fuseki-data`, dengan `tdb.lock` dikecualikan.
3. Fuseki menjalankan TDB2 dari local disk.
4. Jika Azure Files masih kosong, TDB2 dibuat dari ontology image, lalu disalin kembali ke Azure Files tanpa `tdb.lock`.
5. Hanya satu replica yang diizinkan.

Dengan cara ini data tetap persisten di Azure Files, tetapi locking TDB2 berjalan di local disk container.

### Health dan query

- `/$/ping` → HTTP 200
- Query `COUNT(*)` → **26.791 triple**
- Dataset berhasil dimuat ulang dari Azure Files setelah restart tanpa memuat ulang ontology dari file TTL.

## 4. Java Spring Boot

| Item | Nilai |
|---|---|
| Container App | `kbr-java-api` |
| Ingress | Internal |
| Target port | `8082` |
| Min replicas | 1 |
| Max replicas | 1 |
| CPU | 1.0 vCPU |
| Memory | 2 GiB |
| Internal FQDN | `kbr-java-api.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io` |

### Environment

```text
SERVER_ADDRESS=0.0.0.0
SERVER_PORT=8082
ONTOLOGY_FILE_PATH=/app/data/ontology_md_inferred.ttl
ONTOLOGY_FAIL_FAST=true
ONTOLOGY_REASONING_TIMEOUT_MS=600000
```

### Health probe

- Startup: `GET /actuator/health/readiness`
- Readiness: `GET /actuator/health/readiness`
- Liveness: `GET /actuator/health/liveness`
- Startup tolerance: `failureThreshold=60`, `periodSeconds=10`

### Hasil

- Spring Boot startup: sekitar 33 detik di ACA
- Ontology loaded: `true`
- Ready: `true`
- Consistent: `true`
- Klasifikasi Openllet:
  - Jamur 34
  - Bakteri 7
  - Virus 10
  - Oomycete 1
  - Fitoplasma 1
  - Nematoda 0
- Unclassified: 0
- `/api/ontology/status` → HTTP 200

## 5. Internal networking

Kedua Container App memakai:

```text
external: false
```

Fuseki dan Java tidak memiliki public ingress.

FQDN internal:

```text
https://kbr-fuseki.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
https://kbr-java-api.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
```

Catatan: HTTP internal ingress mengembalikan `301`, jadi Node API Fase 7 harus memakai **HTTPS**.

## 6. Verifikasi internal

Smoke container sementara dijalankan di environment yang sama:

```text
FUSEKI_HTTP=200
JAVA_HTTP=200
SPARQL_HTTP=200
SPARQL count=26791
```

Smoke container sudah dihapus setelah pengujian.

## 7. Public accessibility

- `external: false` pada kedua app.
- Akses dari luar environment tidak memberikan data; endpoint internal mengembalikan 404.
- Tidak ada DNS publik/custom domain untuk Fuseki atau Java.

## 8. Log dan status

- Fuseki: revision `kbr-fuseki--nvt5wuv`, healthy, 1 replica.
- Java: revision `kbr-java-api--pb96mdr`, healthy, 1 replica.
- Log Fuseki menunjukkan proses copy dataset dari Azure Files lalu `Start Fuseki`.
- Log Java menunjukkan ontology loaded dan Tomcat started.

## 9. Perkiraan biaya

Asumsi:

- 2 Container Apps selalu aktif
- masing-masing 1 vCPU / 2 GiB
- Azure Files 5 GiB
- Log Analytics

Biaya aktual bergantung pada region, durasi hidup, dan retensi log. Cek Azure Pricing Calculator dan budget alert. Dua app dengan min replica 1 adalah komponen biaya utama.

## 10. Restart dan troubleshooting

Restart Fuseki:

```powershell
az containerapp revision restart -n kbr-fuseki -g rg-kbr --revision <revision-name>
```

Restart Java:

```powershell
az containerapp revision restart -n kbr-java-api -g rg-kbr --revision <revision-name>
```

Lihat log:

```powershell
az containerapp logs show -n kbr-fuseki -g rg-kbr --tail 100
az containerapp logs show -n kbr-java-api -g rg-kbr --tail 100
```

Jika Fuseki gagal lock TDB2:

- pastikan hanya 1 replica,
- pastikan startup menyalin dataset ke `/tmp` dan tidak membuka TDB2 langsung di `/data`,
- jangan menghapus share tanpa backup.

Jika Java gagal siap:

- cek startup probe,
- cek `ONTOLOGY_FILE_PATH`,
- cek log Openllet,
- jangan restart sebelum startup probe selesai.

## 11. Untuk Fase 7

Node API harus memakai:

```env
FUSEKI_BASE_URL=https://kbr-fuseki.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
REASONING_API_URL=https://kbr-java-api.internal.wittyhill-7f7bc515.eastasia.azurecontainerapps.io
```

Gunakan environment `cae-kbr-prod` yang sama. Jangan gunakan `localhost`.
