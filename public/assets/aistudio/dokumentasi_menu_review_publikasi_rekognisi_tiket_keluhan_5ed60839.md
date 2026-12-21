# Dokumentasi Tampilan dan Fungsi Menu Pendukung — Portal RISET Universitas Pelita Bangsa

Dokumen ini menjelaskan struktur antarmuka (UI) dan fungsi utama dari empat menu pada sidebar portal **RISET Universitas Pelita Bangsa**, yaitu: **Review Proposal**, **Jurnal & Publikasi**, **Rekognisi**, dan **Tiket Keluhan**.

## 1. Menu Review Proposal (`Dashboard > Review`)

Halaman ini digunakan oleh dosen yang ditugaskan sebagai *reviewer* untuk meninjau, menilai, dan memberikan masukan terhadap proposal penelitian atau pengabdian yang diajukan oleh dosen lain.

### A. Header & Filter Status

* **Judul Halaman:** *Review Proposal* dengan ringkasan jumlah tugas di bawahnya (contoh: *0 tugas • 0 belum selesai*).
* **Tab Filter di Kanan Atas:**
  * **Aktif:** Menampilkan daftar proposal yang sedang menunggu untuk direviu.
  * **Selesai:** Menampilkan riwayat proposal yang telah selesai direviu.
  * **Semua:** Menampilkan seluruh tugas reviu tanpa filter status.
  * **Tombol Refresh (Ikon Putar):** Memuat ulang daftar tugas reviu terbaru.

### B. Area Konten Utama

* **Empty State:** Jika belum ada penugasan reviu, sistem akan menampilkan ikon kotak masuk (*inbox*) kosong dengan keterangan *"Belum ada proposal yang ditugaskan kepada Anda"*.

---

## 2. Menu Jurnal & Publikasi (`Dashboard > Publikasi`)

Diakses melalui menu sidebar **Publikasi Terdahulu**, halaman ini berfungsi sebagai repositori untuk mengelola riwayat publikasi ilmiah dosen (artikel jurnal, prosiding, maupun buku ajar).

### A. Header & Tombol Aksi

* **Judul Halaman:** *Jurnal & Publikasi* dengan sub-judul *"Kelola publikasi saya"*.
* **Tombol Aksi di Kanan Atas:**
  * **Refresh (Ikon Putar):** Memperbarui data pada tabel publikasi.
  * **Export Excel:** Mengunduh seluruh data publikasi ke dalam format file Excel (`.xlsx`).
  * **+ Tambah Jurnal:** Tombol utama (biru tua) untuk menambahkan data publikasi baru secara manual.

### B. Tabel Data Publikasi

Menampilkan daftar publikasi ilmiah dengan fitur *sorting*, pencarian, dan filter pada header kolom:

* **No:** Nomor urut data.
* **Judul Publikasi:** Menampilkan judul karya ilmiah beserta nama jurnal/prosiding/penerbit, volume, nomor, halaman, dan tahun terbit di baris bawahnya.
* **Jenis:** Badge kategori kegiatan sumber publikasi (*Penelitian* atau *Pengabdian*).
* **Indeksasi:** Badge status akreditasi atau indeksasi publikasi (contoh: *Jurnal Nasional Terakreditasi SINTA*, *Nasional e-ISSN*, *Prosiding Terindeks*).
* **Tanggal:** Tanggal terbit/publikasi (contoh: *13 Sep 2025*).
* **Link:** Ikon tautan (*hyperlink*) berwarna biru untuk membuka langsung halaman web jurnal atau repositori dokumen terkait.
* **Aksi:** Tiga ikon manajemen data:
  * *Ikon Mata:* Melihat detail lengkap data publikasi.
  * *Ikon Pensil:* Mengedit/memperbarui informasi publikasi.
  * *Ikon Tempat Sampah:* Menghapus data publikasi.

---

## 3. Menu Rekognisi, Buku & HKI (`Dashboard > Rekognisi`)

Halaman ini digunakan untuk mencatat dan mengelola portofolio pengakuan akademik (*rekognisi*), luaran buku, serta Hak Kekayaan Intelektual (HKI) milik dosen.

### A. Header & Tombol Aksi

* **Judul Halaman:** *Rekognisi, Buku & HKI* dilengkapi ringkasan jumlah total data per kategori (contoh: *2 data • 0 rekognisi • 2 buku • 0 HKI*).
* **Tombol Aksi di Kanan Atas:**
  * **Refresh (Ikon Putar):** Memuat ulang data tabel.
  * **Export Excel:** Mengekspor data ke format Excel.
  * **+ Tambah Data (Dropdown):** Tombol untuk menambahkan data baru sesuai kategori yang dipilih.

### B. Navigasi Tab Kategori

Area konten terbagi menjadi tiga tab dengan badge penghitung (*counter*) masing-masing:

1. **Rekognisi** (contoh: *0*)
2. **Buku** (contoh: *2*)
3. **HKI** (contoh: *0*)

### C. Tabel Data

Menampilkan kolom dengan fitur filter dan pencarian:

* **No**
* **Tipe**
* **Kategori**
* **Milik**
* **Judul**
* **Prodi**
* **Tahun**
* **Aksi**
* **Empty State:** Jika belum ada data pada tab yang aktif, sistem menampilkan ikon kotak kosong dengan teks *"Tidak ada data"*.

---

## 4. Menu Tiket Keluhan (`Dashboard > Tiket`)

Halaman layanan bantuan (*helpdesk*) bagi dosen untuk menyampaikan kendala teknis, pertanyaan administratif, atau laporan masalah kepada unit terkait (seperti Prodi, DPPM, dll.).

### A. Header & Tombol Aksi

* **Judul Halaman:** *Tiket Keluhan* dengan sub-judul *"Sampaikan keluhan Anda, kami akan segera merespons"*.
* **Tombol Utama (+ Buat Tiket):** Membuka formulir pengajuan tiket keluhan baru.

### B. Kartu Ringkasan Status (3 Metrik)

Menampilkan status tiket secara visual dengan aksen warna berbeda:

1. **Menunggu (Biru):** Jumlah tiket yang baru dibuat dan menunggu respons.
2. **Diproses (Oranye):** Jumlah tiket yang sedang ditangani oleh unit tujuan.
3. **Selesai (Hijau):** Jumlah tiket yang permasalahannya telah terselesaikan.

### C. Bar Pencarian & Filter

* **Kotak Pencarian:** Input teks *"Cari judul / nama..."* dengan tombol ikon kaca pembesar.
* **Filter Status (Dropdown):** Menyaring berdasarkan status tiket (*Semua Status*, Menunggu, Diproses, Selesai).
* **Filter Kategori (Dropdown):** Menyaring berdasarkan kategori keluhan (*Semua Kategori*, dll.).
* **Tombol Refresh:** Memuat ulang daftar tiket.

### D. Tabel Daftar Tiket

* **Keluhan:** Judul/subjek keluhan (disertai ikon klip kertas jika terdapat lampiran file).
* **Kategori:** Badge kategori keluhan (contoh: *Pengabdian*).
* **Tujuan:** Badge unit tujuan penyelesaian tiket (contoh: *Prodi*).
* **Status:** Badge status terkini tiket (contoh: *Selesai*).
* **Tanggal:** Tanggal pembuatan tiket (contoh: *27 Apr 2026*).
* **Aksi:**
  * *Ikon Mata:* Melihat detail isi keluhan dan riwayat penanganan.
  * *Ikon Balon Chat (Biru Tua):* Membuka ruang percakapan/tindak lanjut tiket.
* **Paginasi:** Informasi jumlah data di kanan bawah (contoh: *1-2 dari 2 tiket*).