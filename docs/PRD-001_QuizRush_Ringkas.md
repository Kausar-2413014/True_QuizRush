# PRD-001 — QuizRush: Aplikasi Web Kuis Interaktif & Ruang Kelas Digital

## 1. Informasi Dokumen

| Item | Isi |
|---|---|
| ID | PRD-001 |
| Versi | 1.0 |
| Status | Selesai dikerjakan dan diuji di lokal |
| Tanggal | 2026-12-11 |
| Penanggung jawab | Muhammad Kausar & Samuel Georgiou (Mahasiswa Sistem Informasi, Universitas Mulia Balikpapan) |
| Modul | Auth & Profil, Kuis, Ruang Kelas, My Progress, Achievement, Shop, Tantangan Harian, Admin Panel, Kredit |
| Repositori | `True_QuizRush` (Frontend Next.js 16) dan `my-Quiz-R` (Backend NestJS 11 + Prisma 6 + PostgreSQL 16) |
| Dokumen lengkap | `docs/PRD-002_QuizRush_Comprehensive.md` |

## 2. Ringkasan

QuizRush adalah aplikasi web belajar dan kuis untuk **Guru (`Teacher`)**, **Siswa (`Student`)**, dan **Admin Developer (`Admin`)**. Guru bisa membuat kelas pakai kode 6 karakter, membagikan materi dan tugas (dengan lampiran sampai 10 file), serta mengadakan ulangan layar penuh. Siswa bisa gabung ke kelas, mengerjakan kuis latihan (lengkap dengan Power-Up, Mini-Game, Spinning Wheel 5 detik, dan efek suara langsung), mengerjakan Tantangan Harian 10 soal acak tiap hari, dan melihat nilainya di My Progress. Foto profil pengguna (12 avatar bawaan atau unggah dari galeri) tersinkron di semua halaman. Khusus untuk 2 akun pengembang (`Admin Kausar` dan `Admin Sam`), tersedia `/Admin` untuk memeriksa akun (tanpa menampilkan password), memantau soal/ulangan, memblokir akun, dan mereset isi website.

## 3. Latar Belakang dan Masalah

- Latihan soal lewat formulir biasa cepat bikin siswa bosan karena tidak ada umpan balik langsung, tidak ada suara, dan tidak ada target harian.
- Pengelolaan materi, tugas, dan ulangan guru sering terpisah di beberapa aplikasi sehingga merepotkan saat merekap nilai.
- Sebelumnya Tantangan Harian cuma punya 5 soal yang sama tiap hari, jadi siswa cepat hafal dan tidak tertantang.
- Pengembang belum punya halaman khusus untuk memeriksa akun pengguna, mengecek isi soal/ulangan, mem-ban akun bermasalah, atau mereset data sebelum demo/rilis.

Semua kebutuhan tersebut sekarang disatukan dalam satu basis data PostgreSQL dengan 11 tabel relasional yang saling terhubung.

## 4. Tujuan

| ID | Tujuan | Ukuran berhasil |
|---|---|---|
| G-1 | Belajar lewat kuis terasa lebih seru | Ada efek suara benar/salah langsung tanpa jeda, Power-Up, Mini-Game, dan Spinning Wheel tepat 5 detik |
| G-2 | Satu tempat untuk kelas guru dan siswa | Guru bisa buat kelas (kode 6 karakter), kirim Materi/Tugas/Ulangan, dan menilai langsung |
| G-3 | Soal harian selalu baru tiap hari | Muncul 10 soal acak unik per hari (+100 Koin) ditambah bonus klaim harian (+500 Koin) |
| G-4 | Profil akun sama di semua halaman | Ganti nama atau foto profil di `/Account` langsung ikut berubah di semua menu |
| G-5 | Kendali Admin aman dan jaga privasi | Hanya `Admin Kausar` & `Admin Sam` yang bisa buka `/Admin`, dan password pengguna tidak pernah terlihat |

## 5. Scope

