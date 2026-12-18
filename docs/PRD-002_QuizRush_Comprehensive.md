# PRD — QuizRush: Platform Belajar, Kuis Interaktif & Ruang Kelas Digital

> Dokumen ini disusun mengikuti struktur template PRD lengkap (53 bagian) dan seluruh isinya disesuaikan langsung dengan kode aplikasi **QuizRush** (`True_QuizRush` di Next.js 16 dan `my-Quiz-R` di NestJS 11 + Prisma 6 + PostgreSQL 16).

## 1. Informasi Dokumen

| Field | Isi |
|---|---|
| Document ID | PRD-002 |
| Judul | QuizRush — Aplikasi Web Kuis Interaktif, Ruang Kelas Digital, dan Panel Admin Developer |
| Versi | 1.0.0 |
| Status | Sudah dikerjakan dan diuji di lokal |
| Pemilik proyek | Tim QuizRush — Mahasiswa Sistem Informasi, Universitas Mulia Balikpapan |
| Pengembang Backend & Ide | Muhammad Kausar (Ide Pengembangan, Migrasi Database, Backend, Ide Kelas) |
| Pengembang UI/UX & Frontend | Samuel Georgiou (Desain UI/UX, Front-end, Desain Logo, Ide Quiz) |
| Dibuat | 2026-12-04 |
| Terakhir diperbarui | 2026-12-11 |
| Repositori | Frontend `True_QuizRush/` (Next.js 16.4.6, React 19, Tailwind CSS 4) • Backend `my-Quiz-R/` (NestJS 11, Prisma 6.19, PostgreSQL 16) |

### Riwayat revisi

| Versi | Tanggal | Penulis | Perubahan |
|---|---|---|---|
| 0.1.0 | 2026-12-04 | Muhammad Kausar & Samuel Georgiou | Versi awal yang menyatukan frontend Next.js dan backend NestJS (Login, Quiz Latihan/Ulangan, Kelas, Shop, Achievement, My Progress). |
| 0.2.0 | 2026-12-04 | Tim QuizRush | Menambahkan pencarian kuis global di navbar dan Beranda (bisa filter Semua, Quiz Guru, dan Rekomendasi). |
| 0.3.0 | 2026-12-11 | Tim QuizRush | Memperbanyak soal Tantangan Harian (150 soal kurasi + generator otomatis, jadi tiap hari muncul 10 soal acak yang beda), merapikan ulang tampilan My Progress dan Beranda. |
| 0.4.0 | 2026-12-11 | Tim QuizRush | Membuat 2 akun khusus Admin Developer (`Admin Kausar` dan `Admin Sam`), Logo Developer di samping nama, halaman `/Admin` untuk pantau data/ban/reset web, dan halaman `/Credit` untuk pengguna biasa. |
| 1.0.0 | 2026-12-11 | Tim QuizRush | Menambahkan ganti foto profil (12 avatar karakter lucu + ambil foto dari galeri) yang langsung sinkron di semua halaman, menghapus tombol Redeem di Achievement, dan menyinkronkan suara kuis (suara salah langsung bunyi tanpa jeda, Spinning Wheel pas 5 detik). |

## 2. Ringkasan Eksekutif

QuizRush adalah aplikasi web belajar dan kuis yang bisa dipakai oleh **Guru (`Teacher`)**, **Siswa (`Student`)**, dan **Admin Developer (`Admin`)**. Di aplikasi ini, guru bisa membuat kelas pakai kode 6 karakter, membagikan materi, tugas (dengan lampiran sampai 10 file), sekaligus mengadakan ulangan layar penuh dengan pengawasan anti-curang. Siswa bisa gabung ke kelas lewat kode, mengerjakan kuis mode *Latihan* (ada Mini-Game, Power-Up, Spinning Wheel 5 detik, dan efek suara langsung), mengerjakan *Tantangan Harian* yang soalnya selalu ganti setiap hari, lalu melihat perkembangan nilainya di **My Progress** dan mengumpulkan lencana di **Achievement**.

Semua data profil—termasuk foto profil dari 12 avatar default atau foto galeri—tersimpan di PostgreSQL dan otomatis muncul sama di setiap halaman. Untuk kebutuhan pemantauan dan perbaikan sistem, ada 2 akun khusus pengembang (`Admin Kausar` dan `Admin Sam`) yang bisa membuka `/Admin` untuk mengecek akun pengguna (tanpa pernah melihat password-nya), memeriksa semua soal dan ulangan, memblokir akun nakal, atau mereset isi website ke kondisi bersih.

## 3. Latar Belakang & Konteks

### Fitur yang sudah berjalan di kode saat ini

| Fitur | Lokasi di kode |
|---|---|
| Login, daftar, lupa password, cek ban di setiap request JWT | `my-Quiz-R/src/auth/auth.service.ts`, `jwt.strategy.ts` |
| Proteksi sesi per restart server & jalur bebas untuk ikon, avatar, dan suara | `True_QuizRush/proxy.ts` |
| Ganti foto profil: 12 avatar SVG bawaan & unggah foto dari galeri (maks. 5 MB) | `my-Quiz-R/src/auth/auth.controller.ts`, `AvatarPickerModal.tsx` |
| Buat kuis PG & Esai (mode Latihan & Ulangan, 5 jenjang, impor/ekspor CSV & `.qrquiz`) | `True_QuizRush/app/Createquiz/page.tsx`, `quizzes.service.ts` |
| Arena main kuis: mode Latihan (Mini-Game, Power-Up, Spinning Wheel 5 dtk) & mode Ulangan CBT | `True_QuizRush/app/Play/[code]/page.tsx`, `SpinningWheelModal.tsx` |
| Efek suara Web Audio API (skip jeda hening awal di `wrong.mp3`, sinkron 5 dtk di Spinning Wheel) | `True_QuizRush/app/lib/quiz-sounds.ts`, `public/sounds/*.mp3` |
| Tantangan Harian (150 soal kurasi + soal acak generator, 10 soal/hari, hadiah +100 Koin) | `my-Quiz-R/src/daily-challenge/daily-challenge.service.ts` |
| Ruang Kelas (kode 6 karakter, Materi, Tugas, Ulangan tertaut kuis, Pengumuman, penilaian) | `my-Quiz-R/src/classes/classes.service.ts`, `app/Class/[id]/page.tsx` |
| My Progress (XP, akurasi, streak, grafik skor, kalender belajar sesuai jenjang akun) | `my-Quiz-R/src/progress/progress.service.ts`, `app/Progress/page.tsx` |
| Achievement & Lencana (misi sesuai peran, peringkat, tanpa tombol Redeem) | `my-Quiz-R/src/achievements/achievements.service.ts`, `app/Achievement/page.tsx` |
| QuizRush Shop (24 item Power-Up, klaim +500 koin harian, stok langsung masuk ke kuis) | `my-Quiz-R/src/shop/shop.service.ts`, `app/Shop/page.tsx` |
| Panel Admin Developer (`/Admin`) & 2 akun otomatis (`Admin Kausar` & `Admin Sam`) | `my-Quiz-R/src/admin/admin.service.ts`, `app/Admin/page.tsx` |
| Halaman Kredit (`/Credit`) untuk akun biasa (Student & Teacher) | `True_QuizRush/app/Credit/page.tsx`, `GET /auth/developers` |

### Catatan keputusan pengembangan

