# Azure Database for PostgreSQL — TaniCare

Dokumen persiapan Phase 4. Tidak ada resource Azure yang dibuat oleh dokumen ini.

## 1. Fungsi PostgreSQL

PostgreSQL hanya menyimpan data akun dan session:

- `users`
- `sessions`

PostgreSQL **bukan** pengganti Fuseki/TDB2. Pengetahuan penyakit, gejala, varietas, dan pengendalian tetap berada di ontology/RDF.

Auth bersifat opsional:

- `DATABASE_URL` kosong: modul publik tetap berjalan, endpoint auth mengembalikan `503`.
- `DATABASE_URL` terisi: register/login/session aktif.

## 2. Schema saat ini

### `users`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `uuid` | Primary key |
| `email` | `text` | Unik, wajib lowercase |
| `name` | `text` | Nama pengguna |
| `password_hash` | `text` | scrypt hash |
| `role` | `text` | `user` atau `admin` |
| `created_at` | `timestamptz` | Waktu dibuat |

### `sessions`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | FK ke `users`, cascade delete |
| `token_hash` | `text` | SHA-256 dari session token |
| `expires_at` | `timestamptz` | Waktu kedaluwarsa |
| `created_at` | `timestamptz` | Waktu dibuat |

Index:
- `sessions_user_id_idx`
- `sessions_expires_at_idx`

## 3. Persyaratan Azure

Rekomendasi:

- Azure Database for PostgreSQL Flexible Server
- PostgreSQL versi **16**
- Ukuran awal **Burstable B1ms** untuk demo/akademik
- Storage awal 32 GB
- Private access/VNet jika memungkinkan
- SSL wajib aktif
- Backup retention minimal 7 hari

B1ms dan batas koneksi harus dicek pada region/subscription yang dipakai. Jangan mengasumsikan batas koneksi sebelum melihat parameter server.

## 4. Environment variables

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/tanicare?sslmode=require
DATABASE_SSL=true
DATABASE_SSL_REJECT_UNAUTHORIZED=true
DATABASE_SSL_CA_PATH=/run/secrets/azure-postgres-ca.pem
DATABASE_POOL_MAX=5
DATABASE_CONNECTION_TIMEOUT_MS=5000
```

Catatan:

- Jangan commit `DATABASE_URL`.
- Simpan connection string di ACA secret/Key Vault.
- Password dengan karakter khusus harus di-URL-encode.
- `DATABASE_SSL_CA_PATH` hanya diisi jika CA disediakan sebagai file.
- Jangan gunakan `DATABASE_SSL_REJECT_UNAUTHORIZED=false` di production.

## 5. TLS/SSL

Azure Database for PostgreSQL Flexible Server menggunakan sertifikat TLS. Untuk production:

1. Unduh CA certificate resmi Azure.
2. Simpan sebagai secret/file di container.
3. Set:

```env
DATABASE_SSL=true
DATABASE_SSL_REJECT_UNAUTHORIZED=true
DATABASE_SSL_CA_PATH=/run/secrets/azure-postgres-ca.pem
```

Jika CA tidak tersedia, jangan menurunkan verifikasi secara otomatis. Koneksi harus gagal dan diperbaiki konfigurasinya.

Local development:

```env
DATABASE_SSL=false
```

## 6. Migration

Runner sekarang:

- membuat tabel `schema_migrations`
- mencatat versi dan checksum
- melewati migration yang sudah diterapkan
- memakai advisory lock
- memakai transaksi per migration
- gagal jika checksum migration lama berubah

Perintah lokal:

```powershell
cd 06_backend/node-api
npm run db:migrate
npm run db:migrate:status
```

Production menggunakan image Node yang sama:

```text
node dist/db/migrate.js
```

Jalankan sebagai ACA Job atau langkah CI sebelum revision Node baru.

### Menambah migration

1. Buat file baru dengan urutan berikutnya, misalnya `002_add_profile.sql`.
2. Jangan mengubah migration lama yang sudah production.
3. Jalankan `npm run db:migrate`.
4. Periksa `npm run db:migrate:status`.

## 7. Connection pool

Default:

```text
DATABASE_POOL_MAX=10
DATABASE_CONNECTION_TIMEOUT_MS=5000
```

Rumus:

```text
total koneksi = DATABASE_POOL_MAX × jumlah replica Node
```

Sisakan headroom untuk migration job dan operasi admin. Contoh: 5 koneksi × 2 replica = 10, masih di bawah batas server.

Jangan menaikkan pool tanpa mengecek `max_connections` server dan jumlah replica.

## 8. Health check

Endpoint baru:

```text
GET /api/health/database
```

Status:

- `UP`
- `DOWN` — HTTP 503
- `NOT_CONFIGURED` — HTTP 200, karena auth opsional

Endpoint ini **tidak** mengubah `/api/health/ready`. Readiness utama tetap mengukur Fuseki, Java, dan ontology agar diagnosis publik tidak bergantung pada PostgreSQL.

## 9. Azure CLI — review sebelum eksekusi

Ganti nilai placeholder. Jangan jalankan sebelum resource group, region, biaya, dan network disetujui.

```powershell
$RG = "rg-kbr-prod"
$LOCATION = "southeastasia"
$SERVER = "pg-kbr-prod"
$DB = "tanicare"
$ADMIN = "tanicareadmin"

