# Dokumentasi Tampilan dan Fungsi Menu Pengajuan — Portal RISET Universitas Pelita Bangsa

Dokumen ini menjelaskan struktur antarmuka (UI) dan fungsi dari menu **Pengajuan** pada sistem informasi **RISET Universitas Pelita Bangsa**, yang terbagi menjadi tiga sub-menu utama: **Penelitian**, **Pengabdian**, dan **Buku**.

---

## 1. Sub-menu: Data Penelitian
Halaman ini (`Dashboard > Penelitian`) digunakan oleh dosen untuk melihat, mengelola, mengekspor, dan membuat usulan penelitian baru.

### A. Header & Tombol Aksi
* **Judul Halaman:** *Data Penelitian* dengan sub-judul *"Penelitian yang Anda ajukan"*.
* **Tombol Aksi di Kanan Atas:**
  * **Refresh (Ikon Putar):** Memuat ulang data terbaru pada tabel.
  * **Export Excel:** Mengunduh daftar data penelitian ke dalam format file Excel (`.xlsx`).
  * **+ Buat Penelitian:** Tombol utama (biru tua) untuk membuka formulir pengajuan penelitian baru.

### B. Kartu Ringkasan Status (6 Metrik)
Menampilkan jumlah usulan penelitian berdasarkan status prosesnya:
1. **Total:** Jumlah keseluruhan usulan penelitian.
2. **Approved DPPM:** Usulan yang telah disetujui oleh DPPM.
3. **Rejected DPPM:** Usulan yang ditolak oleh DPPM.
4. **Waiting:** Usulan yang sedang menunggu proses peninjauan/persetujuan.
5. **Revision:** Usulan yang memerlukan perbaikan/revisi.
6. **Revised:** Usulan yang telah selesai direvisi oleh pengusul.

### C. Tabel Data Penelitian
Menampilkan daftar riwayat penelitian dengan fitur pengurutan (*sorting*), pencarian, dan filter pada header kolom:
* **No:** Nomor urut data.
* **Judul Penelitian:** Judul lengkap usulan penelitian.
* **Ketua:** Nama dosen ketua peneliti beserta NIDN.
* **Prodi:** Program Studi pengusul (contoh: *Teknik Informatika*).
* **Tahun:** Tahun akademik pelaksanaan (contoh: *2026/2027*, *2024/2025*).
* **Semester:** Label semester (*Ganjil* / *Genap*).
* **Jenis:** Jenis/skema penelitian.
* **Aksi:** Ikon mata untuk melihat detail lengkap usulan penelitian.
* **Paginasi:** Navigasi halaman di bagian kanan bawah (contoh: *1-2 dari 2 data*).

---

## 2. Sub-menu: Data Pengabdian
Halaman ini (`Dashboard > Pengabdian`) memiliki tata letak dan fungsionalitas yang serupa dengan halaman Penelitian, namun dikhususkan untuk mengelola kegiatan Pengabdian kepada Masyarakat (PkM).

### A. Header & Tombol Aksi
* **Judul Halaman:** *Data Pengabdian* dengan sub-judul *"Pengabdian yang Anda ajukan"*.
* **Tombol Aksi:**
  * **Refresh:** Memperbarui tampilan data.
  * **Export Excel:** Mengekspor data pengabdian ke format Excel.
  * **+ Buat Pengabdian:** Membuka formulir pengajuan kegiatan pengabdian baru.

### B. Kartu Ringkasan Status (6 Metrik)
1. **Total**
2. **Approved DPPM**
3. **Rejected DPPM**
4. **Waiting**
5. **Revision**
6. **Revised**

### C. Tabel Data Pengabdian
Memiliki fitur *sorting*, pencarian, dan filter kolom dengan struktur:
* **No**
* **Judul Pengabdian**
* **Ketua** (Nama dan NIDN)
* **Prodi**
* **Tahun**
* **Semester** (*Ganjil* / *Genap*)
* **Jenis** (contoh: *Proposal Pengabdian*)
* **Aksi** (Ikon mata untuk melihat detail usulan)
* **Paginasi:** Informasi jumlah data di kanan bawah (contoh: *1-3 dari 3 data*).

---

## 3. Sub-menu: Data Buku
Halaman ini (`Dashboard > Buku`) digunakan untuk mengajukan dan memantau proses persetujuan karya buku dosen.

### A. Header & Tombol Aksi
* **Judul Halaman:** *Data Buku* dengan sub-judul *"Pengajuan buku yang Anda buat"*.
* **Tombol Aksi:**
  * **Refresh:** Memuat ulang tabel data buku.
  * **+ Ajukan Buku:** Tombol utama untuk membuat pengajuan buku baru.

### B. Kartu Ringkasan Status (7 Metrik)
Alur status pada pengajuan buku lebih spesifik dan mengikuti tahapan verifikasi berjenjang:
1. **Total:** Jumlah keseluruhan pengajuan buku.
2. **On Process Kaprodi:** Sedang dalam proses peninjauan Kepala Program Studi.
3. **Revision Prodi/KPPMF:** Memerlukan revisi berdasarkan catatan Prodi atau KPPMF.
4. **On Process KPPMF:** Sedang diproses oleh Komite/Koordinator Penelitian dan Pengabdian Fakultas (KPPMF).
5. **On Process DPPM:** Sedang diproses oleh DPPM.
6. **On Process DAU:** Sedang dalam proses verifikasi Direktorat Administrasi Umum/Keuangan (DAU).
7. **Selesai DAU:** Proses verifikasi dan administrasi buku telah selesai.

### C. Tabel Data Buku
Menampilkan kolom-kolom informasi buku dengan fitur pencarian dan filter:
* **Judul Buku**
* **Kategori**
* **Jenis Penerbit**
* **Pengusul**
* **Prodi**
* **Tahun**
* **Tgl Pengajuan**
* **Empty State:** Jika belum ada pengajuan buku, tabel akan menampilkan ikon dokumen dengan pesan *"Belum ada data buku"*.