| ID | Keputusan | Alasan |
|---|---|---|
| D-001 | Membagi peran menjadi `Student`, `Teacher`, dan `Admin`. | Agar siswa, guru, dan pengembang punya batasan fitur yang jelas dan akun Admin tidak bisa didaftarkan sembarang orang lewat halaman Sign Up. |
| D-002 | Password selalu di-hash bcrypt dan tidak pernah dikirim ke halaman Admin. | Meski Admin bisa melihat daftar dan detail semua akun, password tetap milik pribadi pengguna. |
| D-003 | Memisahkan kuis mode `Latihan` dan mode `Ulangan`. | Mode Latihan bebas pakai Power-Up dan Mini-Game supaya seru, sedangkan mode Ulangan fokus pada kejujuran ujian (layar penuh & anti-curang). |
| D-004 | Tantangan Harian pakai acakan berbasis tanggal WIB (`YYYY-MM-DD`) dan jenjang. | Supaya soalnya selalu beda tiap hari dan tidak mengulang 5 soal yang sama terus-menerus. |
| D-005 | Suara kuis memakai Web Audio API (`AudioBuffer`) dan Spinning Wheel dibuat tepat 5 detik. | File `wrong.mp3` punya bagian hening di awal ~1,8 detik; dengan Web Audio API bagian hening itu dilewati otomatis sehingga begitu salah pilih, buzzer langsung bunyi. |
| D-006 | Foto profil lama di `uploads/avatars/` otomatis dihapus saat ganti foto baru. | Mencegah folder unggahan penuh oleh foto-foto lama yang sudah tidak dipakai. |
| D-007 | Tombol di sebelah menu Kelas menampilkan `Admin Panel` untuk Admin dan `Kredit` untuk akun lain. | Tampilan navbar tetap rapi; akun biasa bisa mengenal pembuat web lewat halaman Kredit tanpa melihat menu khusus Admin. |
| D-008 | Tombol Redeem dihapus dari halaman Achievement. | Supaya penukaran koin hanya ada di satu tempat yaitu QuizRush Shop (`/Shop`), tidak membingungkan pengguna. |

## 4. Masalah yang Ingin Diselesaikan

Selama proses perancangan dan pengujian awal, ada beberapa masalah nyata yang ingin dibereskan lewat QuizRush:

- **Belajar lewat formulir soal biasa cepat membosankan.** Siswa butuh suasana yang lebih hidup—ada poin XP, streak harian, kartu bantuan (Power-Up), dan suara langsung ketika menjawab benar atau salah.
- **Alat mengajar guru sering terpecah-pecah.** Biasanya guru kirim materi di satu aplikasi, kumpul tugas di aplikasi lain, lalu buat ulangan di tempat berbeda lagi. Di QuizRush semuanya digabung di menu Kelas.
- **Tantangan harian sebelumnya cuma punya 5 soal yang sama terus.** Siswa cepat bosan dan hafal jawabannya, makanya diperluas jadi 150 soal kurasi ditambah soal acak otomatis supaya tiap hari dapat 10 soal baru.
- **Belum ada tempat kendali untuk pengembang.** Jika ada siswa yang curang/spam atau ingin membersihkan data sebelum presentasi/rilis, sebelumnya harus buka database manual. Sekarang cukup lewat `/Admin`.
- **Foto profil sebelumnya masih ikon api yang sama untuk semua orang.** Sekarang tiap pengguna bisa pilih avatar lucu atau pakai foto sendiri dari galeri, dan fotonya otomatis ikut berubah di semua halaman.

## 5. Visi & Misi Produk

**Visi.** Membuat web belajar dan kuis yang seru dipakai siswa setiap hari, tapi tetap praktis dan rapi untuk guru menilai tugas serta ulangan kelas.

**Misi.** Menyatukan kuis interaktif, ruang kelas digital, pencatatan progres belajar, dan tata kelola pengembang dalam satu aplikasi web yang ringan, jelas alurnya, dan nyaman dipakai di laptop maupun HP.

## 6. Tujuan & Sasaran

| ID | Tujuan | Hasil yang diharapkan |
|---|---|---|
| G-001 | Kuis terasa hidup dan responsif | Jawaban benar/salah langsung keluar efek suara tanpa jeda, plus Spinning Wheel 5 detik saat streak. |
| G-002 | Pengelolaan kelas satu pintu | Guru cukup bagikan 1 kode kelas untuk materi, tugas (sampai 10 file), dan ulangan. |
| G-003 | Siswa rajin buka aplikasi tiap hari | Ada Tantangan Harian 10 soal baru tiap hari (+100 Koin), klaim harian (+500 Koin), dan hitungan Streak. |
| G-004 | Progres belajar langsung kelihatan | Selesai main kuis, nilai, XP, grafik My Progress, dan lencana Achievement langsung terupdate. |
| G-005 | Profil konsisten di semua halaman | Ganti nama, jenjang, atau foto profil di `/Account` langsung ikut berubah di Beranda, Progress, Achievement, Shop, Kelas, Admin, dan Kredit. |
| G-006 | Kendali pengembang aman dan rapi | Admin Kausar & Admin Sam bisa cek akun (tanpa lihat password), cek soal/ulangan, ban akun, dan reset web dengan konfirmasi aman. |

## 7. Indikator Keberhasilan (KPI)

| ID | Ukuran | Kondisi awal | Target saat ini | Cara mengecek |
|---|---|---|---|---|
| KPI-001 | Build Frontend & Backend tanpa error | Sempat ada error lint & tipe | 0 error (`next build` 20/20 route & `nest build`) | Jalankan build & `tsc --noEmit` |
| KPI-002 | Keamanan password di Admin Panel | Belum ada panel | 0 kebocoran (`password` tidak pernah dikirim) | Cek respons API `/admin/users*` |
| KPI-003 | Variasi soal Tantangan Harian | 5 soal statis | 10 soal acak unik per hari | Uji ganti tanggal / jenjang |
| KPI-004 | Jeda suara jawaban salah | Terjeda ~1,8 detik | Langsung berbunyi (< 20 ms) | Uji langsung di `/Play/[code]` |
| KPI-005 | Waktu Spinning Wheel | Tidak pas dengan audio | Tepat 5 detik bersamaan dengan bunyi akhir | Uji saat streak 3x / Lucky Spin |
| KPI-006 | Sinkronisasi foto profil | Hanya muncul di `/Account` | Tampil sama di 8 halaman utama | Ganti foto lalu buka semua menu |

## 8. Pengguna & Persona

| Pengguna | Role | Kebutuhan sehari-hari | Keluhan yang dibantu |
|---|---|---|---|
| Siswa (SD, SMP, SMA, Kuliah, Umum) | `Student` | Latihan soal tidak membosankan, gabung kelas guru, lihat nilai dan kumpulkan koin | Bosan dengan soal teks biasa; ingin tahu nilai dan pembahasan secepatnya |
| Guru / Pengajar | `Teacher` | Buat kuis PG/Esai dengan cepat, kelola kelas, kirim tugas & ulangan, lihat siapa yang sudah kumpul | Repot rekap nilai manual dan susah mengawasi siswa pindah tab saat ulangan |
| Pengembang (`Admin Kausar` & `Admin Sam`) | `Admin` | Pantau semua pengguna, soal, dan kelas; blokir akun bermasalah; reset data saat perlu | Sebelumnya harus ubah data langsung lewat query database |

## 9. User Story & Kasus Penggunaan

- **US-001**: Sebagai pengguna baru, saya bisa daftar sebagai `Student` atau `Teacher` dan memilih jenjang pendidikan agar rekomendasi kuis sesuai dengan level saya.
- **US-002**: Sebagai siswa, saya bisa gabung kelas pakai kode 6 karakter lewat pop-up cepat di Beranda atau halaman Kelas.
- **US-003**: Sebagai guru, saya bisa membuat kuis *Latihan* maupun *Ulangan* (PG & Esai, bisa juga impor dari file CSV/QRQuiz) lalu menautkannya ke kelas.
- **US-004**: Sebagai siswa, saya bisa bermain Quiz Latihan dengan Power-Up, Mini-Game, suara benar/salah yang langsung berbunyi, dan Spinning Wheel 5 detik saat streak.
- **US-005**: Sebagai siswa, saya bisa mengerjakan Tantangan Harian berisi 10 soal acak berbeda tiap hari untuk dapat +100 Koin dan melihat pembahasannya.
- **US-006**: Sebagai pengguna, saya bisa mengganti foto profil dengan 12 avatar lucu bawaan atau foto dari galeri HP/laptop, dan fotonya otomatis muncul di semua halaman.
- **US-007**: Sebagai pengguna non-Admin, saya bisa klik tombol **Kredit** di navbar untuk melihat cerita singkat, visi, dan profil pembuat QuizRush.
- **US-008**: Sebagai Admin Developer, saya bisa membuka **Admin Panel** (`/Admin`) untuk melihat seluruh akun (password tetap disembunyikan), memeriksa soal & ulangan, mem-ban akun, atau mereset isi web dengan aman.