**Dikerjakan**
- Login, daftar akun, lupa password, proteksi JWT, cek status ban di setiap request, dan proteksi sesi per restart server (`proxy.ts`).
- Beranda (`/Dashboard`): greeting `Welcome back`, input kode game 6 digit, Hero Carousel iklan 3 detik (bisa di-swipe), Statistik & Profil ringkas di kanan atas, Pintasan Kelas + pop-up Gabung Kelas di kanan bawah, Pencarian Global, dan Tantangan Harian.
- Pembuatan Kuis (`/Createquiz`) & Arena Bermain (`/Play/[code]`): soal PG & Esai, impor/ekspor CSV & `.qrquiz`, mode Latihan (Mini-Game, Power-Up, Spinning Wheel 5 dtk, suara Web Audio API) & mode Ulangan CBT layar penuh.
- Ruang Kelas (`/Class`, `/Class/[id]`, detail konten, dan halaman penilaian submisi guru).
- My Progress (`/Progress`), Achievement (`/Achievement`, tombol Redeem sudah dihapus), QuizRush Shop (`/Shop`), dan Pengaturan Akun & Foto Profil (`/Account`).
- Panel Admin Developer (`/Admin`) untuk `Admin Kausar` & `Admin Sam`, dan Halaman Kredit (`/Credit`) di navbar untuk semua akun non-Admin.

**Ditunda**
- Mode main bareng serentak satu kelas (Multiplayer WebSocket).
- Kirim email otomatis (SMTP) untuk reset password dan pengingat tenggat tugas.
- Ekspor nilai satu kelas ke PDF/Excel.

**Tidak dikerjakan**
- Pembayaran uang sungguhan di Shop (semua item dibeli pakai Koin hasil belajar).
- Menampilkan password pengguna di halaman Admin.
- Pendaftaran akun `Admin` dari halaman Sign Up biasa.

## 6. Pengguna dan Hak Akses

Aplikasi membagi hak akses menjadi tiga peran: `Student`, `Teacher`, dan `Admin`.

| Akses | Student | Teacher | Admin Developer |
|---|---|---|---|
| Beranda, Main Quiz Latihan, Tantangan Harian, Progress, Achievement, Shop, Akun | ✓ | ✓ | ✓ |
| Buat Quiz Latihan | ✓ | ✓ | ✓ |
| Buat Quiz Ulangan | ✗ | ✓ | ✓ |
| Buat Kelas, Posting Materi/Tugas/Ulangan, Nilai Submisi | ✗ | ✓ | ✓ (kelola di `/Admin`) |
| Tombol Khusus di Navbar | `Kredit` (`/Credit`) | `Kredit` (`/Credit`) | `Admin Panel` (`/Admin`) |
| Inspeksi Akun (Password Tertutup), Ban, Hapus Soal/Kelas, Reset Web | ✗ (403) | ✗ (403) | ✓ (`AdminGuard`) |

## 7. User Story

- **US-1** Sebagai siswa, saya ingin main kuis latihan yang langsung bunyi saat menjawab benar atau salah, ada Power-Up, dan Spinning Wheel 5 detik saat streak supaya belajar tidak membosankan.
- **US-2** Sebagai siswa, saya ingin Tantangan Harian berisi 10 soal acak yang beda tiap hari supaya bisa latihan rutin dan mengumpulkan koin.
- **US-3** Sebagai guru, saya ingin membuat kelas berkode 6 karakter untuk membagikan materi, tugas, dan ulangan lalu menilai hasil siswa di satu tempat.
- **US-4** Sebagai pengguna, saya ingin ganti foto profil pakai avatar lucu atau foto sendiri dari galeri, dan fotonya otomatis muncul di semua halaman.
- **US-5** Sebagai pengguna biasa, saya ingin membuka halaman Kredit dari navbar untuk melihat profil pembuat web QuizRush.
- **US-6** Sebagai Admin Developer (`Admin Kausar` & `Admin Sam`), saya ingin memantau semua akun (tanpa lihat password), memeriksa semua soal & ulangan, mem-ban akun bermasalah, dan mereset isi web lewat `/Admin`.

## 8. Kebutuhan Fungsional

