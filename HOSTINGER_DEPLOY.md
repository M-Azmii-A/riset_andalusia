# Panduan Deploy Portal RISET STIKES Andalusia ke Hostinger

Aplikasi ini adalah aplikasi web statis (React + Vite) yang terhubung langsung ke **Firebase Auth & Cloud Firestore**, sehingga dapat langsung dipasang pada **Hostinger Shared Hosting (hPanel)** tanpa perlu server Node.js.

## 1. Build Aplikasi untuk Produksi
Jalankan perintah berikut di terminal komputer Anda (atau unduh hasil build jika diekspor dari platform ini):

```bash
npm install
npm run build
```

Hasil build produksi akan tersimpan di dalam folder **`dist/`**, termasuk file **`.htaccess`** yang sudah disiapkan otomatis untuk Hostinger (Apache/LiteSpeed).

## 2. Upload ke Hostinger (hPanel)
1. Login ke **Hostinger hPanel** → buka **Websites** → **Manage** → **File Manager**.
2. Masuk ke folder **`public_html/`** (atau subfolder domain/subdomain seperti `public_html/riset/` jika menggunakan subfolder).
3. Hapus file default seperti `default.php` jika masih ada.
4. Upload **seluruh isi** folder `dist/` (bukan folder `dist`-nya sendiri, melainkan `index.html`, `.htaccess`, folder `assets/`, dll.).
   - Tip: Anda bisa mem-ZIP isi folder `dist/`, upload ke `public_html/`, lalu klik kanan **Extract**.
   - Pastikan file tersembunyi **`.htaccess`** ikut ter-upload (aktifkan *Show hidden files* di pengaturan File Manager bila belum terlihat).
5. Pastikan **SSL (HTTPS)** aktif pada domain Anda di menu **Security → SSL** Hostinger.

> Catatan jika dipasang di subfolder (mis. `https://stikesandalusia.ac.id/riset/`): ubah baris `RewriteBase /` di dalam `.htaccess` menjadi `RewriteBase /riset/`.

## 3. Wajib: Tambahkan Domain Hostinger ke Firebase Authorized Domains
Agar tombol **Masuk dengan Akun Google** berfungsi di domain Hostinger Anda:
1. Buka [Firebase Console](https://console.firebase.google.com/) dan pilih proyek Firebase aplikasi ini (`opportune-gateway-2g33w`).
2. Masuk ke **Authentication → Settings → Authorized domains**.
3. Klik **Add domain** lalu masukkan domain/subdomain Hostinger Anda (contoh: `riset.stikesandalusia.ac.id` atau `stikesandalusia.ac.id`, tanpa `https://`).
4. Simpan perubahan, lalu buka website Hostinger Anda dan uji login Google.

## 4. Opsional: Deploy Otomatis lewat Git di Hostinger
Jika menggunakan paket Hostinger yang mendukung **Git Deploy / Node.js Web App**:
- Hubungkan repositori GitHub proyek ini.
- Set **Build command**: `npm run build`
- Set **Output directory**: `dist`
- Setelah deploy selesai, tetap pastikan langkah **Authorized domains** di Firebase (nomor 3) sudah ditambahkan.
