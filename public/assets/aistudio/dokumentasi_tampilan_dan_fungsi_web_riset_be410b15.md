# Dokumentasi Tampilan dan Fungsi Portal RISET Universitas Pelita Bangsa

Dokumen ini menjelaskan struktur antarmuka (UI) dan fungsi utama dari halaman **Dashboard** pada sistem informasi **RISET Universitas Pelita Bangsa** yang digunakan oleh Dosen untuk mengelola kegiatan Tridharma Perguruan Tinggi (Penelitian, Pengabdian kepada Masyarakat, Publikasi, Buku, dan Rekognisi).

---

## 1. Navigasi Utama (Sidebar Kiri)
Sidebar berwarna biru tua di sisi kiri halaman berfungsi sebagai pusat navigasi utama aplikasi. Menu yang tersedia meliputi:
* **Logo & Identitas:** Menampilkan logo **RISET Universitas Pelita Bangsa**.
* **Dashboard:** Halaman utama yang menampilkan ringkasan informasi, status usulan, dan profil pengguna (ditandai dengan sorotan tombol berwarna kuning saat aktif).
* **Pengajuan (Menu Dropdown):** Berisi sub-menu untuk mengajukan kegiatan baru:
  * *Penelitian*
  * *Pengabdian*
  * *Buku*
* **Review Proposal:** Fitur untuk meninjau proposal (jika dosen bertindak sebagai *reviewer*).
* **Publikasi Terdahulu:** Menu untuk melihat atau mengelola riwayat publikasi ilmiah yang telah ada sebelumnya.
* **Rekognisi:** Menu untuk mencatat penghargaan atau pengakuan akademik dosen.
* **Tiket Keluhan:** Fitur bantuan (*helpdesk*) bagi pengguna untuk melaporkan kendala teknis atau administratif.

---

## 2. Bar Informasi & Header Atas
Bagian paling atas dari area konten utama terdiri dari dua baris:
* **Top Notification Bar (Kuning):** Menampilkan status periode/jadwal sistem secara *real-time*, seperti status penutupan untuk *Penelitian*, *Pengabdian*, *Proposal*, dan *Lap. Akhir*.
* **Header Navigasi:** Menampilkan judul halaman aktif (**Dashboard**), tombol *toggle* untuk menciutkan/membuka sidebar (ikon daftar), serta profil singkat pengguna (Nama, Peran sebagai **Dosen**, dan Foto Profil/Avatar).

---

## 3. Banner Sambutan & Aksi Cepat
Banner berwarna biru dengan ilustrasi latar belakang sains/teknologi ini berisi:
* **Sapaan Personal:** Menampilkan nama lengkap dan gelar pengguna (contoh: *"Halo, Hemdani Rahendra Herlianto, S.Kom., M.T.I.!"*).
* **Tombol Pintasan (Quick Actions):** Empat tombol berwarna kuning untuk akses cepat ke halaman pengelolaan:
  * **Penelitian**
  * **Pengabdian**
  * **Publikasi**
  * **Rekognisi**

---

## 4. Peringatan Keamanan (MFA)
Kotak peringatan berwarna kuning lembut yang merekomendasikan pengguna untuk mengaktifkan **Multi-Factor Authentication (MFA)** guna melindungi akun dari *phishing*, pencurian kata sandi, dan akses tidak sah. Pengguna diarahkan ke menu **keamanan** pada avatar profil untuk mengaktifkannya.

---

## 5. Progress Buku
Menampilkan informasi singkat mengenai status pengajuan buku pada semester aktif (contoh: *Semester aktif Ganjil • TA 2026/2027*). Dilengkapi tautan **Lihat Detail** di sebelah kanan untuk melihat rincian lebih lanjut.

---

## 6. Status Usulan Terakhir
Bagian ini dibagi menjadi dua kolom berdampingan (**Penelitian** dan **Pengabdian**) untuk memantau progres usulan terbaru secara visual:
* **Judul Usulan:** Menampilkan judul lengkap kegiatan penelitian atau pengabdian yang sedang berjalan.
* **Alur Proposal (Timeline):** Visualisasi 5 tahap persetujuan dokumen:
  1. *Pengajuan* (Tanggal pengajuan)
  2. *Status Prodi* (Persetujuan Program Studi)
  3. *Proposal* (Status unggah dokumen)
  4. *Status DPPM* (Persetujuan Direktorat Penelitian dan Pengabdian kepada Masyarakat)
  5. *Laporan Akhir* (Status unggah laporan akhir)
* **Pencairan (Funding Tracker):** Visualisasi progres pencairan dana yang terbagi dalam tiga kategori (*Publikasi*, *Proposal 1*, dan *Proposal 2*). Setiap kategori melewati 3 tahap:
  1. **DPPM** (Verifikasi DPPM)
  2. **DAU** (Verifikasi Direktorat Administrasi Umum/Keuangan)
  3. **Cair** (Status dana telah dicairkan)

---

## 7. Ringkasan Statistik
Menampilkan rekapitulasi total kegiatan yang pernah diajukan oleh dosen, dibagi menjadi dua kartu (**Penelitian** dan **Pengabdian**):
* **Total Keseluruhan:** Contoh: *5 total • 2 penelitian • 3 pengabdian*.
* **Metrik Status (Grid 2x3):**
  * *Submitted* (Baru diajukan)
  * *Approved Prodi* (Disetujui Prodi)
  * *Approved DPPM* (Disetujui DPPM)
  * *Proposal* (Jumlah dokumen proposal)
  * *Kontrak* (Jumlah kontrak aktif/selesai)
  * *Lap. Akhir* (Jumlah laporan akhir)
* **Informasi Tambahan:** Menampilkan jumlah publikasi yang sudah terisi dan jumlah pencairan dana yang telah selesai.

---

## 8. Kartu Profil Dosen
Bagian paling bawah dashboard menampilkan kartu identitas akademik lengkap pengguna:
* **Header Kuning:** Menampilkan foto profil, nama lengkap beserta gelar, program studi (*Program Studi Teknik Informatika*), dan badge peran (*Dosen*).
* **Daftar Informasi Detail:**
  * **NIDN** (Nomor Induk Dosen Nasional)
  * **Email** (Email institusi)
  * **Phone Number** (Nomor telepon)
  * **Jabatan Fungsional** (contoh: *Asisten Ahli*)
  * **SK Jabatan Fungsional** (Tanggal SK)
  * **Prodi** (Program Studi)
  * **Scholar ID** (ID Google Scholar)