| ID | Kebutuhan | Story |
|---|---|---|
| FR-1 | Login pakai username/email + password bcrypt, Sign Up (`Student`/`Teacher`), dan reset password token 30 menit | US-1, US-3 |
| FR-2 | Registrasi publik untuk role `Admin` ditolak; 2 akun Developer (`Admin Kausar` & `Admin Sam`) otomatis aktif | US-6 |
| FR-3 | Akun yang di-ban langsung ditolak saat login maupun saat memakai token JWT yang masih tersimpan | US-6 |
| FR-4 | Pengaturan foto profil menyediakan 12 avatar maskot SVG bawaan, ikon api default, dan upload foto galeri (maks. 5 MB) yang langsung sinkron di seluruh halaman | US-4 |
| FR-5 | Guru & Admin bisa membuat Quiz `Latihan` dan `Ulangan` (PG & Esai + impor file); Siswa hanya bisa membuat `Latihan` | US-1, US-3 |
| FR-6 | Kolom pencarian di navbar & Beranda menampilkan semua kuis tercatat dengan filter Semua, Quiz Guru, dan Rekomendasi | US-1 |
| FR-7 | Efek suara Web Audio API memutar `correct.mp3` saat benar dan `wrong.mp3` langsung tanpa jeda hening awal saat salah/penalti/waktu habis, plus tombol Mute/Suara | US-1 |
| FR-8 | `SpinningWheelModal` memutar `spinning-wheel.mp3` dan memilih 1 Power-Up tepat dalam 5 detik selaras bunyi akhirnya | US-1 |
| FR-9 | Mode Ulangan memakai tampilan layar penuh (anti-curang) dan mengikuti pengaturan guru soal tampil/tidaknya nilai | US-3 |
| FR-10 | Tantangan Harian mengacak 10 soal unik tiap hari (reset 00:00 WIB) dari 150 soal kurasi + generator soal, hadiah +100 Koin | US-2 |
| FR-11 | Ruang Kelas mendukung kode 6 karakter, pop-up Gabung Kelas di Beranda, posting Materi/Tugas/Ulangan/Pengumuman (maks. 10 lampiran), submisi, nilai, dan komentar | US-3 |
| FR-12 | My Progress terkunci pada jenjang akun dan menampilkan XP, Akurasi, Streak, Grafik Skor, dan Kalender Aktivitas | US-1 |
| FR-13 | Achievement menampilkan profil tersinkron, level, XP, peringkat, misi, dan lencana tanpa tombol Redeem | US-1, US-4 |
| FR-14 | QuizRush Shop menyediakan 24 Power-Up, klaim +500 Koin harian, riwayat belanja, dan stok yang langsung dipakai di kuis | US-1 |
| FR-15 | Navbar menampilkan `Admin Panel` (`/Admin`) untuk Admin dan tombol `Kredit` (`/Credit`) untuk semua akun non-Admin | US-5, US-6 |
| FR-16 | Admin Panel menyediakan inspeksi akun (password disembunyikan), Ban/Unban, kelola seluruh Quiz/Soal/Ulangan & Kelas, dan Reset Website dengan frasa `RESET QUIZRUSH` | US-6 |

## 9. Aturan Bisnis

| ID | Aturan |
|---|---|
| BR-1 | Username dan email tidak boleh kembar; password disimpan dalam hash bcrypt dan tidak pernah ditampilkan kembali |
| BR-2 | Akun `Admin` tidak bisa di-ban atau dihapus; Reset Website tetap menyisakan `Admin Kausar` dan `Admin Sam` |
| BR-3 | Siswa hanya boleh membuat Quiz `Latihan`; Quiz `Ulangan` hanya untuk `Teacher` dan `Admin` |
| BR-4 | Klaim +500 Koin harian dan Tantangan Harian (+100 Koin) masing-masing hanya 1 kali per hari (`YYYY-MM-DD`) |
| BR-5 | Spinning Wheel muncul di mode Latihan tiap 3 jawaban benar beruntun, kelipatan 5 soal, atau lewat item *Lucky Spin* |
| BR-6 | Durasi pilih Spinning Wheel tepat 5 detik selaras dengan kecepatan audio `spinning-wheel.mp3` |
| BR-7 | Bagian hening awal pada `wrong.mp3` (~1,8 detik) dilewati otomatis agar buzzer langsung bunyi begitu salah pilih |
| BR-8 | Mengganti foto profil galeri otomatis menghapus file foto galeri lama milik pengguna tersebut |
| BR-9 | Nilai Ulangan kelas yang belum dipublikasikan guru tidak tampil di sisi siswa |
| BR-10 | Belanja item pakai koin hanya dilakukan di Shop; tombol Redeem di Achievement dihapus |

## 10. Alur

Berikut gambar alur utama pemakaian QuizRush lintas peran beserta diagram BPMN interaksi antara Siswa dan Sistem:

[[IMAGE:02_alur_utama.png|Gambar 10.1 — Alur Utama QuizRush (Student, Teacher, dan Admin Developer)]]