## 10. Ruang Lingkup Produk (Scope)

### Sudah dikerjakan (MVP Lengkap)

- Halaman Login, Sign Up, Lupa Password, Reset Password, proteksi JWT, Ban Guard, dan session guard di `proxy.ts`.
- Beranda (`/Dashboard`): sapaan `Welcome back`, input kode game 6 digit, Hero Carousel iklan otomatis tiap 3 detik (bisa di-swipe), Statistik & Profil ringkas simetris di kanan atas, Pintasan Kelas + pop-up Gabung Kelas di kanan bawah, Kuis Pilihan dengan pencarian global, dan Tantangan Harian.
- Pembuatan Kuis (`/Createquiz`) & Arena Bermain (`/Play/[code]`): PG & Esai, mode Latihan (Mini-Game, Power-Up, Spinning Wheel 5 dtk, efek suara Web Audio API) & mode Ulangan (CBT layar penuh anti-curang).
- Ruang Kelas (`/Class`, `/Class/[id]`, detail konten, dan halaman rekap submisi guru).
- My Progress (`/Progress`), Achievement (`/Achievement`, tombol Redeem sudah dihapus), QuizRush Shop (`/Shop`), dan Pengaturan Akun & Foto Profil (`/Account`).
- Admin Developer Panel (`/Admin`) untuk `Admin Kausar` & `Admin Sam` + Halaman Kredit (`/Credit`) untuk akun biasa.

### Rencana pengembangan berikutnya

- Mode main bareng langsung (Multiplayer Live Room) pakai WebSocket supaya satu kelas bisa lomba serentak.
- Kirim email otomatis (SMTP) untuk reset password dan pengingat tenggat tugas kelas.
- Ekspor rekap nilai satu kelas langsung ke file Excel (`.xlsx`) dan PDF.

### Di luar cakupan saat ini

- Transaksi uang asli / payment gateway (di Shop hanya memakai Koin dari hasil belajar).
- Menampilkan password pengguna ke Admin atau pihak mana pun.
- Membuka pendaftaran akun `Admin` dari form Sign Up publik.

## 11. Kebutuhan Fungsional

### Autentikasi, Profil & Foto Profil

| ID | Kebutuhan | Prioritas | Story |
|---|---|---|---|
| FR-001 | Pengguna bisa login dengan username atau email, daftar akun `Student`/`Teacher`, dan reset password pakai token berlaku 30 menit. | Wajib | US-001 |
| FR-002 | Pendaftaran publik untuk role `Admin` ditolak (HTTP 403). Sistem otomatis menjaga akun `Admin Kausar` dan `Admin Sam` tetap aktif saat server menyala. | Wajib | US-008 |
| FR-003 | Akun yang sedang di-ban ditolak saat login maupun saat masih memegang token lama (HTTP 403), disertai alasan ban. | Wajib | US-008 |
| FR-004 | Pengguna bisa mengubah nama, jenjang (`SD`, `SMP`, `SMA`, `PERGURUAN_TINGGI`, `PUBLIC`), dan foto profil dari 12 avatar bawaan atau galeri pribadi (PNG/JPG/WEBP/GIF maks. 5 MB). | Wajib | US-006 |
| FR-005 | Perubahan nama dan foto profil langsung muncul di Beranda, Akun, Achievement, My Progress, Shop, Daftar & Anggota Kelas, Admin Panel, dan Kredit. | Wajib | US-006 |

### Kuis, Audio & Tantangan Harian

| ID | Kebutuhan | Prioritas | Story |
|---|---|---|---|
| FR-010 | `Teacher` dan `Admin` bisa membuat Quiz `Latihan` dan `Ulangan`; `Student` hanya bisa membuat Quiz `Latihan`. | Wajib | US-003 |
| FR-011 | Pembuatan soal mendukung Pilihan Ganda (4 opsi + kunci) dan Esai (kata kunci referensi, mode `any`/`all`/`proportional`, contoh jawaban) serta impor/ekspor `.csv`/`.qrquiz`. | Wajib | US-003 |
| FR-012 | Pencarian di navbar dan Beranda menampilkan seluruh kuis yang tercatat, bisa disaring menurut Semua, Quiz Guru, dan Rekomendasi. | Wajib | US-003 |
| FR-013 | Saat main Quiz Latihan, jawaban benar memutar `correct.mp3` dan jawaban salah/penalti/waktu habis memutar `wrong.mp3` secara langsung tanpa jeda hening awal, plus tombol Mute/Suara. | Wajib | US-004 |
| FR-014 | `SpinningWheelModal` memutar `spinning-wheel.mp3` dan memilih 1 dari 12 Power-Up tepat dalam 5 detik bersamaan dengan bunyi akhirnya. | Wajib | US-004 |
| FR-015 | Mode `Ulangan` mengaktifkan layar penuh (fullscreen anti-cheat), menghitung pelanggaran keluar layar, dan mengikuti pengaturan guru soal tampil/tidaknya nilai. | Wajib | US-003 |
| FR-016 | Tantangan Harian menampilkan 10 soal acak berbeda tiap hari (reset 00:00 WIB) sesuai jenjang akun, memberi +100 Koin, dan menyimpan pembahasan. | Wajib | US-005 |

### Kelas, Progress, Achievement & Shop

| ID | Kebutuhan | Prioritas | Story |
|---|---|---|---|
| FR-020 | Guru bisa membuat kelas (kode 6 karakter), memposting Materi, Tugas, Ulangan (tertaut kode quiz), dan Pengumuman dengan lampiran hingga 10 file, serta memberi nilai dan komentar. | Wajib | US-002, US-003 |
| FR-021 | Siswa bisa gabung kelas lewat kode 6 karakter (dari pop-up Beranda atau menu Kelas) dan mengumpulkan tugas/ulangan. | Wajib | US-002 |
| FR-022 | Halaman My Progress terkunci pada jenjang akun dan menampilkan Total XP, Akurasi, Kuis Selesai, Streak, grafik tren, kalender aktivitas, dan riwayat pengerjaan. | Wajib | US-005 |
| FR-023 | Halaman Achievement menampilkan profil tersinkron, level, XP, peringkat, misi, dan lencana tanpa tombol Redeem. | Wajib | US-006 |
| FR-024 | Halaman Shop menyediakan 24 Power-Up, klaim +500 Koin harian, riwayat transaksi, dan stok yang langsung bisa dipakai di Tas Arena Quiz Latihan. | Wajib | US-004 |

### Panel Admin & Halaman Kredit

| ID | Kebutuhan | Prioritas | Story |
|---|---|---|---|
| FR-030 | Akun `Admin` menampilkan Logo Developer (`DeveloperBadge`) di samping namanya dan tombol **Admin Panel** (`/Admin`) di navbar. | Wajib | US-008 |
| FR-031 | Semua akun selain `Admin` menampilkan tombol **Kredit** (`/Credit`) di posisi navbar yang sama, berisi Kisah Kami, Visi, dan profil Muhammad Kausar & Samuel Georgiou. | Wajib | US-007 |
| FR-032 | Halaman `/Admin` menyediakan inspeksi semua akun (password disembunyikan), Ban/Unban & hapus akun non-Admin, inspeksi seluruh Quiz/Soal/Ulangan & Kelas, serta Reset Website dengan mengetik `RESET QUIZRUSH`. | Wajib | US-008 |

## 12. Kebutuhan Bisnis

| ID | Kebutuhan | Alasan |
|---|---|---|
| BR-001 | Setiap kuis yang selesai dikerjakan wajib memperbarui My Progress, XP, Streak, dan Koin secara otomatis. | Agar siswa langsung merasakan hasil belajarnya tanpa menunggu input manual. |
| BR-002 | Password pengguna tidak boleh bisa dilihat oleh siapa pun termasuk Admin. | Menjaga privasi dasar pengguna aplikasi. |
| BR-003 | Batas hak antara Siswa, Guru, dan Admin harus dijaga di sisi server (bukan cuma disembunyikan di tombol UI). | Supaya tidak bisa ditembus lewat pemanggilan API langsung. |
| BR-004 | Reset Website hanya menghapus data pengguna biasa, kuis, kelas, dan progres—2 akun Admin Developer harus tetap utuh. | Supaya pengembang tidak terkunci dari aplikasinya sendiri setelah reset. |
| BR-005 | Semua pembelian item pakai koin dipusatkan di QuizRush Shop tanpa menu Redeem terpisah di Achievement. | Alur ekonomi koin jadi satu pintu dan mudah dipahami. |

