# PARKWISE — Paket Vercel

Paket ini mempertahankan dua halaman antarmuka Parkwise: layar gerbang (`index.html`) dan navigasi HP (`hp_navigasi.html`). Pembuatan tiket dan QR memakai Vercel Functions + Supabase (Postgres), bukan PHP/MySQL lokal.

## 1. Siapkan database Supabase
1. Buat akun/proyek di https://supabase.com/ (pilih region terdekat yang tersedia).
2. Buka **SQL Editor → New query**.
3. Salin seluruh isi `database_supabase.sql`, lalu klik **Run**.
4. Buka **Project Settings → API**. Salin **Project URL** dan **service_role key**. Jangan pernah menaruh service_role key di HTML atau membagikannya.

## 2. Upload ke GitHub
1. Ekstrak ZIP ini.
2. Buat repository baru di https://github.com/.
3. Upload semua isi folder `PARKWISE_VERCEL` (pastikan `index.html`, `api/`, `vercel.json`, dan `package.json` berada di root repository, bukan di dalam folder bersarang).

## 3. Deploy ke Vercel
1. Masuk https://vercel.com/ lalu pilih **Add New → Project**.
2. Import repository GitHub tadi.
3. Framework Preset: **Other**. Build Command dan Output Directory boleh dikosongkan.
4. Di **Environment Variables**, tambahkan:
   - `SUPABASE_URL` = Project URL Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key Supabase
   - `SENSOR_API_KEY` = string rahasia panjang buatan sendiri (opsional sampai sensor cloud dipakai)
5. Klik **Deploy**. Setelah berhasil, buka domain `.vercel.app`.

## 4. Uji alur tiket & QR
1. Buka domain Vercel pada laptop.
2. Pilih slot hijau lalu tekan tombol ENTER / Buat Tiket.
3. QR akan berisi URL publik `https://domain-vercel/api/ticket?token=...`.
4. Scan dengan kamera HP. HP akan diarahkan ke halaman `hp_navigasi.html` dengan slot, kode tiket, dan pintu yang sesuai.
5. Coba buat tiket untuk slot yang sama lagi: server seharusnya menolak karena status sudah reserved.

## 5. Penting untuk sensor ESP32
- Browser yang membuka situs HTTPS Vercel umumnya memblokir `fetch()` langsung ke alamat ESP32 `http://192.168...` karena mixed content/CORS. Jadi mode input IP ESP32 yang ada di UI belum menjadi jalur sensor cloud yang andal.
- API `POST /api/sensor-update` sudah disediakan untuk menerima status A1–A4 dengan header `x-sensor-key` yang cocok dengan `SENSOR_API_KEY`. Firmware ESP32 perlu dikembangkan agar mengirim data HTTPS ke endpoint ini; sketch lokal `/status` lama belum melakukan sinkronisasi tersebut.
- Untuk saat ini, halaman masih menampilkan denah dan status simulasi. Jangan menganggap status 30 slot sudah berasal dari sensor fisik; hardware yang direncanakan hanya membaca A1–A4.

## 6. Batasan prototipe
- Tiket memiliki masa berlaku 10 menit. Pemeriksaan kedaluwarsa dilakukan ketika QR dibuka. Otomatisasi pembersihan slot setelah kedaluwarsa belum dibuat; slot yang reserved perlu direset dari tabel `slots` atau ditambahkan job terjadwal.
- Navigasi adalah denah/jalur internal statis dengan panduan suara browser, bukan navigasi GPS real-time.
- Jangan gunakan untuk operasional publik tanpa menambahkan autentikasi/admin, pembatasan akses sensor, logging, dan uji lapangan.

## Reset status slot untuk pengujian
Jalankan di Supabase SQL Editor (akan mengosongkan seluruh slot dan menonaktifkan tiket aktif):

```sql
update public.slots set status='free', updated_at=now();
update public.tickets set status='cancelled' where status='active';
```