[[IMAGE:01_bpmn_student.png|Gambar 10.2 — Diagram BPMN Alur Proses Student & Pembaruan Otomatis Sistem]]

**Contoh hitungan koin dan XP siswa dalam sehari**

| Kegiatan | Efek yang terjadi | Perubahan XP | Perubahan Koin |
|---|---|---:|---:|
| Klaim Bonus Harian di Beranda / Shop | Status berubah jadi "Bonus Harian Diklaim" | +0 XP | +500 Koin |
| Selesaikan Tantangan Harian (10 soal) | Keluar pembahasan + suara hasil | +Streak | +100 Koin |
| Main Quiz Latihan (10 soal, 8 benar, 3x streak) | Suara benar/salah + Spinning Wheel 5 dtk | +170 XP | +Koin Sesi |
| Beli Power-Up *50:50 Neon* di Shop | Stok bertambah di Tas Arena kuis | +0 XP | -Harga Item |

## 11. Data dan API

Struktur basis data QuizRush terdiri dari 11 tabel utama di PostgreSQL (dikelola Prisma) seperti terlihat pada diagram ERD berikut:

[[IMAGE:04_erd_quizrush.png|Gambar 11.1 — Entity Relationship Diagram (ERD) 11 Tabel Aktual QuizRush]]

Ringkasan jalur API utama di backend `http://localhost:3001`:

| Method | Path | Kegunaan |
|---|---|---|
| POST / GET / PATCH | `/auth/login`, `/auth/signup`, `/auth/me`, `/auth/avatar`, `/auth/avatar/upload`, `/auth/developers` | Login, daftar, profil, ganti avatar/foto galeri, & data developer |
| GET / POST / PATCH / DELETE | `/quizzes`, `/quizzes/:code`, `/quizzes/:id` | Katalog kuis, buka via kode 6 digit, buat/edit/hapus |
| GET / POST / PATCH | `/classes`, `/classes/join`, `/classes/:id`, `.../contents`, `.../submit`, `.../grade` | Kelas digital (termasuk avatar guru & siswa), konten, & nilai |
| GET / POST | `/progress/:username`, `/progress` | Rekam & baca perkembangan belajar |
| GET / POST | `/achievements/:username`, `/achievements/claim-challenge` | Misi, lencana, peringkat, & klaim hadiah |
| GET / POST | `/shop`, `/shop/purchase`, `/shop/use`, `/shop/daily-claim` | Beli/pakai 24 Power-Up & klaim +500 koin harian |
| GET / POST | `/daily-challenge/today`, `/daily-challenge/submit` | 10 soal Tantangan Harian acak tiap hari |
| GET / PATCH / POST / DELETE | `/admin/overview`, `/admin/users*`, `/admin/quizzes*`, `/admin/classes*`, `/admin/reset-website` | Kendali khusus Admin Developer (`AdminGuard`) |

## 12. Tampilan

Peta navigasi seluruh halaman dan gambaran tata letak halaman utama Beranda (`/Dashboard`) ditunjukkan pada dua gambar berikut:

[[IMAGE:05_sitemap_quizrush.png|Gambar 12.1 — Site Map (Peta Halaman) QuizRush]]

[[IMAGE:06_wireframe_dashboard.png|Gambar 12.2 — Wireframe Tata Letak Halaman Beranda (/Dashboard) Dark Cosmic Neon]]

- **Beranda (`/Dashboard`)**: Kolom kiri untuk Hero Carousel iklan 3 detik (swipe), Kuis Pilihan, dan Tantangan Harian. Kolom kanan menaruh **Statistik & Profil** ringkas simetris di atas, dan **Kelas Saya + tombol pop-up Gabung Kelas** di bawah.
- **Pengaturan Akun (`/Account`)**: Klik foto profil atau tombol *Ubah Foto Profil* untuk memilih 12 avatar lucu atau ambil foto dari galeri.
- **Admin Panel (`/Admin`) & Halaman Kredit (`/Credit`)**: Navbar otomatis menampilkan `Admin Panel` untuk Admin Developer dan `Kredit` untuk akun biasa (Student & Teacher).

## 13. Kasus Tidak Normal