## 13. Aturan Bisnis & Logika

### Pembagian hak akses per peran

| Fitur / Aksi | Student | Teacher | Admin Developer |
|---|---|---|---|
| Buat Quiz Latihan | ✓ | ✓ | ✓ |
| Buat Quiz Ulangan | ✗ | ✓ | ✓ |
| Buat & Kelola Kelas | ✗ | ✓ | ✓ (moderasi lewat `/Admin`) |
| Gabung Kelas via Kode 6 Karakter | ✓ | ✓ | ✓ |
| Hapus Quiz / Kelas Milik Orang Lain | ✗ | ✗ | ✓ |
| Buka `/Admin` (Inspeksi, Ban, Reset) | ✗ (403) | ✗ (403) | ✓ |
| Menu Khusus di Navbar | `Kredit` (`/Credit`) | `Kredit` (`/Credit`) | `Admin Panel` (`/Admin`) |

### Aturan poin, koin, suara, dan moderasi

- **Bonus Koin Harian**: +500 Koin, bisa diklaim 1 kali sehari di Beranda atau Shop.
- **Tantangan Harian**: 10 soal acak unik per hari sesuai jenjang; jika selesai dapat +100 Koin (maksimal 1 kali per hari).
- **Spinning Wheel Power-Up**: Muncul di Quiz Latihan setiap 3 jawaban benar berturut-turut, setiap kelipatan 5 soal terjawab, atau saat pakai item *Lucky Spin* dari Shop. Durasi pilihnya tepat **5 detik** selaras dengan lagunya.
- **Suara Jawaban Salah**: Bagian hening di awal file `wrong.mp3` (~1,8 detik) dilewati otomatis lewat Web Audio API sehingga buzzer langsung bunyi begitu tombol jawaban salah ditekan.
- **Proteksi Admin**: Akun dengan role `Admin` tidak bisa di-ban dan tidak bisa dihapus lewat API `/admin/users/*`.

## 14. Proses Bisnis & Alur Kerja (BPMN)

Diagram BPMN di bawah menggambarkan bagaimana alur kerja **Student** di sisi tampilan web berinteraksi dengan proses otomatis di **Sistem QuizRush** (mulai dari login, cek daily streak, pengerjaan kuis, sampai pembaruan otomatis My Progress, Achievement, dan Peringkat).

[[IMAGE:01_bpmn_student.png|Gambar 14.1 — Diagram BPMN Swimlane Alur Proses Student & Sistem Otomatis QuizRush]]

Secara ringkas, alur keseluruhan aplikasi lintas ketiga peran (`Student`, `Teacher`, dan `Admin Developer`) terlihat pada diagram alur utama berikut:

[[IMAGE:02_alur_utama.png|Gambar 14.2 — Alur Utama Penggunaan QuizRush untuk Student, Teacher, dan Admin Developer]]

**Penjelasan singkat tahapan proses:**
1. **Tahap Masuk & Cek Akun**: Pengguna login lewat `/Login`. Sistem mengecek kecocokan username/email + password bcrypt, memastikan akun tidak sedang di-ban, lalu mencatat keaktifan harian (streak).
2. **Tahap Persiapan Guru (`Teacher`)**: Guru membuat kelas (otomatis mendapat kode 6 karakter), membuat paket kuis PG/Esai (mode Latihan atau Ulangan), lalu memposting materi, tugas, atau ulangan di dalam kelas.
3. **Tahap Belajar Siswa (`Student`)**: Siswa gabung kelas dengan kode 6 karakter, mengerjakan kuis latihan/ulangan maupun Tantangan Harian. Di mode Latihan, siswa bisa mengaktifkan Power-Up, mendapat efek suara langsung saat menjawab, dan memutar Spinning Wheel 5 detik saat mencapai streak.
4. **Tahap Pembaruan Otomatis (Paralel)**: Begitu kuis selesai, sistem langsung mengoreksi jawaban, lalu secara bersamaan memperbarui grafik **My Progress**, mengecek lencana **Achievement**, dan menambah **Saldo Koin**.
5. **Tahap Pengawasan (`Admin Developer`)**: `Admin Kausar` dan `Admin Sam` bisa memeriksa seluruh akun (password tetap tertutup), mengecek butir soal dan kunci jawaban, memblokir akun nakal, atau mereset data web saat dibutuhkan.

## 15. Perjalanan Pengguna (User Journey)

- **Saat Siswa Main Quiz Latihan**: Buka Beranda → cari kuis atau masukkan kode game 6 digit → klik *Mulai Quiz* (suara langsung aktif) → jawab soal PG/Esai/Mini-Game → dengar suara benar/salah seketika → saat streak 3x, Spinning Wheel berputar 5 detik memberi Power-Up gratis → selesai dan langsung lihat rincian skor, XP, serta koin.
- **Saat Pengguna Mengganti Foto Profil**: Klik profil atau ikon pengaturan menuju `/Account` → klik foto profil / tombol *Ubah Foto Profil* → pilih salah satu dari 12 karakter avatar lucu atau unggah foto dari galeri HP/laptop → klik simpan → foto baru langsung tampil di Beranda, Achievement, Progress, Shop, Kelas, Admin, dan Kredit.
- **Saat Admin Menertibkan Akun / Reset Web**: Login sebagai `Admin Kausar` atau `Admin Sam` → klik `Admin Panel` di navbar → cari akun untuk diinspeksi atau di-ban dengan alasan jelas → atau buka tab *Reset Website*, ketik `RESET QUIZRUSH`, lalu konfirmasi untuk mengosongkan data uji tanpa menghapus akun Admin.

## 16. Gambaran Arsitektur Sistem

QuizRush dipisah menjadi dua proyek agar perawatannya mudah: **Frontend (`True_QuizRush`)** menggunakan Next.js 16 di port `3000`, dan **Backend (`my-Quiz-R`)** menggunakan NestJS 11 di port `3001` yang terhubung ke **PostgreSQL 16** lewat Prisma 6.19.

[[IMAGE:03_arsitektur_sistem.png|Gambar 16.1 — Arsitektur Sistem QuizRush (Frontend Next.js 16, Backend NestJS 11, PostgreSQL 16 & Storage)]]

### Pembagian tanggung jawab modul backend (`my-Quiz-R/src/`)

| Modul | Tugas utama |
|---|---|
| `auth` | Login, daftar, cek JWT + status ban, edit profil, simpan avatar default, unggah foto galeri, reset password, dan data publik developer (`/auth/developers`). |
| `quizzes` | Buat, baca, ubah, dan hapus kuis PG/Esai beserta kode game 6 digit. |
| `classes` | Kelola kelas, gabung via kode 6 karakter, posting Materi/Tugas/Ulangan/Pengumuman, simpan lampiran Multer, penilaian, dan komentar. |
| `progress` | Simpan hasil setiap sesi kuis, hitung XP, akurasi, streak, grafik skor, dan kalender belajar. |
| `achievements` | Hitung progres misi sesuai peran, buka lencana otomatis, dan hitung peringkat. |
| `shop` | Katalog 24 Power-Up, klaim +500 koin harian, pembelian & pemakaian item, serta riwayat transaksi. |
| `daily-challenge` | Ambil 10 soal acak unik tiap hari dari 150+ bank & generator soal, koreksi jawaban, dan beri +100 Koin. |
| `admin` | Auto-seed `Admin Kausar` & `Admin Sam`, statistik overview, inspeksi akun tanpa password, ban/unban, hapus data, dan reset web. |

## 17. Kebutuhan Data