az postgres flexible-server create `
  --resource-group $RG `
  --name $SERVER `
  --location $LOCATION `
  --admin-user $ADMIN `
  --admin-password "<secure-password>" `
  --version 16 `
  --tier Burstable `
  --sku-name Standard_B1ms `
  --storage-size 32
```

Pilihan jaringan:
- Private access/VNet: direkomendasikan.
- Public access + firewall: hanya jika VNet belum tersedia; batasi IP.

Aturan firewall contoh:

```powershell
az postgres flexible-server firewall-rule create `
  --resource-group $RG `
  --name $SERVER `
  --rule-name allow-aca `
  --start-ip-address "<ACA_OUTBOUND_IP>" `
  --end-ip-address "<ACA_OUTBOUND_IP>"
```

Membuat database:

```powershell
az postgres flexible-server db create `
  --resource-group $RG `
  --server-name $SERVER `
  --database-name $DB
```

Jangan menaruh password nyata di file repository atau chat.

## 10. Verifikasi koneksi

```powershell
cd 06_backend/node-api
$env:DATABASE_URL = "postgresql://..."
$env:DATABASE_SSL = "true"
$env:DATABASE_SSL_REJECT_UNAUTHORIZED = "true"
$env:DATABASE_SSL_CA_PATH = "<path-ca>"
npm run db:migrate:status
```

Production:

```text
GET /api/health/database
```

## 11. Backup dan restore

- Aktifkan automated backup/PITR.
- Retention minimal 7 hari; sesuaikan kebutuhan.
- Sebelum migrasi besar, buat manual backup.
- Uji restore ke server sementara, jangan langsung ke production.
- Simpan dokumentasi RPO/RTO.

## 12. Troubleshooting

| Gejala | Periksa |
|---|---|
| `password authentication failed` | URL encoding password, user, database |
| TLS error | CA path, `DATABASE_SSL_REJECT_UNAUTHORIZED`, jam sistem |
| `ECONNREFUSED` | Firewall/VNet, host, port 5432 |
| `too many connections` | `DATABASE_POOL_MAX`, jumlah replica, `max_connections` |
| migration timeout | advisory lock, koneksi, ukuran migration |
| auth 503 | `DATABASE_URL` kosong atau database tidak siap |
| public modul tetap jalan | benar, auth tidak boleh memblokir retrieval |

## 13. Keamanan

- Jangan gunakan admin server untuk aplikasi sehari-hari.
- Gunakan user aplikasi dengan privilege minimum.
- Simpan credential di Key Vault/ACA secrets.
- Jangan expose PostgreSQL ke internet tanpa firewall.
- Rotasi password.
- Log tidak boleh memuat connection string.
- Gunakan TLS terverifikasi.
- Batasi akses migration job.

## 14. Estimasi biaya

Asumsi:

- Flexible Server Burstable B1ms
- 32 GB storage
- Backup 7 hari
- Region Southeast Asia
- Traffic kecil untuk demo

Biaya aktual bergantung pada harga region, storage, backup, dan jam hidup. Cek Azure Pricing Calculator sebelum provisioning. Untuk Azure for Students, buat budget alert dan matikan resource saat tidak dipakai.

## 15. Acceptance checklist

- [ ] Database Flexible Server dibuat setelah approval.
- [ ] Database `tanicare` tersedia.
- [ ] User aplikasi/secret tersedia.
- [ ] Firewall/VNet dikonfigurasi.
- [ ] SSL CA tersedia.
- [ ] Migrasi dijalankan lewat runner.
- [ ] `schema_migrations` terisi.
- [ ] `/api/health/database` UP.
- [ ] Register/login/logout production diuji.
- [ ] Modul publik tetap berjalan tanpa database.