| Kasus | Perilaku aplikasi |
|---|---|
| Username atau password salah | HTTP 401 — muncul pop-up `Login Gagal` |
| Akun sedang di-ban | HTTP 403 — muncul keterangan akun di-ban beserta alasannya |
| Akun biasa buka `/Admin` atau `/admin/*` | Dialihkan ke `/Dashboard` / ditolak HTTP 403 |
| Upload foto bukan gambar atau > 5 MB | Ditolak di form dengan pesan error jelas |
| Reset Website tidak mengetik `RESET QUIZRUSH` | Tombol tidak aktif & backend menolak HTTP 400 |
| Browser menahan autoplay audio | Ditangkap aman tanpa crash; audio aktif begitu klik "Mulai Quiz" |

## 14. Kebutuhan Non-Fungsional

| ID | Kategori | Kebutuhan | Target |
|---|---|---|---|
| NFR-1 | Suara | Jeda suara saat salah/benar | Langsung berbunyi (< 20 ms via Web Audio API) |
| NFR-2 | Sinkronisasi | Waktu putar Spinning Wheel | Pas 5,0 detik selaras bunyi akhirnya |
| NFR-3 | Keamanan | Proteksi password & akses Admin | 100% bcrypt, 0% muncul di API Admin, dijaga `AdminGuard` |
| NFR-4 | Kualitas Kode | Lint, tipe, dan build | 0 error `eslint`, 0 error `tsc --noEmit`, 20/20 route `next build` lolos |
| NFR-5 | Integritas Data | Transaksi belanja, reset, & submisi | Pakai `prisma.$transaction` & unique constraint di PostgreSQL |

### 14.1 Pencegahan Race Condition dan Transaksi Ganda

- **Beli Power-Up di Shop**: Cek saldo, potong koin, dan tambah stok dijalankan dalam satu `prisma.$transaction` agar saldo tidak pernah minus karena klik ganda.
- **Tantangan Harian & Submisi Kelas**: Database memasang kunci unik (`[username, dateKey]` dan `[contentId, studentUsername]`) sehingga kiriman ganda tidak membuat data dobel.
- **Reset Website**: Seluruh penghapusan data non-Admin berjalan dalam satu transaksi lalu otomatis memanggil `ensureDeveloperAdmins()` agar 2 akun Admin tetap ada.

## 15. Keamanan dan Privasi

- Semua password disimpan dalam hash bcrypt dan tidak pernah diambil pada query `select` untuk tampilan profil maupun Admin Panel.
- `JwtStrategy` selalu memeriksa database di setiap request sehingga akun yang baru di-ban langsung berhenti aksesnya.
- Upload file lampiran memblokir file eksekusi berbahaya; upload foto profil hanya mengizinkan file gambar ≤ 5 MB.
- `proxy.ts` membatasi halaman dalam aplikasi hanya untuk sesi login aktif, sambil tetap membuka jalur aset statis (`icons/`, `avatars/`, `sounds/`).

## 16. Pemantauan dan Logging

- Console backend NestJS menampilkan seluruh route yang terpasang dan error apabila ada kegagalan query.
- Console frontend Next.js menampilkan status kompilasi tiap halaman dan peringatan render bila ada.

## 17. Strategi Pengujian dan Test Case

| ID | Skenario | Hasil yang diharapkan | AC |
|---|---|---|---|
| TC-1 | Login `Admin Kausar` & `Admin Sam` (`quizrush`) | Masuk Beranda dengan Logo Developer & menu `Admin Panel` | AC-1 |
| TC-2 | Inspeksi akun di `/Admin` | Data akun/kuis/nilai tampil; `hasPasswordLeak: false` | AC-2 |
| TC-3 | Ban akun biasa lalu coba login | Ditolak HTTP 403 beserta alasan ban | AC-3 |
| TC-4 | Ganti avatar default & unggah foto galeri di `/Account` | Foto baru langsung muncul di semua halaman | AC-4 |
| TC-5 | Buka halaman `/Achievement` | Tombol Redeem sudah tidak ada; foto profil tersinkron | AC-5 |
| TC-6 | Login sebagai Student/Teacher lalu klik `Kredit` | Halaman `/Credit` terbuka dengan profil Muhammad Kausar & Samuel Georgiou | AC-6 |
| TC-7 | Jawab salah, benar, dan picu Spinning Wheel di kuis | Buzzer salah langsung bunyi tanpa jeda; Spinning Wheel pas 5 detik | AC-7 |
| TC-8 | Jalankan `eslint`, `tsc --noEmit`, `next build`, `nest build`, `prisma validate` | Semua lolos tanpa error | AC-8 |

## 18. Acceptance Criteria