| Kelompok Data | Isi | Sifat Data |
|---|---|---|
| Akun (`users`) | Nama, username, email, hash password, role, jenjang, `avatarUrl`, koin, status ban | Data pribadi & kredensial |
| Kuis (`quizzes`, `quiz_questions`) | Judul, mapel, kode 6 digit, mode, daftar soal PG/Esai, kunci jawaban, kata kunci esai | Data materi evaluasi |
| Kelas (`classes`, `class_students`, `class_contents`, `class_submissions`) | Kode kelas, anggota, materi/tugas/ulangan, file lampiran, jawaban, nilai, komentar | Data pembelajaran kelas |
| Progres & Gamifikasi (`progress_records`, `achievements`, `shop_transactions`, `daily_challenge_attempts`) | Skor, akurasi, XP, streak, lencana, stok Power-Up, riwayat tantangan harian | Data analitik & game |
| Pemulihan (`password_reset_tokens`) | Token acak reset password yang otomatis kadaluarsa dalam 30 menit | Data keamanan sementara |

## 18. Skema Database & Entity Relationship Diagram (ERD)

Seluruh data QuizRush disimpan secara relasional di PostgreSQL (`quizrush_db`) melalui Prisma ORM dengan 11 tabel utama (ditambah 1 tabel pendukung `password_reset_tokens`):

[[IMAGE:04_erd_quizrush.png|Gambar 18.1 — Entity Relationship Diagram (ERD) 11 Tabel Aktual QuizRush di PostgreSQL]]

## 19. Validasi Data & Batasan

| Input / Aksi | Aturan validasi | Respons jika melanggar |
|---|---|---|
| `username` & `email` | Harus unik (dicek tanpa membedakan huruf besar/kecil) | HTTP 400 — pesan sudah dipakai |
| `password` | Minimal 6 karakter; disimpan dalam bentuk hash bcrypt | HTTP 400 — validasi DTO |
| Role pada Sign Up | Hanya boleh `Student` atau `Teacher` | HTTP 403 — role `Admin` ditolak |
| Unggah foto profil | Hanya PNG, JPG, JPEG, WEBP, GIF, ukuran maksimal 5 MB | HTTP 400 — format/ukuran ditolak |
| Lampiran kelas | Maksimal 10 file (15 MB/file); file berbahaya (`.exe`, `.bat`, `.sh`, `.php`, `.html`) diblokir | HTTP 400 — tipe file ditolak |
| Reset Website | Kolom konfirmasi wajib berisi tepat `RESET QUIZRUSH` | HTTP 400 — konfirmasi tidak cocok |
| Ban / Hapus akun `Admin` | Akun dengan role `Admin` dilindungi dari ban dan hapus | HTTP 400 — ditolak sistem |

## 20. Spesifikasi API

Backend berjalan di `http://localhost:3001` dengan validasi global `ValidationPipe`. Semua endpoint terproteksi memakai header `Authorization: Bearer <token>`.

### 20.1 Autentikasi, Profil & Foto Profil (`/auth`)

| Method | Path | Akses | Kegunaan |
|---|---|---|---|
| POST | `/auth/login` | Publik | Masuk dengan username/email & password, cek status ban, kembalikan JWT |
| POST | `/auth/signup` | Publik | Daftar akun `Student` atau `Teacher` |
| GET | `/auth/me` | Login | Ambil data profil terbaru termasuk `avatarUrl` dan `coins` |
| PATCH | `/auth/me` | Login | Ubah nama lengkap, jenjang pendidikan, dan `avatarUrl` |
| PATCH | `/auth/avatar` | Login | Pasang salah satu dari 12 avatar default (`/avatars/*.svg`) atau reset (`null`) |
| POST | `/auth/avatar/upload` | Login | Unggah foto galeri (`multipart/form-data`, field `file`) |
| GET | `/auth/developers` | Publik | Ambil nama & `avatarUrl` 2 Admin Developer untuk halaman `/Credit` |
| POST | `/auth/forgot-password` & `/auth/reset-password` | Publik | Buat token pemulihan 30 menit & simpan password baru |

### 20.2 Kuis, Kelas, Progress, Achievement, Shop & Tantangan Harian

| Modul | Endpoint Utama | Kegunaan |
|---|---|---|
| Quizzes | `GET /quizzes`, `GET /quizzes/:code`, `POST /quizzes`, `PATCH /quizzes/:id`, `DELETE /quizzes/:id` | Daftar kuis, ambil via kode 6 digit, buat/edit/hapus kuis |
| Classes | `GET /classes`, `POST /classes`, `POST /classes/join`, `GET /classes/:id`, `POST .../contents`, `POST .../submit`, `POST .../submit-quiz`, `PATCH .../grade` | Kelola kelas (beserta `teacherAvatarUrl` & avatar siswa), konten, pengumpulan, & penilaian |
| Progress | `POST /progress`, `GET /progress/:username` | Simpan hasil sesi & ambil analitik My Progress beserta `profile.avatarUrl` |
| Achievements | `GET /achievements/:username`, `POST /achievements/claim-challenge` | Ambil misi, lencana, peringkat, & klaim hadiah misi |
| Shop | `GET /shop`, `POST /shop/purchase`, `POST /shop/use`, `POST /shop/daily-claim` | Katalog 24 Power-Up, beli/pakai item, & klaim +500 koin harian |
| Daily Challenge | `GET /daily-challenge/today`, `POST /daily-challenge/submit` | Ambil 10 soal acak hari ini & kirim jawaban untuk +100 Koin |

### 20.3 Khusus Admin Developer (`/admin` — wajib JWT + `AdminGuard`)

| Method | Path | Kegunaan |
|---|---|---|
| GET | `/admin/overview` | Ringkasan jumlah akun, kuis, soal, kelas, submisi, dan sesi pengerjaan |
| GET | `/admin/users` & `/admin/users/:username` | Daftar & inspeksi semua akun (field `password` tidak pernah dikirim) |
| PATCH / DELETE | `/admin/users/:username/ban`, `/admin/users/:username` | Ban/Unban akun beserta alasan, atau hapus akun non-Admin |
| GET / DELETE | `/admin/quizzes`, `/admin/quizzes/:id`, `/admin/classes`, `/admin/classes/:id` | Pantau seluruh soal/ulangan/kelas dan hapus jika diperlukan |
| POST | `/admin/reset-website` | Kosongkan data non-Admin & bersihkan file upload (wajib `RESET QUIZRUSH`) |

## 21. Integrasi & Layanan Pendukung

| Komponen | Kegunaan | Penanganan jika bermasalah |
|---|---|---|
| PostgreSQL 16 via Prisma 6.19 | Menyimpan seluruh data aplikasi | Transaksi otomatis batal (rollback) agar data tidak setengah tersimpan |
| Browser Web Audio API | Memutar suara benar/salah tanpa jeda | Otomatis mundur ke HTML5 `Audio` dengan offset `1.8` detik jika decode belum siap |
| Penyimpanan Lokal `uploads/` | Menyimpan foto profil galeri & lampiran kelas | Validasi ukuran & tipe file di Multer; hapus foto lama saat diganti |

## 22. Kebutuhan UI/UX

- **Tema Dark Cosmic Neon**: Latar gelap (`#0b1026`), kartu gelap (`#151c36`), aksen biru neon, ungu, kuning emas, dan hijau zamrud, dilengkapi scrollbar kustom sesuai tema di `app/globals.css`.
- **Tata Letak Beranda**: Kolom kiri berisi Hero Carousel iklan QuizRush (ganti otomatis tiap 3 detik & bisa di-swipe), Kuis Pilihan, dan Tantangan Harian. Kolom kanan menempatkan kartu **Statistik & Profil** ringkas di atas (cincin saldo koin di tengah diapit XP/Streak di kiri dan Akurasi/Kuis Selesai di kanan) lalu **Kelas Saya & tombol pop-up Gabung Kelas** di bawahnya.
- **Responsif**: Nyaman dibuka di layar laptop maupun HP, dengan menu pencarian mobile dan tombol aksi yang menyesuaikan lebar layar.

## 23. Arsitektur Informasi & Peta Situs (Sitemap)

[[IMAGE:05_sitemap_quizrush.png|Gambar 23.1 — Site Map & Struktur Navigasi Aplikasi QuizRush]]

