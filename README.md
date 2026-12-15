# SIMOBILE - Aplikasi Kasir Toko Makmur Jaya

SIMOBILE adalah aplikasi kasir untuk **Toko Makmur Jaya** yang dibuat dengan **Ionic dan Angular**.
Pada UAS, aplikasi UTS dikembangkan supaya datanya tersimpan di server (REST API PHP + MySQL),
tetap bisa menampilkan produk saat offline, bisa memotret produk dari kamera, menampilkan peta
cabang, dan bisa di-install di HP sebagai PWA.

## Fitur UAS

| No | Fitur | Keterangan |
|----|-------|------------|
| 1 | Integrasi Web Service | Data produk dan transaksi diambil dari REST API PHP (folder `server/`) memakai `HttpClient`. |
| 2 | Nested JSON | `transactions.php` dan `transaction_detail.php` mengembalikan transaksi yang berisi object `customer` dan array `items`. Ditampilkan dengan interface `Transaction`, `TransactionItem`, dan `Customer`. |
| 3 | CRUD Produk via API | Tambah, ubah, dan hapus produk langsung tersimpan ke database MySQL. |
| 4 | Local Storage | Pilihan tema gelap/terang dan isi keranjang yang belum checkout tetap tersimpan walaupun aplikasi ditutup. |
| 5 | Camera | Foto produk bisa diambil dari kamera (Capacitor Camera) lalu di-upload ke server. Jika izin kamera ditolak, muncul pesan dan pengguna bisa memakai URL gambar. |
| 6 | IndexedDB (Offline) | Daftar produk disimpan di IndexedDB (Dexie). Saat offline, halaman Produk menampilkan data terakhir dan mencoba memuat ulang setiap 10 detik, sehingga data otomatis tersinkron saat internet kembali. |
| 7 | PWA | Service worker, manifest, ikon aplikasi, splash screen, dan halaman offline jika aplikasi dibuka tanpa internet dan belum ada data tersimpan. |
| 8 | Peta Cabang | Halaman Lokasi Cabang menampilkan 3 cabang dengan Leaflet. Marker bisa diklik untuk melihat nama, alamat, dan jam operasional. |

Setiap pemanggilan API menampilkan tulisan loading dan pesan error jika gagal.

Fitur dari UTS tetap ada: dashboard, pencarian produk, detail produk, keranjang, riwayat transaksi,
mode gelap, profil, dan tentang aplikasi.

## Menjalankan Backend

### 1. Database

1. Buka phpMyAdmin hosting kampus dan login dengan `hybrid_160424067` / `ubaya`.
2. Pilih database `hybrid_160424067`, buka tab **SQL**.
3. Jalankan isi file `server/database.sql`.

### 2. Koneksi

Ubah NRP di `server/koneksi.php` sesuai pemilik hosting:

```php
$username = "hybrid_160424067";
$password = "ubaya";
$dbname = "hybrid_160424067";
```

### 3. Upload API

1. Login SFTP (FileZilla/WinSCP): host `103.16.116.155`, port `22`, user `hybrid_160424067`, password `ubaya`.
2. Buat folder `/var/www/html/hybrid/160424067/simobile/`.
3. Upload semua file `.php` dari folder `server/` ke folder tersebut.
4. Di dalam folder `simobile/` buat folder `images` dengan permission `777` (untuk foto dari kamera).
5. Cek `https://ubaya.fun/hybrid/160424067/simobile/products.php` di browser, harus muncul data JSON.

### Daftar Endpoint

Base URL: `https://ubaya.fun/hybrid/160424067/simobile`

| Method | Endpoint | Parameter |
|--------|----------|-----------|
| GET | `/products.php` | - |
| GET | `/product_detail.php` | `id` |
| POST | `/new_product.php` | `name`, `category`, `buyPrice`, `sellPrice`, `stock`, `image` |
| POST | `/update_product.php` | `id`, `name`, `category`, `buyPrice`, `sellPrice`, `stock`, `image` |
| POST | `/delete_product.php` | `id` |
| GET | `/transactions.php` | - |
| GET | `/transaction_detail.php` | `id` |
| POST | `/new_transaction.php` | `customer_name`, `customer_phone`, `total` |
| POST | `/new_transaction_item.php` | `transaction_id`, `product_id`, `name`, `price`, `qty` |
| POST | `/upload_image.php` | `name`, `base64` |
| GET | `/branches.php` | - |

Contoh hasil `transaction_detail.php?id=1`:

```json
{
  "id": 1,
  "date": "2026-12-03 14:20:11",
  "total": 79000,
  "customer": { "id": 1, "name": "Budi Santoso", "phone": "081234567890" },
  "items": [
    { "productId": 1, "name": "Beras Ramos 5 kg", "price": 72000, "qty": 1 },
    { "productId": 4, "name": "Mi Instan", "price": 3500, "qty": 2 }
  ]
}
```

## Konfigurasi Aplikasi

Alamat API ada di variabel `apiUrl` pada file:

- `src/app/services/product.ts`
- `src/app/services/transaction.ts`
- `src/app/services/branch.ts`

```ts
apiUrl = 'https://ubaya.fun/hybrid/160424067/simobile';
```

API memakai hosting kelompok dengan NRP `160424067`.

## Instalasi dan Menjalankan Aplikasi

```bash
git clone https://github.com/senntott/UTS_Hybrid_Mobile_Progamming.git
cd UTS_Hybrid_Mobile_Progamming
npm install
ionic serve
```

Aplikasi berjalan di `http://localhost:8100`.

## Build dan Deploy PWA

1. Jalankan `ionic build --prod`. Hasilnya ada di folder `www`.
2. Login SFTP: host `103.16.116.155`, port `22`, user `pwa[NRP]`, password `ubaya`.
3. Upload semua isi folder `www` ke `/var/www/html/pwa/pwa[NRP]` (hapus `index.php` jika ada).
4. Buka `pwa[NRP].ubaya.fun` di HP, lalu pilih **Tambahkan ke layar utama / Install**.

Service worker hanya aktif pada hasil `ionic build --prod`, tidak aktif saat `ionic serve`.
Setelah aplikasi pertama kali dibuka online, tunggu sekitar 30 detik agar service worker selesai terpasang sebelum mencoba offline.

Kamera di browser hanya bisa dipakai lewat alamat `https://` atau `localhost`.

## Cara Mencoba Mode Offline

1. Buka aplikasi saat online minimal sekali.
2. Matikan internet, lalu buka halaman Produk: daftar produk terakhir tetap tampil dengan keterangan mode offline.
3. Nyalakan internet: dalam 10 detik data diperbarui otomatis.
4. Jika aplikasi dibuka offline dan belum pernah ada data tersimpan, muncul halaman "Anda Sedang Offline".

## Penyimpanan Lokal

| Penyimpanan | Nama | Isi |
|-------------|------|-----|
| localStorage | `simobile-dark-mode` | Pilihan tema |
| localStorage | `simobile-cart` | Isi keranjang |
| IndexedDB | `SimobileDB` tabel `products` | Daftar produk terakhir |

## Anggota Kelompok

| Nama | NRP |
|------|-----|
| Patrick Axellino Ang | 160424026 |
| Jeffersen Harjo Prawiro | 160424069 |
| Louis Michael Tjoeng | 160424067 |
| Kenny Andrew Limandjaja | 160424068 |