| ID | Kriteria | Kebutuhan |
|---|---|---|
| AC-1 | Akun `Admin Kausar` & `Admin Sam` aktif dengan Logo Developer dan akses `/Admin` | FR-2, FR-15 |
| AC-2 | API `/admin/users` & `/admin/users/:username` tidak pernah mengirim field `password` | FR-16, BR-1 |
| AC-3 | Akun di-ban ditolak login dan token lamanya langsung ditolak | FR-3 |
| AC-4 | Foto profil (12 avatar + galeri ≤ 5 MB) tersinkron di semua halaman | FR-4, BR-8 |
| AC-5 | Tombol Redeem di Achievement sudah dihapus bersih | FR-13, BR-10 |
| AC-6 | Navbar akun biasa menampilkan `Kredit` menuju `/Credit` dengan deskripsi developer yang benar | FR-15 |
| AC-7 | Suara benar, salah tanpa jeda, dan Spinning Wheel 5 detik bekerja di semua kuis | FR-7, FR-8 |
| AC-8 | Seluruh validasi lint, TypeScript, Prisma, dan build produksi lulus 0 error | NFR-4 |

## 19. Definition of Done

- [x] Semua kebutuhan fungsional, aturan bisnis, dan kriteria penerimaan terpenuhi.
- [x] 6 migrasi Prisma sudah diterapkan dan cocok dengan database lokal.
- [x] `eslint`, `tsc --noEmit`, `next build` (20/20 route), dan `nest build` lulus 0 error.
- [x] Kedua server live (`:3000` dan `:3001`) sudah dites langsung dan merespons `200 OK`.

## 20. Dependensi dan Asumsi

- PostgreSQL 16 berjalan aktif dengan database `quizrush_db`.
- Frontend jalan di `http://localhost:3000` dan Backend di `http://localhost:3001`.
- Pengguna membuka aplikasi lewat browser modern yang mendukung Web Audio API dan Fullscreen API.

## 21. Risiko dan Rilis

| Risiko | Penanganan |
|---|---|
| Backend belum di-restart setelah migrasi Prisma (HTTP 500) | Hentikan server backend lama sebelum `prisma generate`, lalu jalankan ulang |
| Cache `.next` korup saat build bareng `next dev` | Hentikan `next dev` & hapus `.next` sebelum `next build` |
| File suara terblokir middleware login | Jalur `sounds/` & ekstensi `.mp3` sudah dikecualikan di `proxy.ts` |

## 22. Keputusan dan Pertanyaan Terbuka

| ID | Hal yang diputuskan | Keputusan |
|---|---|---|
| K-1 | Password di halaman Admin | Tetap disembunyikan (`••••••••`), tidak pernah dikirim dari database |
| K-2 | Susunan kolom kanan Beranda | Statistik & Profil ringkas di atas (kiri-kanan cincin terisi), Pintasan Kelas di bawah |
| K-3 | Tombol navbar untuk non-Admin | Posisi `Admin Panel` diganti tombol `Kredit` menuju `/Credit` |
| K-4 | Tombol Redeem di Achievement | Dihapus; penukaran koin hanya lewat QuizRush Shop |
| K-5 | Waktu Spinning Wheel & suara salah | Spinning Wheel tepat 5 detik; suara salah pakai Web Audio API agar langsung bunyi tanpa jeda |

Tidak ada pertanyaan terbuka.

## 23. Status Pengerjaan (per 2026-12-11)

| Bagian | Status |
|---|---|
| Fitur inti (Login, Quiz Latihan/Ulangan, Kelas, Shop, Progress, Achievement) | Selesai & sudah diuji |
| Pencarian global, Tantangan Harian 150+ soal, redesain Beranda & My Progress | Selesai & sudah diuji |
| 2 Akun Admin Developer (`Admin Kausar` & `Admin Sam`) + Panel `/Admin` | Selesai & sudah diuji |
| Ganti Foto Profil (12 avatar + galeri) tersinkron di semua halaman | Selesai & sudah diuji |
| Halaman Kredit (`/Credit`), hapus Redeem di Achievement, & deskripsi tim pengembang | Selesai & sudah diuji |
| Efek suara tanpa jeda (`wrong.mp3`, `correct.mp3`) & Spinning Wheel 5 detik | Selesai & sudah diuji |
| Bersih-bersih error keseluruhan (`eslint`, `tsc`, `next build`, `nest build`, `prisma`) | Selesai & 0 error |