## 24. Spesifikasi Layar & Wireframe

Berikut gambaran tata letak halaman utama Beranda (`/Dashboard`) setelah penukaran posisi kartu Statistik & Profil (kanan atas, ukuran ringkas simetris) dengan kartu Pintasan Kelas (kanan bawah):

[[IMAGE:06_wireframe_dashboard.png|Gambar 24.1 — Wireframe UI Halaman Beranda (/Dashboard) QuizRush Bertema Dark Cosmic Neon]]

Ringkasan layar penting lainnya:
- **Pengaturan Akun (`/Account`)**: Menampilkan foto profil klik-langsung + tombol *Ubah Foto Profil / Avatar* (membuka modal 12 avatar maskot & upload galeri), form ubah nama & jenjang, serta daftar kuis buatan sendiri.
- **Admin Panel (`/Admin`)**: 4 kartu ringkasan atas + 4 tab utama (*Kelola Akun*, *Data Quiz, Soal & Ulangan*, *Kelas & Konten*, *Reset Website*).
- **Halaman Kredit (`/Credit`)**: Mengikuti template *About Us* — Kisah Kami, Visi Utama, 2 kartu Tim Pengembang (Muhammad Kausar & Samuel Georgiou lengkap dengan foto live & Logo Developer), serta footer hak cipta QuizRush.

## 25. Matriks Peran & Hak Akses (RBAC)

| Kemampuan | Student | Teacher | Admin Developer | Proteksi |
|---|---|---|---|---|
| Login, Edit Profil & Ganti Foto Profil | ✓ | ✓ | ✓ | `JwtAuthGuard` |
| Main Quiz Latihan, Tantangan Harian, Progress, Achievement, Shop | ✓ | ✓ | ✓ | `JwtAuthGuard` |
| Buat Quiz Latihan | ✓ | ✓ | ✓ | `JwtAuthGuard` |
| Buat Quiz Ulangan | ✗ | ✓ | ✓ | Cek role di `QuizzesService` |
| Buat Kelas & Nilai Submisi | ✗ | ✓ | ✓ (moderasi `/Admin`) | Cek role di `ClassesService` |
| Tombol `Kredit` di Navbar | ✓ | ✓ | (bisa akses via URL) | `DashboardNavbar` |
| Tombol `Admin Panel` & API `/admin/*` | ✗ (403) | ✗ (403) | ✓ | `JwtAuthGuard` + `AdminGuard` |

## 26. Kebutuhan Non-Fungsional (NFR)

| ID | Hal yang diukur | Target |
|---|---|---|
| NFR-001 | Build produksi Next.js (20 route) | Selesai bersih tanpa error (≤ 20 detik) |
| NFR-002 | Kecepatan bunyi suara jawaban salah/benar | Langsung berbunyi (< 20 ms via Web Audio API) |
| NFR-003 | Ketepatan waktu Spinning Wheel | 5,0 detik selaras visual dan audio |
| NFR-004 | Keamanan password | 100% bcrypt, 0% muncul di API Admin |
| NFR-005 | Batas ukuran upload | Foto profil ≤ 5 MB (gambar saja); Lampiran kelas ≤ 15 MB/file (maks. 10 file) |
| NFR-006 | Pemeriksaan kode statis | 0 error & 0 warning di `eslint` dan `tsc --noEmit` |

## 27. Kebutuhan Keamanan

- Password selalu di-hash memakai `bcrypt` (10 salt rounds) dan tidak pernah diikutkan dalam query pengembalian data pengguna.
- Status `isBanned` diperiksa ulang ke PostgreSQL di `JwtStrategy.validate()` pada setiap request, jadi akun yang baru di-ban langsung tidak bisa melakukan aksi apa pun.
- Registrasi role `Admin` ditutup di backend; seluruh endpoint `/admin/*` memakai `AdminGuard`.
- Upload lampiran memblokir file eksekusi berbahaya; upload foto profil hanya menerima format gambar standar.
- `proxy.ts` mengikat sesi login dengan ID boot server (`quizrush_session`) supaya sesi lama otomatis terhapus saat server/browser dimulai ulang.

## 28. Privasi & Kepatuhan

- Di halaman `/Admin`, kolom password sengaja diganti label `•••••••• (Disembunyikan demi privasi)` dan field `password` sama sekali tidak diambil dari database.
- Endpoint `/auth/developers` untuk halaman `/Credit` hanya mengirimkan nama, username, role, dan foto profil (tanpa email atau informasi pribadi lain).
- Nilai Ulangan kelas yang belum dibuka oleh guru disembunyikan dari respons API siswa.

## 29. Autentikasi & Otorisasi

Autentikasi memakai token **JWT** (`Authorization: Bearer <token>`) yang disimpan di `sessionStorage` browser bersama cookie sesi `quizrush_session`. Setiap kali halaman yang butuh login diakses, `proxy.ts` memastikan sesi valid; di backend, `JwtAuthGuard` memverifikasi tanda tangan token sekaligus mengecek kondisi akun terbaru di database.

## 30. Notifikasi & Umpan Balik

| Kejadian | Bentuk umpan balik | Waktu muncul |
|---|---|---|
| Menjawab soal di Quiz Latihan | Warna benar/salah + Toast Power-Up + Suara instan (`correct.mp3`/`wrong.mp3`) | Seketika saat klik |
| Klaim bonus harian / beli Power-Up / selesai Tantangan Harian | Pop-up (`PopupProvider`) & pembaruan saldo koin langsung | Seketika setelah proses |
| Akun di-ban | Pesan penolakan beserta alasan dari Admin | Saat login / request |
| Aktivitas kelas | Daftar pengumuman, forum komentar kelas, dan komentar privat guru-siswa | Tersimpan di halaman kelas |

## 31. Penanganan Error & Pengecualian

| Kejadian | Penanganan sistem | Yang dilihat pengguna |
|---|---|---|
| Username / password salah | HTTP 401 | Pop-up "Username atau Password salah!" |
| Akun diblokir (Banned) | HTTP 403 | Pop-up berisi keterangan akun di-ban & alasannya |
| Upload foto bukan gambar / > 5 MB | Ditolak di client & server (HTTP 400) | Pesan error di dalam pop-up pilih avatar |
| Akun biasa mencoba buka `/Admin` | Redirect ke `/Dashboard` & backend 403 | Tidak bisa masuk halaman Admin |
| Konfirmasi Reset Website salah ketik | Tombol dinonaktifkan & backend 400 | Diminta mengetik tepat `RESET QUIZRUSH` |

## 32. Kasus Khusus (Edge Cases)

- **File `wrong.mp3` punya bagian diam di awal (~1,8 detik)**: Sudah dibereskan dengan memindai sampel PCM Web Audio API (`detectFirstAudibleOffset`) supaya langsung melompat ke detik bunyi buzzer.
- **Backend belum di-restart habis migrasi Prisma**: Menyebabkan Prisma Client di memori belum kenal kolom baru (HTTP 500). Solusinya hentikan backend lama sebelum `prisma generate`, lalu jalankan lagi dengan `pnpm run start:dev`.
- **Admin mencoba mem-ban dirinya sendiri atau Admin lain**: Ditolak backend dengan HTTP 400.
- **Siswa keluar dari layar penuh saat Ulangan CBT**: Peringatan hitung mundur muncul; jika melewati batas pelanggaran, ujian otomatis dihentikan dan buzzer salah berbunyi.
- **Pengguna bolak-balik mengganti foto dari galeri**: Foto unggahan sebelumnya otomatis dihapus agar tidak menumpuk di folder `uploads/avatars/`.

## 33. Skenario Positif & Negatif

| # | Skenario | Hasil yang diharapkan |
|---|---|---|
| P-01 | Login `Admin Kausar` / `quizrush` | Masuk Beranda, tampil `Welcome back, MUHAMMAD KAUSAR [DEVELOPER]`, navbar tampil `Admin Panel` |
| P-02 | Login akun `Student` atau `Teacher` | Masuk Beranda, navbar tampil tombol `Kredit` menuju `/Credit` |
| P-03 | Ganti foto profil pakai avatar default atau galeri di `/Account` | Foto baru langsung tampil sama di semua halaman aplikasi |
| P-04 | Jawab salah dan benar di Quiz Latihan | Buzzer salah langsung berbunyi tanpa jeda; chime benar langsung bunyi |
| P-05 | Dapat 3 jawaban benar beruntun di Quiz Latihan | Spinning Wheel muncul, berputar tepat 5 detik pas dengan suaranya, lalu memilih 1 Power-Up |
| P-06 | Admin inspeksi akun pengguna di `/Admin` | Profil, kuis, kelas, dan nilai tampil lengkap; password tetap disembunyikan |
| N-01 | Daftar baru dengan role `Admin` | Ditolak HTTP 403 |
| N-02 | Akun di-ban mencoba login | Ditolak HTTP 403 dengan pesan alasan ban |
| N-03 | Reset Website tanpa mengetik `RESET QUIZRUSH` | Ditolak HTTP 400; tidak ada data terhapus |

## 34. Strategi Pengujian

| Tingkat Pengujian | Perintah / Cara | Yang diperiksa |
|---|---|---|
| Lint Frontend | `pnpm run lint` | Aturan React 19, hooks, import bersih, tanpa error/warning |
| Cek Tipe TypeScript | `pnpm exec tsc --noEmit` (Frontend & Backend) | Kebenaran tipe di seluruh file termasuk kondisi awal tanpa `.next` |
| Build Produksi | `next build` & `nest build` | Memastikan seluruh 20 halaman frontend & modul backend ter-compile bersih |
| Validasi Database | `prisma validate` & `prisma migrate status` | Konsistensi 11 tabel & 6 migrasi PostgreSQL |
| Uji Endpoint Live | Panggilan langsung ke `:3000` dan `:3001` | Login 2 Admin, cek `hasPasswordLeak: false`, sinkron avatar lintas API, & uji file MP3 (`audio/mpeg`) |

## 35. Daftar Test Case & Hasil yang Diharapkan

| ID | Kondisi Awal | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| TC-001 | Server aktif | Login `Admin Kausar` & `Admin Sam` (`quizrush`) | HTTP 200, role `Admin`, nama lengkap sesuai |
| TC-002 | Login sebagai Admin | Buka `/admin/users` & inspeksi akun | HTTP 200, tidak ada field `password` di respons |
| TC-003 | Login pengguna | Ganti avatar lalu cek `/auth/me`, `/achievements/:u`, `/progress/:u`, `/shop` | Semua mengembalikan `avatarUrl` yang sama persis |
| TC-004 | Login pengguna | Unggah foto JPG ≤ 5 MB di `/Account` | Foto tersimpan di `/uploads/avatars/` dan tampil di semua halaman |
| TC-005 | Buka `/Achievement` | Lihat kartu profil kiri | Foto profil tersinkron tampil; tombol `Redeem` sudah tidak ada |
| TC-006 | Buka `/Dashboard` | Lihat kolom kanan dan Hero Banner | Statistik & Profil ringkas di atas, Pintasan Kelas di bawah, Hero geser tiap 3 detik |
| TC-007 | Login non-Admin | Klik tombol `Kredit` di navbar | Halaman `/Credit` tampil dengan profil Muhammad Kausar & Samuel Georgiou |
| TC-008 | Main Quiz Latihan | Pilih salah, pilih benar, dan picu Spinning Wheel | Suara salah langsung bunyi tanpa jeda; Spinning Wheel pas 5 detik |
| TC-009 | Akses `/sounds/*.mp3` | Ambil 3 file suara dari `:3000/sounds/` | Semua HTTP 200 dengan tipe `audio/mpeg` |

## 36. Kriteria Penerimaan (Acceptance Criteria)

| ID | Kriteria | Mengacu ke |
|---|---|---|
| AC-001 | Akun `Admin Kausar` & `Admin Sam` aktif dengan Logo Developer di samping nama dan bisa membuka `/Admin`. | FR-002, FR-030 |
| AC-002 | Seluruh respons API Admin tidak pernah mengandung field `password`. | FR-032, BR-002 |
| AC-003 | Akun yang di-ban langsung ditolak login dan token lamanya ditolak. | FR-003 |
| AC-004 | Foto profil (12 avatar default + galeri ≤ 5 MB) bisa diganti di `/Account` dan langsung sinkron ke semua halaman. | FR-004, FR-005 |
| AC-005 | Tombol dan pop-up Redeem sudah tidak ada di halaman Achievement. | FR-023, BR-005 |
| AC-006 | Navbar menampilkan `Admin Panel` untuk Admin dan `Kredit` untuk akun non-Admin menuju `/Credit`. | FR-030, FR-031 |
| AC-007 | Suara benar, suara salah (tanpa jeda), dan Spinning Wheel 5 detik berjalan mulus di semua kuis. | FR-013, FR-014 |
| AC-008 | `eslint`, `tsc --noEmit`, `next build`, `nest build`, dan `prisma validate` semuanya lulus 0 error. | NFR-001, NFR-006 |

## 37. Definition of Done (DoD)

- [x] 6 migrasi Prisma diterapkan dan cocok dengan PostgreSQL 16.
- [x] 2 akun Admin Developer (`Admin Kausar` & `Admin Sam`) sudah ter-seed dan teruji login.
- [x] Admin Panel (`/Admin`) lengkap dengan inspeksi tanpa password, kelola kuis/kelas, ban, dan reset website.
- [x] Pengaturan Foto Profil (12 avatar lucu + galeri pribadi) tersinkron di semua halaman dan API.
- [x] Tombol Redeem di Achievement sudah dihapus.
- [x] Halaman Kredit (`/Credit`) & tombol navbar non-Admin aktif dengan deskripsi developer terbaru.
- [x] Efek suara Web Audio tanpa jeda & Spinning Wheel tepat 5 detik sudah teruji.
- [x] `eslint`, `tsc --noEmit`, `next build` (20/20 route), dan `nest build` semuanya lulus tanpa error.

## 38. Performa & Skalabilitas

- Audio di-preload dan di-decode ke memori saat membuka kuis, sehingga saat tombol jawaban ditekan suara langsung berbunyi tanpa tunggu unduh ulang.
- Halaman Dashboard, Progress, dan Admin memakai `Promise.all` agar permintaan data berjalan bersamaan dan halaman lebih cepat tampil.
- Penghapusan otomatis file avatar lama menjaga kapasitas penyimpanan server tetap hemat.

## 39. Deployment & Infrastruktur

- **Frontend**: Node.js 20+ dengan `pnpm` (`pnpm run dev` di port `3000`, atau `pnpm run build && pnpm run start` untuk produksi).
- **Backend**: Node.js 20+ dengan `pnpm` (`pnpm run start:dev` di port `3001`, atau `pnpm run build && pnpm run start:prod`).
- **Database**: PostgreSQL 16 (`quizrush_db`, port `5432`) dikelola lewat Prisma Migrate.

## 40. Konfigurasi Lingkungan (.env)

| Variabel | Lokasi | Fungsi | Nilai Default |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | `True_QuizRush/.env.local` | Alamat server API backend | `http://localhost:3001` |
| `DATABASE_URL` | `my-Quiz-R/.env` | Alamat koneksi PostgreSQL | `postgresql://.../quizrush_db` |
| `JWT_SECRET` | `my-Quiz-R/.env` | Kunci rahasia penandatanganan JWT | Diatur di `.env` |
| `PORT` | `my-Quiz-R/.env` | Port server NestJS | `3001` |
| `FRONTEND_URL` | `my-Quiz-R/.env` | Alamat frontend untuk CORS | `http://localhost:3000` |

## 41. Pemeriksaan CI/CD

| Pemeriksaan | Perintah | Wajib Lulus |
|---|---|---|
| Lint Frontend | `pnpm --dir True_QuizRush run lint` | Ya |
| Typecheck Frontend | `pnpm --dir True_QuizRush exec tsc --noEmit` | Ya |
| Build Frontend | `pnpm --dir True_QuizRush run build` | Ya |
| Typecheck Backend | `pnpm --dir my-Quiz-R exec tsc --noEmit` | Ya |
| Build Backend | `pnpm --dir my-Quiz-R run build` | Ya |
| Validasi Schema | `pnpm --dir my-Quiz-R exec prisma validate` | Ya |

## 42. Pemantauan & Logging

- Console backend NestJS menampilkan seluruh route yang terpasang, status koneksi, serta pesan error jika ada kegagalan query.
- Setiap respons error API memakai kode HTTP standar (`400`, `401`, `403`, `404`, `500`) dengan pesan berbahasa Indonesia yang jelas.

## 43. Backup & Pemulihan

- Data database PostgreSQL bisa di-backup berkala dengan `pg_dump`, dipasangkan dengan salinan folder `my-Quiz-R/uploads/`.
- Untuk keperluan pembersihan total, tombol **Reset Website** di `/Admin` mengosongkan semua data operasional sambil tetap menyimpan 2 akun Admin Developer.

## 44. Pelaporan & Analitik

- **Siswa**: Melihat rekap XP, akurasi, kuis selesai, streak, grafik tren, dan kalender belajar di `/Progress`.
- **Guru**: Melihat daftar siswa yang sudah/belum mengumpulkan tugas & ulangan, memeriksa jawaban esai, dan memberi nilai di `/Class/[id]/item/[contentId]/submissions`.
- **Admin Developer**: Melihat ringkasan total akun, kuis, soal, kelas, dan sesi bermain di `/Admin`.

## 45. Migrasi Data

Riwayat migrasi Prisma tersimpan rapi di `my-Quiz-R/prisma/migrations/`:
1. Migrasi awal seluruh tabel inti QuizRush.
2. Penambahan tabel `daily_challenge_attempts` untuk Tantangan Harian.
3. `20261211102859_add_admin_role_and_user_ban` — penambahan role `Admin` dan kolom ban (`isBanned`, `banReason`, `bannedAt`).
4. `20261211110020_add_user_avatar` — penambahan kolom `avatarUrl` pada tabel `users`.

## 46. Risiko & Cara Penanganannya

| ID | Risiko | Dampak | Penanganan |
|---|---|---|---|
| R-001 | Lupa restart backend setelah migrasi database (HTTP 500) | Tinggi | Matikan server backend lama sebelum `prisma generate`, lalu jalankan `start:dev` |
| R-002 | Cache `.next` rusak saat `next build` bentrok dengan `next dev` | Sedang | Hentikan `next dev` dan hapus folder `.next` sebelum menjalankan build produksi |
| R-003 | Browser menahan suara sebelum pengguna klik tombol | Rendah | Aktifkan `AudioContext` saat pengguna klik "Mulai Quiz" |
| R-004 | Middleware mengalihkan file gambar/audio ke `/Login` | Sedang | Masukkan `avatars/`, `sounds/`, dan ekstensi audio ke pengecualian `proxy.ts` |

## 47. Ketergantungan & Asumsi

- PostgreSQL 16 berjalan aktif di komputer/server dengan database `quizrush_db`.
- Lingkungan menjalankan Node.js 20+ dan package manager `pnpm`.
- Pengguna memakai browser modern (Chrome, Edge, Firefox, atau Safari versi terbaru).

## 48. Keterbatasan Saat Ini

- File unggahan (foto profil galeri dan lampiran kelas) disimpan di folder lokal server (`my-Quiz-R/uploads/`). Jika nanti aplikasi dipasang di beberapa server sekaligus, penyimpanan berkas perlu dipindah ke cloud storage (seperti S3/R2).
- Tautan reset password saat ini dicetak di terminal server untuk kemudahan pengembangan (belum disambungkan ke layanan kirim email SMTP).

## 49. Tahapan Rilis

| Tahap | Isi Pekerjaan | Status |
|---|---|---|
| Tahap 1 | Fitur inti: Login, Quiz Latihan/Ulangan, Kelas, Shop, Progress, Achievement | Selesai |
| Tahap 2 | Pencarian global, Tantangan Harian 150+ soal, redesain Beranda & My Progress | Selesai |
| Tahap 3 | 2 Akun Admin Developer (`Admin Kausar` & `Admin Sam`), `/Admin`, Ban & Reset | Selesai |
| Tahap 4 | Foto Profil (12 avatar + galeri) tersinkron di semua halaman, `/Credit`, hapus Redeem | Selesai |
| Tahap 5 | Efek suara Web Audio tanpa jeda & sinkronisasi Spinning Wheel tepat 5 detik | Selesai |

## 50. Pemeliharaan & Dukungan

- **Muhammad Kausar**: Menangani ide pengembangan, migrasi & struktur database, backend NestJS, dan fitur kelas.
- **Samuel Georgiou**: Menangani desain UI/UX, frontend Next.js, desain logo, dan fitur kuis.

## 51. Rencana Pengembangan Lanjutan

| Kode | Rencana |
|---|---|
| F-01 | Mode Multiplayer Live (bermain serentak satu kelas dengan WebSocket) |
| F-02 | Kirim email otomatis untuk reset password dan pengingat tugas kelas |
| F-03 | Ekspor nilai satu kelas langsung ke file PDF dan Excel |
| F-04 | Pemindahan penyimpanan file upload ke cloud object storage |

## 52. Glosarium (Istilah Penting)

| Istilah | Arti sederhana |
|---|---|
| **Quiz Latihan** | Mode kuis santai yang punya Power-Up, Mini-Game, Spinning Wheel 5 detik, dan efek suara langsung. |
| **Quiz Ulangan** | Mode ujian layar penuh dengan pengawasan anti-curang untuk penilaian resmi di kelas. |
| **Tantangan Harian** | Paket 10 soal acak harian sesuai jenjang akun yang berganti tiap jam 00:00 WIB (+100 Koin). |
| **Spinning Wheel** | Layar pengacak 12 kartu Power-Up berdurasi 5 detik saat siswa meraih 3 jawaban benar beruntun, kelipatan 5 soal, atau memakai *Lucky Spin*. |
| **Admin Developer** | Akun pengembang khusus (`Admin Kausar` & `Admin Sam`) yang punya Logo Developer dan akses `/Admin` tanpa bisa melihat password pengguna. |
| **Leading Silence** | Bagian kosong/diam di awal file audio yang dilewati otomatis oleh Web Audio API supaya suara langsung terdengar saat diklik. |

## 53. Referensi & Lampiran

### Lampiran A — Daftar Halaman Frontend (`True_QuizRush/app/`)

| Alamat Halaman | File Utama | Siapa yang bisa buka |
|---|---|---|
| `/Login`, `/Login/ForgotPassword`, `/Login/ResetPassword` | `app/Login/*` | Semua orang (sebelum login) |
| `/Dashboard` | `app/Dashboard/page.tsx` | Semua akun yang sudah login |
| `/Account` | `app/Account/page.tsx` | Semua akun yang sudah login |
| `/Achievement` | `app/Achievement/page.tsx` | Semua akun yang sudah login |
| `/Progress` | `app/Progress/page.tsx` | Semua akun yang sudah login |
| `/Shop` | `app/Shop/page.tsx` | Semua akun yang sudah login |
| `/Class`, `/Class/[id]`, `.../item/[contentId]`, `.../submissions` | `app/Class/**` | Anggota kelas & Guru |
| `/Createquiz` | `app/Createquiz/page.tsx` | Semua akun login (mode Ulangan khusus Guru & Admin) |
| `/Play/[code]` | `app/Play/[code]/page.tsx` | Semua akun login |
| `/Admin` | `app/Admin/page.tsx` | Khusus `Admin` (`Admin Kausar` & `Admin Sam`) |
| `/Credit` | `app/Credit/page.tsx` | Semua akun (tombol tampil di navbar untuk non-Admin) |

### Lampiran B — Tim Pengembang QuizRush

| Nama Lengkap | Username Khusus | Peran | Tanggung Jawab Utama |
|---|---|---|---|
| **Muhammad Kausar** | `Admin Kausar` | Full-stack Developer | Ide Pengembangan, Migrasi & Struktur Database, Backend, dan Ide Fitur Kelas |
| **Samuel Georgiou** | `Admin Sam` | UI/UX & Front-end Developer | Desain UI/UX, Front-end, Desain Logo, dan Ide Fitur Quiz |
