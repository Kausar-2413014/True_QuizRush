# PRD — QuizRush: Platform Pembelajaran Gamifikasi, Ruang Kelas Digital, dan Moderasi Keamanan Terpadu

> Dokumen ini disusun sebagai Product Requirements Document (PRD) induk untuk platform web **QuizRush** (`True_QuizRush` & `my-Quiz-R`), mengikuti struktur lengkap 53 bagian yang dipadukan dengan standar verifikasi akuntabilitas sistem, alur bisnis proses end-to-end, BPMN, ERD, Site Map, serta tangkapan layar langsung dari aplikasi yang berjalan.

---

## 1. Informasi Dokumen (Document Information)

| Field | Value |
|---|---|
| Document ID | PRD-QUIZRUSH-001 |
| Title | QuizRush — Platform Pembelajaran Gamifikasi, Ruang Kelas Digital, Kuis Interaktif & Moderasi Konten Terpadu |
| Version | 2.0.0 |
| Status | Final — Terverifikasi pada Aplikasi Aktif |
| Owner | Tim Pengembang QuizRush (Product & Engineering) |
| Backend & System Lead | Muhammad Kausar (`@Admin Kausar`) — Ide Pengembang, Migrasi, Backend, Ide Kelas |
| Frontend & Design Lead | Samuel Georgiou (`@Admin Sam`) — Design UI/UX, Frontend, Logo Design, Ide Quiz |
| Platform Stack | Next.js 16.4.6 (App Router + Turbopack, React 19, Tailwind CSS v4) • NestJS 11 • Prisma 6.19.3 • PostgreSQL 16 • Sharp 0.35.6 |
| Created | 2026-12-06 |
| Last Updated | 2026-12-11 |
| Source Codebase | Frontend: `True_QuizRush/` (20 rute aktif) • Backend: `True_QuizRush/my-Quiz-R/` (10 modul NestJS, 12 tabel PostgreSQL, 7 migrasi Prisma) |

### Riwayat Revisi (Revision History)

| Versi | Tanggal | Penyusun | Ringkasan Perubahan |
|---|---|---|---|
| 1.0.0 | 2026-12-06 | Tim Pengembang QuizRush | Rilis awal PRD fondasi: autentikasi Teacher/Student, kelas digital, pembuatan kuis Latihan & Ulangan, gamifikasi dasar (XP, Koin, Streak, Achievement, Shop). |
| 1.2.0 | 2026-12-11 | Tim Pengembang QuizRush | Pembaruan besar UI & fitur: bank 260+ soal acak Tantangan Harian, redesain Dashboard & My Progress, slider promo 3 detik efek swipe, pencarian kuis universal, 2 akun Admin Developer (`Admin Kausar` & `Admin Sam`), halaman `/Credit`, 12 avatar maskot SVG + upload galeri pribadi, serta Web Audio API zero-latency + Spinning Wheel 5 detik. |
| 2.0.0 | 2026-12-11 | Tim Pengembang QuizRush | Penyusunan ulang menjadi satu dokumen PRD induk berformat PDF (53 bagian lengkap) yang mengintegrasikan fitur terbaru: lampiran kelas siswa tanpa batas jumlah file (guru maks. 10 file), kebijakan peringatan file berisiko (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll.) dengan unduhan aman (`attachment`, `nosniff`, `sandbox`), serta sistem moderasi anti-vulgar/minim pakaian 3 lapis (`sharp`) dengan auto-ban bertahap (1 bulan → 1 tahun → permanen). |

---

## 2. Ringkasan Eksekutif (Executive Summary)

**QuizRush** adalah platform pembelajaran berbasis web yang memadukan manajemen ruang kelas digital (mirip Google Classroom) dengan mesin kuis interaktif bergaya gim edukasi. Masalah utama yang sering terjadi di sekolah maupun perkuliahan adalah dua hal: pertama, kegiatan evaluasi belajar terasa kaku sehingga siswa cepat bosan; kedua, aplikasi kuis yang tersedia biasanya terpisah dari pengelolaan kelas, materi, penugasan, dan pengawasan keamanan file. Akibatnya, guru harus berpindah-pindah antar-platform hanya untuk membagikan materi, memberi tugas, menjalankan ulangan, dan merekap nilai.

QuizRush menyatukan seluruh siklus belajar tersebut dalam satu ekosistem bertema **Dark Cosmic Neon** yang cepat, konsisten, dan aman. Pengguna terbagi dalam tiga peran resmi: **Student (Siswa)**, **Teacher (Guru)**, dan **Admin Developer** (`Muhammad Kausar` dan `Samuel Georgiou`). Di sisi pembelajaran, guru dapat membuka kelas per mata pelajaran dengan kode unik 6 karakter, memposting Materi, Tugas, Ulangan (termasuk Ulangan berbasis kuis 1x pengerjaan otomatis), serta Pengumuman. Siswa dapat bergabung lewat kode kelas atau pintasan cepat di Beranda, mengerjakan kuis mode Latihan maupun Ulangan dengan efek suara tanpa jeda (*zero-latency*) dan fitur *Spinning Wheel* berdurasi tepat 5 detik, mengikuti Tantangan Harian dengan soal acak berbeda setiap hari, mengumpulkan XP serta Koin, membuka 16 lencana pencapaian (*Achievement*), dan membeli *power-up* di Shop.

Pada sisi keamanan dan tata kelola, QuizRush menerapkan pemisahan kebijakan lampiran yang tegas namun realistis untuk kebutuhan kelas nyata (termasuk kelas pemrograman/IT). File berisiko seperti `.exe`, `.bat`, `.sh`, `.sa`, `.php`, atau `.html` tetap diizinkan dikirim oleh guru (maksimal 10 file) maupun siswa (tanpa batasan jumlah file), tetapi diberi peringatan berlapis saat memilih file, konfirmasi sebelum mengirim, badge peringatan mencolok pada kartu lampiran, konfirmasi sebelum mengunduh, serta header keamanan server (`Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`) agar tidak pernah dieksekusi oleh browser. Sebaliknya, konten vulgar atau minim pakaian (termasuk foto telanjang, wanita berbikini, pria bertelanjang dada, maupun judul file mencurigakan) diblokir total melalui pemeriksaan 3 lapis di backend, file langsung dihapus dari disk, dan pelakunya dikenai sanksi eskalasi otomatis: peringatan 1–3, auto-ban **1 bulan** setelah lebih dari 3 kali pelanggaran, auto-ban **1 tahun** jika mengulangi 3 kali lagi, dan auto-ban **permanen** jika masih melanggar sesudahnya.

---

## 3. Latar Belakang & Konteks (Background & Context)

### Kondisi dan Kapabilitas Aktual Sistem

Seluruh spesifikasi dalam dokumen ini tidak bersifat rancangan di atas kertas semata, melainkan mengacu langsung pada implementasi nyata di repositori `True_QuizRush` (frontend Next.js 16) dan `my-Quiz-R` (backend NestJS 11 + PostgreSQL 16). Berikut peta kapabilitas sistem yang sudah aktif dan diverifikasi:

| Kapabilitas Sistem | Lokasi Implementasi Aktual | Ringkasan Cara Kerja |
|---|---|---|
| Autentikasi JWT, Bcrypt & Sesi Per-Restart | `my-Quiz-R/src/auth/*` & `proxy.ts` | Login via username/email dengan hashing bcrypt; sesi frontend diikat ke `SERVER_BOOT_ID` sehingga otomatis bersih ketika server/browser dimulai ulang. |
| Tata Kelola 2 Akun Admin Developer | `my-Quiz-R/src/admin/*` & `app/Admin/page.tsx` | Akun permanen `Admin Kausar` dan `Admin Sam` (auto-seed saat startup) dengan lencana `<DeveloperBadge />`, inspeksi akun tanpa pernah menampilkan password, ban/unban, hapus kuis/kelas, dan reset website. |
| Manajemen Ruang Kelas & Penilaian | `my-Quiz-R/src/classes/*` & `app/Class/**` | Pembuatan kelas ber-kode 6 karakter, posting Materi/Tugas/Ulangan/Pengumuman, pengumpulan tugas siswa tanpa batas jumlah file, status `submitted`/`accepted`/`returned`, komentar kelas, dan komentar pribadi. |
| Keamanan Lampiran File Berisiko | `my-Quiz-R/src/classes/file-safety.ts`, `src/main.ts`, `app/lib/file-safety.ts` | Mengizinkan file kode/skrip/eksekusi (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll.) dengan peringatan di UI + header unduhan aman (`attachment`, `nosniff`, `sandbox`). |
| Moderasi Anti-Vulgar & Auto-Ban Bertahap | `my-Quiz-R/src/moderation/moderation.service.ts` | Inspeksi 3 lapis (kata/judul file, metadata EXIF/XMP, analisis visual pixel menggunakan `sharp`) yang menolak dan menghapus file vulgar serta mencatat pelanggaran bertahap di tabel `users`. |
| Mesin Kuis, 13 Mini-Game & Audio Presisi | `app/Play/[code]/**`, `app/Createquiz/**`, `app/lib/quiz-sounds.ts` | Mode Latihan (Spinning Wheel 5 detik + Power-Up + Koin) dan Mode Ulangan (1x pengerjaan otomatis masuk ke nilai kelas); Web Audio API memutar `correct.mp3`, `wrong.mp3` (auto-skip jeda hening), dan `spinning-wheel.mp3`. |
| Tantangan Harian Acak per Jenjang | `my-Quiz-R/src/daily-challenge/*` | Bank 260+ soal lintas jenjang (SD, SMP, SMA, Perguruan Tinggi, Public) yang diacak deterministik berdasarkan tanggal harian sehingga setiap hari menghasilkan paket soal berbeda. |
| Gamifikasi, Profil & Avatar Tersinkron | `my-Quiz-R/src/achievements/*`, `src/shop/*`, `src/progress/*` | Daily Login Streak, klaim koin harian, 16 lencana Achievement, katalog Shop, grafik My Progress, 12 avatar maskot SVG default, dan upload foto galeri pribadi maks. 5 MB yang sinkron di seluruh halaman. |

### Keputusan Desain Utama (Decision Log)

| ID | Keputusan Arsitektur / Produk | Alasan & Pertimbangan |
|---|---|---|
| D-001 | Memisahkan batas jumlah file lampiran: Guru maks. 10 file per konten, Siswa tanpa batas jumlah file per tugas. | Guru cukup melampirkan modul/soal terstruktur (maks. 10 file agar halaman materi rapi), sedangkan siswa sering kali perlu mengumpulkan banyak foto lembar jawaban, dokumen proyek, atau kumpulan berkas kode sekaligus tanpa terpotong batas 10 file. |
| D-002 | Memisahkan kebijakan file berisiko teknis (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`) dari konten vulgar. | Dalam kelas komputer/informatika, guru dan siswa memang perlu bertukar file HTML, PHP, skrip, atau program latihan. Pemblokiran keras menghambat pembelajaran, sehingga solusinya adalah tetap diizinkan dengan peringatan tegas di UI dan proteksi unduhan aman di server agar tidak memicu XSS atau eksekusi otomatis. |
| D-003 | Menerapkan moderasi konten vulgar 3 lapis secara ketat hingga mencakup pakaian minim (bikini & bertelanjang dada) dengan sanksi auto-ban bertahap. | QuizRush adalah lingkungan pendidikan untuk siswa SD hingga Perguruan Tinggi. Konten tidak senonoh tidak boleh pernah tersimpan di disk atau tampil di kelas; eskalasi ban (1 bulan → 1 tahun → permanen) memberi efek jera sekaligus tetap memberi ruang peringatan pada tahap awal. |
| D-004 | Menyembunyikan password secara permanen bahkan dari Admin Developer di `/Admin`. | Prinsip privasi dan keamanan kata sandi (bcrypt satu arah) tidak boleh dikompromikan; admin hanya perlu melihat metadata akun, aktivitas, status ban, dan riwayat moderasi. |
| D-005 | Menggunakan Web Audio API dengan `AudioBuffer` dan deteksi otomatis jeda hening awal pada efek suara kuis. | Elemen `<audio>` biasa memiliki jeda (*latency*) saat diputar berulang dan file `wrong.mp3` memiliki jeda hening ±1,8 detik di awal rekaman. Decoding ke buffer memori dan auto-trim memastikan suara salah langsung berbunyi seketika saat tombol dipilih, serta suara roda *Spinning Wheel* sinkron tepat 5,0 detik. |
| D-006 | Mengganti tombol navigasi `Admin Panel` menjadi tombol `Kredit` (`/Credit`) bagi seluruh akun selain Admin Developer. | Menjaga ruang kendali sistem eksklusif bagi pengembang (`Admin Kausar` dan `Admin Sam`), sekaligus memberi penghargaan transparan kepada tim pembuat aplikasi bagi guru dan siswa. |
| D-007 | Menghapus tombol `Redeem` di halaman Achievement dan memfokuskan perolehan hadiah lewat aktivitas belajar & Shop. | Menyederhanakan alur gamifikasi agar seluruh poin, koin, dan lencana berasal dari pengerjaan kuis, streak, serta klaim tantangan secara adil. |

---

## 4. Pernyataan Masalah (Problem Statement)

Di banyak lingkungan sekolah dan kampus, proses pembelajaran digital masih terpecah di beberapa alat yang berbeda. Guru mengunggah materi dan tugas di satu layanan ruang kelas, membuat kuis interaktif di situs lain, merekap nilai secara manual di lembar kerja terpisah, dan kesulitan memantau keaktifan siswa secara berkelanjutan. Dari sisi siswa, latihan soal berbasis formulir statis tidak memberikan umpan balik cepat, terasa monoton, dan jarang mendorong kebiasaan belajar harian.

Selain masalah keterlibatan belajar, platform edukasi modern menghadapi risiko operasional dan keamanan yang nyata ketika fitur unggah file dibuka untuk guru dan siswa:

1. **Hambatan pengiriman file praktik & batas pengumpulan tugas:** Jika sistem memblokir mentah-mentah file `.html`, `.php`, `.bat`, `.sh`, atau `.exe`, kelas pemrograman dan praktikum komputer tidak bisa berbagi berkas kode. Sebaliknya, jika file tersebut diizinkan begitu saja tanpa peringatan dan tanpa header keamanan HTTP, pengguna berisiko menjalankan file berbahaya secara tidak sadar atau situs terkena serangan *Stored XSS* saat file `.html`/`.svg` dibuka langsung di browser.
2. **Batas file pengumpulan siswa yang terlalu sempit:** Siswa yang mengerjakan proyek besar, laporan praktikum bergambar banyak, atau unggahan kode proyek sering kali memiliki lebih dari 10 file. Pembatasan 10 file pada sisi siswa menghambat pengumpulan tugas.
3. **Risiko penyalahgunaan unggahan konten vulgar:** Tanpa sistem moderasi otomatis yang memeriksa judul file maupun isi visual gambar, oknum pengguna (baik siswa maupun pengajar) dapat menyusupkan foto tidak pantas—mulai dari ketelanjangan penuh hingga foto berbikini atau minim pakaian—ke dalam ruang kelas atau foto profil.
4. **Keterlambatan kontrol administratif & konsistensi pengalaman:** Tanpa panel kendali khusus pengembang, pemantauan akun bermasalah, penghapusan kuis yang keliru, atau pemblokiran akun harus dilakukan langsung lewat basis data secara manual. Sementara itu, ketidaksinkronan profil/avatar antar halaman, soal tantangan harian yang selalu sama, dan jeda audio kuis menurunkan kualitas pengalaman pengguna secara keseluruhan.

---

## 5. Visi & Misi Produk (Product Vision & Mission)

**Visi Produk.** Menjadikan QuizRush sebagai ekosistem pembelajaran digital terpadu yang menyenangkan seperti bermain gim, terstruktur seperti ruang kelas modern, serta aman dan terpercaya bagi siswa di semua jenjang pendidikan (SD, SMP, SMA, Perguruan Tinggi, hingga Umum).

**Misi Produk.**
1. Menyatukan pengelolaan kelas, distribusi materi, penugasan, ulangan otomatis, dan latihan kuis bergamifikasi dalam satu antarmuka yang ringkas dan mudah dipahami.
2. Membangun kebiasaan belajar harian melalui mekanisme *Daily Login Streak*, Tantangan Harian acak setiap hari, XP, Koin, Shop Power-Up, dan 16 lencana pencapaian.
3. Melindungi lingkungan belajar dari ancaman file berbahaya maupun konten vulgar/minim pakaian lewat kebijakan keamanan berlapis yang cerdas—tetap fleksibel untuk kebutuhan belajar IT namun tegas tanpa kompromi terhadap konten tidak senonoh.
4. Memberikan kendali operasional penuh kepada pengembang melalui Admin Control Center yang aman, transparan, dan tetap menghormati privasi kata sandi pengguna.

---

## 6. Tujuan & Sasaran (Goals & Objectives)

| ID | Tujuan (Goal) | Sasaran Terukur (Objective) |
|---|---|---|
| G-001 | Integrasi Kelas & Kuis dalam Satu Alur | Guru dapat membuat kelas, memposting Materi/Tugas/Ulangan, menautkan kuis Ulangan 1x pengerjaan, dan menilai tugas siswa tanpa keluar dari QuizRush. |
| G-002 | Keterlibatan Belajar Harian Berkelanjutan | Setiap pengguna mendapatkan soal Tantangan Harian acak yang berbeda setiap hari, sistem *Daily Streak*, XP, Koin, 16 Badge Achievement, dan *Spinning Wheel* 5 detik ber-audio presisi. |
| G-003 | Fleksibilitas Lampiran Sesuai Peran | Guru dibatasi maks. 10 file per posting konten kelas agar materi tetap rapi, sedangkan siswa tidak dibatasi jumlah filenya saat menyerahkan tugas. |
| G-004 | Keamanan Lampiran Berisiko Tanpa Menghambat Belajar | File `.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll. tetap bisa dikirim/diposting namun wajib menampilkan peringatan jelas di UI dan diunduh secara aman (`attachment`, `nosniff`, `sandbox`). |
| G-005 | Nol Toleransi Konten Vulgar & Minim Pakaian | Foto telanjang, wanita berbikini, pria bertelanjang dada/minim pakaian, dan file berjudul vulgar ditolak sebelum tersimpan, dihapus dari disk, dan memicu eskalasi auto-ban bertahap (1 bulan → 1 tahun → permanen). |
| G-006 | Tata Kelola Admin & Privasi Terjaga | Akun `Admin Kausar` dan `Admin Sam` dapat menginspeksi akun, memoderasi kuis/kelas, melakukan ban/unban, hingga reset website tanpa pernah membuka password pengguna. |
| G-007 | Konsistensi Identitas & Pengalaman Responsif | Perubahan nama, jenjang, dan avatar (12 maskot SVG atau upload galeri) langsung tersinkron di Navbar, Beranda, Kelas, Progress, Akun, dan Kredit. |

---

## 7. Metrik Keberhasilan & KPI (Success Metrics & KPIs)

| ID | Metrik / KPI | Kondisi Awal (Baseline) | Target | Cara Pengukuran | Periode Evaluasi |
|---|---|---|---|---|---|
| KPI-001 | Tingkat kelulusan build & kualitas kode | Beberapa error TypeScript & warning lint | 0 error `tsc`, 0 error/warning `eslint`, `next build` & `nest build` sukses | Pipeline pemeriksaan lokal / CI | Setiap perubahan |
| KPI-002 | Keberagaman soal Tantangan Harian | 5 soal statis sama setiap hari | 260+ soal bank lintas 5 jenjang, paket harian acak deterministik unik per hari | Uji generator `DailyChallengeGenerator` | Setiap rilis |
| KPI-003 | Latensi respons audio kuis & sinkronisasi wheel | Jeda ±1,8 detik pada `wrong.mp3`, durasi wheel tidak sinkron | < 20 ms via Web Audio API; `spinning-wheel.mp3` tepat 5,0 detik | Uji pemutaran di `/Play/[code]` | Setiap rilis |
| KPI-004 | Kebocoran file vulgar ke disk / kelas | Belum ada filter moderasi visual/teks | 0% file vulgar tersimpan; 100% file pelanggar langsung dihapus (`fs.unlinkSync`) | Uji otomatis `verify_moderation.js` & uji live | Setiap rilis |
| KPI-005 | Akurasi eskalasi Auto-Ban bertahap | Hanya ban manual oleh admin | 100% akurat: 1–3 peringatan, ke-4 ban 1 bulan, +3 lagi ban 1 tahun, berikutnya permanen | Uji 8-strike terhadap database PostgreSQL | Setiap rilis |
| KPI-006 | Proteksi unduhan file berisiko (`.html`, `.exe`, dll.) | Diblokir keras atau rentan XSS jika dibuka langsung | 100% file berisiko terkirim dengan badge warning & header `attachment + nosniff + sandbox` | Uji HTTP header `GET /uploads/class/*` | Setiap rilis |
| KPI-007 | Kebebasan jumlah lampiran tugas siswa | Dibatasi maks. 10 file | Tidak ada batas jumlah file untuk siswa; guru tetap maks. 10 file | Uji upload >10 file siswa & batas 10 file guru | Setiap rilis |
| KPI-008 | Privasi kredensial di Panel Admin | Risiko ekspos field password jika tidak diseleksi ketat | 0% hash/teks password dikirim oleh API `/admin/*` | Inspeksi payload respons API Admin | Setiap rilis |

---

## 8. Target Pengguna & Persona (Target Users & Personas)

| Persona | Peran Sistem (`Role`) | Konteks Penggunaan | Kebutuhan Utama | Masalah yang Diselesaikan QuizRush |
|---|---|---|---|---|
| **Siswa / Mahasiswa** | `Student` | Pelajar SD, SMP, SMA, Perguruan Tinggi, atau umum yang belajar mandiri dan mengikuti kelas. | Mengerjakan kuis seru dengan umpan balik cepat, mengumpulkan tugas berapa pun jumlah filenya, melihat grafik progres, dan mengumpulkan koin/lencana. | Latihan soal membosankan, tugas dibatasi 10 file, sulit melacak perkembangan nilai dari waktu ke waktu. |
| **Guru / Dosen / Pengajar** | `Teacher` | Pendidik yang mengelola kelas mata pelajaran, menyusun materi, tugas, serta ulangan resmi. | Membuat kelas dengan kode singkat, membagikan materi/kode program, membuat kuis Latihan & Ulangan 1x pengerjaan, dan menilai tugas siswa secara terpusat. | Harus memakai banyak aplikasi terpisah; file materi praktik `.html`/`.php` terblokir; rawan menerima lampiran tidak pantas dari siswa. |
| **Pengembang / Admin Sistem** | `Admin` (`Admin Kausar` & `Admin Sam`) | Pengelola teknis platform yang bertanggung jawab atas stabilitas, keamanan, dan moderasi tingkat lanjut. | Memantau seluruh akun, kuis, kelas, status peringatan vulgar/ban, mencabut atau memberi ban, dan melakukan reset data bila diperlukan saat pengujian/pemeliharaan. | Tidak ada dasbor kendali terpusat; harus masuk langsung ke SQL untuk memeriksa atau memblokir akun bermasalah. |

---

## 9. User Stories & Use Cases

- **US-001 (Autentikasi & Sesi Aman):** Sebagai pengguna baru atau lama, saya ingin mendaftar, masuk memakai username atau email, serta mereset kata sandi jika lupa, agar akses akun saya tetap aman dan sesi otomatis bersih saat server dimulai ulang.
- **US-002 (Pencarian & Eksplorasi Kuis):** Sebagai siswa atau guru, saya ingin mencari semua kuis—baik kuis buatan guru maupun rekomendasi—langsung dari kolom pencarian di navbar/beranda, sehingga saya bisa segera menemukan kuis sesuai topik atau kode game 6 digit.
- **US-003 (Daily Streak & Tantangan Harian):** Sebagai siswa, saya ingin mendapat hadiah koin harian saat login beruntun dan mengerjakan paket soal Tantangan Harian yang selalu acak dan berbeda tiap hari sesuai jenjang saya, agar termotivasi belajar rutin.
- **US-004 (Pengerjaan Kuis dengan Audio Instan & Spinning Wheel):** Sebagai siswa, saya ingin mendengar suara jawaban benar/salah secara langsung tanpa jeda, serta memutar *Spinning Wheel* selama 5 detik yang sinkron dengan suaranya untuk memperoleh power-up atau bonus poin di mode Latihan.
- **US-005 (Pembuatan Kelas & Distribusi Konten Guru):** Sebagai guru, saya ingin membuat kelas per mata pelajaran ber-kode unik, lalu memposting Materi, Tugas, Ulangan (termasuk yang tertaut ke Quiz Ulangan 1x), dan Pengumuman dengan lampiran maksimal 10 file.
- **US-006 (Pengumpulan Tugas Siswa Tanpa Batas Jumlah File):** Sebagai siswa, saya ingin dapat melampirkan sebanyak mungkin file tugas yang dibutuhkan (tidak dibatasi 10 file), menambahkan catatan, membatalkan pengiriman sebelum dinilai, dan mengirim revisi jika dikembalikan (*Returned*) oleh guru.
- **US-007 (Pengiriman File Kode/Berisiko dengan Peringatan):** Sebagai guru atau siswa kelas informatika, saya ingin tetap bisa mengirim file `.html`, `.php`, `.bat`, `.sh`, `.sa`, atau `.exe`, asalkan sistem memberi peringatan keamanan yang jelas saat memilih, sebelum mengirim, pada kartu lampiran, dan sebelum mengunduh.
- **US-008 (Perlindungan Anti-Vulgar & Auto-Ban Bertahap):** Sebagai pengelola platform dan anggota kelas, saya ingin sistem secara otomatis memblokir dan menghapus foto telanjang, wanita berbikini, pria minim pakaian, atau file berjudul vulgar, serta langsung memberi sanksi peringatan hingga auto-ban otomatis (1 bulan → 1 tahun → permanen) bila pelanggaran diulang.
- **US-009 (Kustomisasi Profil & Avatar Tersinkron):** Sebagai pengguna, saya ingin memilih salah satu dari 12 avatar maskot bawaan atau mengunggah foto dari galeri pribadi (maks. 5 MB), dan melihat foto profil tersebut langsung terbarui di seluruh halaman web.
- **US-010 (Pemantauan Progres & Penilaian):** Sebagai siswa, saya ingin melihat ringkasan XP, akurasi, streak, riwayat kuis, dan penguasaan jenjang di Dashboard serta halaman My Progress; sebagai guru, saya ingin melihat siapa saja yang sudah/belum mengumpulkan tugas, memberi nilai 0–100, memberi feedback, serta mengatur publikasi nilai ulangan.
- **US-011 (Kendali Admin Developer & Halaman Kredit):** Sebagai Admin Developer (`Admin Kausar` / `Admin Sam`), saya ingin mengakses `/Admin` untuk menginspeksi pengguna (tanpa password), memantau riwayat peringatan vulgar/ban, menghapus kuis bermasalah, atau mereset website; sedangkan bagi guru dan siswa, tombol tersebut tampil sebagai `Kredit` menuju `/Credit` yang menampilkan profil tim pengembang.

---

## 10. Ruang Lingkup Produk (Product Scope)

### Ruang Lingkup Aktif (MVP & Rilis Saat Ini — Terimplementasi)
- **Autentikasi & Akun:** Login, Sign Up (Teacher/Student), Forgot Password, Reset Password token 30 menit, Pengaturan Akun (`/Account`), 12 avatar maskot SVG + upload foto galeri maks. 5 MB.
- **Beranda / Dashboard:** Sapaan *Welcome back*, kolom kode game 6 digit, pencarian kuis universal, banner promo QuizRush 4 slide otomatis tiap 3 detik dengan animasi swipe, tab Kuis Pilihan (Rekomendasi / Quiz Guru / Semua), widget Tantangan Harian acak, kartu *Statistik & Profil* simetris (XP, Saldo Koin, Akurasi, Streak, Selesai, klaim harian), dan kartu *Kelas Saya* dengan pop-up Gabung Kelas.
- **Manajemen Kelas Digital (`/Class`):** Daftar kelas, buat kelas (Teacher), gabung via kode 6 karakter, 3 tab ruang kelas (*Forum*, *Tugas kelas*, *Orang*), CRUD konten (Materi, Tugas, Ulangan, Pengumuman), tautan Quiz Ulangan 1x, kontrol publikasi nilai, pengumpulan tugas siswa tanpa batas jumlah file, penilaian guru (`accepted`/`returned`), komentar kelas, dan komentar pribadi.
- **Keamanan Lampiran & Moderasi Vulgar:** Peringatan berlapis + unduhan aman untuk file berisiko (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll.) dan pemblokiran total 3 lapis + auto-ban bertahap (1 bulan → 1 tahun → permanen) untuk konten vulgar/minim pakaian (termasuk bikini & bertelanjang dada).
- **Mesin Kuis & Gamifikasi:** Pembuatan kuis Pilihan Ganda & Esai (`/Createquiz`), arena bermain (`/Play/[code]`) dengan 13 mini-game, *Spinning Wheel* 5 detik, Web Audio API *zero-latency*, `/DailyChallenge`, `/Progress`, `/Achievement` (16 badge, tanpa Redeem), `/Shop` (power-up & inventaris).
- **Tata Kelola Admin & Kredit:** `/Admin` Control Center khusus `Admin Kausar` & `Admin Sam` (inspeksi tanpa password, ban/unban, riwayat moderasi vulgar, hapus kuis/kelas, reset website) serta `/Credit` untuk pengguna non-admin.

### Ruang Lingkup Pengembangan Lanjutan (Future Scope)
- Mode kuis *real-time multiplayer* serentak berbasis WebSocket (host-controlled room dengan papan skor langsung antar perangkat).
- Integrasi layanan email SMTP/Resend sungguhan untuk pengiriman tautan reset password dan notifikasi tenggat tugas.
- Klasifikasi gambar berbasis model neural network lokal (ONNX/MobileNetV2) sebagai lapisan ke-4 melengkapi analisis visual `sharp` saat ini.
- Ekspor rekap nilai kelas dan rapor progres siswa ke format Excel (`.xlsx`) dan PDF langsung dari halaman Penilaian Guru.
- Dukungan penyimpanan objek eksternal (S3 / Cloudflare R2) untuk skala ratusan ribu lampiran kelas.

### Di Luar Ruang Lingkup Saat Ini (Out of Scope)
- Aplikasi mobile native (Android/iOS) terpisah — fokus saat ini pada aplikasi web responsif.
- Transaksi pembayaran uang asli (*payment gateway*) — seluruh koin di QuizRush adalah mata uang virtual edukasi yang diperoleh gratis dari aktivitas belajar.
- Tampilan atau pemulihan kata sandi mentah (*plaintext*) oleh Admin — kata sandi selalu ter-hash satu arah dengan bcrypt.

---

## 11. Kebutuhan Fungsional (Functional Requirements)

### A. Autentikasi, Peran & Profil Pengguna

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-001 | Sistem HARUS menyediakan registrasi akun baru untuk peran `Student` dan `Teacher` dengan validasi keunikan `username` dan `email` (case-insensitive) serta hashing kata sandi menggunakan `bcrypt`. | Must | US-001 |
| FR-002 | Sistem HARUS menolak pendaftaran peran `Admin` melalui jalur publik (`/auth/signup`); akun `Admin Kausar` (`Muhammad Kausar`) dan `Admin Sam` (`Samuel Georgiou`) hanya dibuat melalui seeding internal backend. | Must | US-011 |
| FR-003 | Sistem HARUS mengizinkan login menggunakan `username` atau `email` dan menerbitkan JWT Bearer token beserta cookie sesi yang terikat pada `SERVER_BOOT_ID` di `proxy.ts`. | Must | US-001 |
| FR-004 | Sistem HARUS menyediakan alur lupa kata sandi (`/auth/forgot-password`) dengan token acak 64 karakter hex yang berlaku 30 menit dan dapat dipakai sekali pada `/auth/reset-password`. | Must | US-001 |
| FR-005 | Pengguna HARUS dapat memperbarui nama tampilan, jenjang pendidikan (`SD`, `SMP`, `SMA`, `PERGURUAN_TINGGI`, `PUBLIC`), dan foto profil (memilih 1 dari 12 avatar maskot SVG atau mengunggah gambar dari galeri maks. 5 MB). | Must | US-009 |
| FR-006 | Perubahan profil dan avatar HARUS tersinkron otomatis ke seluruh tampilan (Navbar, Dashboard, Daftar Kelas, Tab Orang di Kelas, Halaman Akun, dan Halaman Kredit). | Must | US-009 |

### B. Dashboard, Pencarian & Gamifikasi

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-010 | Dashboard HARUS menampilkan sapaan `Welcome back, [NAMA]` (disertai badge `<DeveloperBadge />` untuk Admin), banner promo QuizRush 4 slide dengan transisi swipe otomatis tiap 3 detik, kolom gabung kode game 6 digit, dan daftar Kuis Pilihan. | Must | US-002 |
| FR-011 | Kolom pencarian global di navbar/dashboard HARUS mencari secara langsung ke seluruh kuis guru maupun kuis rekomendasi berdasarkan judul, mata pelajaran, pembuat, atau kode game. | Must | US-002 |
| FR-012 | Kolom kanan Dashboard HARUS menempatkan kartu *Statistik & Profil* yang simetris di atas (Total XP, Saldo Koin Shop, Akurasi, Streak, Kuis Selesai, klaim bonus harian) dan kartu *Kelas Saya* di bawah (daftar kelas ringkas + tombol *Gabung Kelas* berupa modal pop-up). | Must | US-003, US-010 |
| FR-013 | Sistem HARUS mencatat *Daily Login Streak* dan klaim bonus koin harian (+500 koin / 1x per hari) di tabel `achievements` dan menambah saldo koin pengguna di tabel `users`. | Must | US-003 |
| FR-014 | Tantangan Harian (`/DailyChallenge`) HARUS menghasilkan 10 soal acak berbeda setiap harinya dari bank 260+ soal sesuai jenjang pengguna, hanya dapat dikerjakan 1x per hari (`unique(username, dateKey)`), dan memberi hadiah hingga +100 koin. | Must | US-003 |
| FR-015 | Halaman Achievement (`/Achievement`) HARUS menampilkan progres tantangan & 16 lencana pencapaian yang terbuka otomatis berdasarkan aktivitas belajar tanpa menampilkan tombol *Redeem*. | Must | US-003 |
| FR-016 | Halaman Shop (`/Shop`) HARUS memungkinkan pengguna membeli item power-up (50:50, Tambah Waktu, 2x XP, Streak Freeze, dll.) memakai koin dan mencatat setiap transaksi `purchase`/`use` di tabel `shop_transactions`. | Must | US-004 |

### C. Kuis Interaktif, Audio Instan & Spinning Wheel

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-020 | Guru (dan Admin) HARUS dapat membuat kuis baru (`/Createquiz`) dalam mode `Latihan` atau `Ulangan`, mendukung soal Pilihan Ganda (4 opsi) dan Esai (pencocokan kata kunci `any`/`all`/`proportional`), dengan kode game unik 6 digit. | Must | US-005 |
| FR-021 | Arena kuis (`/Play/[code]`) HARUS memutar efek suara `correct.mp3` saat jawaban benar dan `wrong.mp3` **seketika tanpa jeda** saat jawaban salah (otomatis melewati jeda hening awal via Web Audio API `AudioBuffer`). | Must | US-004 |
| FR-022 | Fitur *Spinning Wheel* Power-Up pada sesi kuis HARUS memiliki durasi putaran tepat **5,0 detik** yang disinkronkan penuh dengan pemutaran audio `spinning-wheel.mp3`. | Must | US-004 |
| FR-023 | Setelah kuis selesai, sistem HARUS langsung menghitung skor, akurasi, XP, dan koin, menyimpannya ke `progress_records`, serta memperbarui data My Progress dan Achievement secara otomatis. | Must | US-004, US-010 |

### D. Ruang Kelas Digital, Penugasan & Batas Lampiran

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-030 | Guru HARUS dapat membuat kelas baru dengan kode unik 6 karakter, tema banner (`cyan`, `purple`, `emerald`, `amber`), mata pelajaran, dan jenjang; siswa dan rekan pengajar dapat bergabung via kode kelas. | Must | US-005 |
| FR-031 | Guru HARUS dapat membuat, mengedit, dan menghapus konten kelas bertipe `Materi`, `Tugas`, `Ulangan`, dan `Pengumuman`; siswa hanya dapat membuat `Pengumuman` di forum kelas. | Must | US-005 |
| FR-032 | Untuk konten bertipe `Ulangan`, guru HARUS dapat menautkan kuis mode `Ulangan` yang membatasi siswa mengerjakan tepat **1 kali**, mencatat nilai otomatis ke halaman Penilaian Guru, dan menyediakan tombol *Publikasikan / Sembunyikan Nilai*. | Must | US-005, US-010 |
| FR-033 | Guru HARUS dibatasi melampirkan maksimal **10 file** (masing-masing maks. 15 MB) pada setiap posting atau edit konten kelas (`teacherClassUploadOptions`). | Must | US-005 |
| FR-034 | Siswa HARUS dapat melampirkan file tugas **tanpa batasan jumlah file** (masing-masing maks. 15 MB, `studentSubmissionUploadOptions`), menambahkan catatan, membatalkan pengiriman sebelum diterima, dan mengirim ulang jika status `returned`. | Must | US-006 |
| FR-035 | Guru HARUS dapat melihat daftar seluruh siswa di kelas pada halaman `/Class/[id]/item/[contentId]/submissions`, memfilter status (`Semua`, `Mengumpulkan`, `Baru`, `Accepted`, `Returned`, `Belum`), memberi nilai 0–100 + feedback, serta bertukar komentar pribadi dengan masing-masing siswa. | Must | US-010 |

### E. Keamanan File Berisiko & Moderasi Konten Vulgar / Auto-Ban

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-040 | File bertipe berisiko teknis (`.exe`, `.bat`, `.cmd`, `.com`, `.msi`, `.dll`, `.ps1`, `.sh`, `.sa`, `.vbs`, `.scr`, `.html`, `.htm`, `.php`, `.jsp`, `.asp`, `.aspx`, `.js`, `.jar`, `.svg`, dll.) HARUS tetap dapat di-post oleh guru maupun dikirim oleh siswa. | Must | US-007 |
| FR-041 | Setiap file berisiko teknis HARUS memicu peringatan di semua tahap: popup peringatan saat memilih file, banner & badge kuning di daftar lampiran, dialog konfirmasi sebelum posting/kirim, kartu peringatan khusus saat dilihat, dan dialog konfirmasi sebelum diunduh. | Must | US-007 |
| FR-042 | Backend HARUS menyajikan file berisiko dari `/uploads/class/` dengan header HTTP `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`, dan `Content-Type: application/octet-stream` agar browser selalu mengunduh secara aman dan tidak pernah mengeksekusi kode di domain QuizRush. | Must | US-007 |
| FR-043 | Sistem HARUS memeriksa seluruh unggahan file, foto profil, judul/deskripsi konten kelas, catatan tugas, tautan, dan komentar menggunakan 3 lapis moderasi: (1) filter kata/frasa vulgar & minim pakaian (ID/EN + anti-leetspeak), (2) pemindaian metadata EXIF/XMP gambar, dan (3) analisis visual pixel (`sharp`) yang mencakup ketelanjangan penuh, wanita berbikini, dan pria bertelanjang dada/minim pakaian. | Must | US-008 |
| FR-044 | Apabila terdeteksi pelanggaran vulgar/minim pakaian, sistem HARUS langsung menolak permintaan (HTTP 403), segera menghapus file yang terlanjur mendarat di disk (`fs.unlinkSync`), menghapus file tersebut dari form frontend, dan menampilkan popup peringatan tanpa memicu overlay error dev Next.js. | Must | US-008 |
| FR-045 | Untuk peran `Teacher` dan `Student`, sistem HARUS mencatat pelanggaran vulgar di database dan menerapkan eskalasi auto-ban otomatis: pelanggaran 1–3 = peringatan; pelanggaran ke-4 (>3x) = **Auto-Ban 1 Bulan (30 hari)**; pelanggaran 3x lagi setelahnya (ke-5 & ke-6 peringatan, ke-7) = **Auto-Ban 1 Tahun (365 hari)**; pelanggaran lagi sesudahnya (ke-8) = **Auto-Ban Permanen**. | Must | US-008 |
| FR-046 | Saat akun terkena auto-ban, frontend HARUS segera menghapus token sesi (`clearToken()`), menampilkan popup durasi ban, dan mengarahkan pengguna ke `/Login`. Saat masa ban sementara (`bannedUntil`) telah lewat, sistem HARUS otomatis mencabut status ban saat login/validasi token tanpa menghapus riwayat `vulgarBanStage`. | Must | US-008 |

### F. Panel Admin Developer & Halaman Kredit

| ID | Kebutuhan Fungsional | Prioritas | Terkait Story |
|---|---|---|---|
| FR-050 | Akun `Admin Kausar` dan `Admin Sam` HARUS memiliki akses eksklusif ke `/Admin` (dilindungi `AdminGuard`) untuk melihat statistik global, menginspeksi akun siapa saja (dengan password selalu disamarkan `••••••••`), melihat riwayat peringatan vulgar & batas waktu ban, melakukan ban/unban, menghapus akun/kuis/kelas, dan melakukan reset website terproteksi. | Must | US-011 |
| FR-051 | Akun Admin Developer TIDAK BOLEH dapat di-ban oleh siapa pun maupun terkena auto-ban. | Must | US-011 |
| FR-052 | Seluruh pengguna selain Admin Developer (`Teacher` dan `Student`) HARUS melihat tombol `Kredit` di navbar (menggantikan `Admin Panel`) yang mengarah ke `/Credit` berisi profil developer Muhammad Kausar dan Samuel Georgiou beserta peran masing-masing tanpa label `SIB4A` maupun `Powered by Gemini AI`. | Must | US-011 |

---

## 12. Kebutuhan Bisnis (Business Requirements)

| ID | Kebutuhan Bisnis | Alasan Bisnis |
|---|---|---|
| BR-001 | Pengalaman belajar harus terpadu antara ruang kelas formal dan kuis gamifikasi dalam satu akun tunggal. | Mengurangi gesekan berpindah aplikasi sehingga retensi penggunaan guru dan siswa meningkat. |
| BR-002 | Keamanan ruang kelas harus melindungi pelajar dari konten vulgar/minim pakaian tanpa mengorbankan kegiatan praktikum komputer/IT. | Memastikan platform layak digunakan di lingkungan sekolah formal (SD–SMA) sekaligus perguruan tinggi teknik/informatika. |
| BR-003 | Nilai ulangan di dalam kelas harus dapat diaudit dan bebas kecurangan pengulangan tanpa izin. | Ulangan 1x pengerjaan dengan kontrol publikasi nilai menjaga kredibilitas evaluasi akademik guru. |
| BR-004 | Penghargaan gamifikasi (XP, Koin, Streak, Badge) harus 100% diperoleh dari partisipasi belajar nyata. | Menghapus tombol Redeem memastikan sistem papan skor dan pencapaian tetap adil dan bermakna. |
| BR-005 | Pengawasan dan pemulihan sistem harus dapat dilakukan pengembang secara mandiri melalui antarmuka web. | Menghemat waktu operasional perawatan tanpa ketergantungan akses langsung ke konsol database. |
| BR-006 | Privasi kredensial seluruh pengguna (siswa, guru, maupun admin) wajib dijaga tanpa pengecualian. | Membangun kepercayaan pengguna dan mematuhi praktik keamanan aplikasi modern. |

---

## 13. Aturan Bisnis & Logika Sistem (Business Rules & Logic)

### BR-R-1 — Aturan Batas & Keamanan Lampiran File

| Peran / Jenis File | Batas Jumlah File | Batas Ukuran per File | Kebijakan Sistem |
|---|---|---|---|
| Guru (`POST/PATCH /classes/:id/contents`) | Maksimal **10 file** | 15 MB | Diterima bila lolos moderasi vulgar; file berisiko diberi warning & header aman. |
| Siswa (`POST /classes/:id/contents/:contentId/submit`) | **Tanpa batas jumlah file** | 15 MB | Diterima bila lolos moderasi vulgar; file berisiko diberi warning & header aman. |
| Upload Avatar Galeri (`POST /auth/avatar/upload`) | 1 file gambar | 5 MB | Hanya PNG/JPG/JPEG/WEBP/GIF; tetap melewati moderasi anti-vulgar 3 lapis. |
| File Berisiko Teknis (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, `.svg`, dll.) | Mengikuti batas peran | 15 MB | **Tetap bisa diposting/dikirim**, wajib kena popup warning + konfirmasi + badge + unduhan paksa `attachment/nosniff/sandbox`. |
| Konten Vulgar / Minim Pakaian / Judul Mencurigakan | 0 (Ditolak total) | — | **Tidak bisa dikirim**, langsung dihapus dari disk, dicatat sebagai pelanggaran + eskalasi auto-ban. |

### BR-R-2 — Matriks Eskalasi Sanksi Moderasi Konten Vulgar

| Tahap (`vulgarBanStage`) | Pelanggaran ke- (Akumulasi) | `vulgarStageWarnings` | Tindakan Sistem | Status Akun | Masa Ban (`bannedUntil`) |
|---|---|---|---|---|---|
| 0 (Awal) | 1 | 1 / 3 | Blokir & hapus file + Popup Peringatan 1/3 | Aktif | — |
| 0 (Awal) | 2 | 2 / 3 | Blokir & hapus file + Popup Peringatan 2/3 | Aktif | — |
| 0 (Awal) | 3 | 3 / 3 | Blokir & hapus file + Popup Peringatan Terakhir 3/3 | Aktif | — |
| **0 → 1 (>3x)** | **4** | Reset ke 0 | **Auto-Ban 1 Bulan** + Auto-logout ke `/Login` | **Banned** | `now + 30 hari` |
| 1 (Pasca Ban 1 Bln) | 5 | 1 / 3 | Blokir & hapus file + Peringatan Lanjutan 1/3 | Aktif | — |
| 1 (Pasca Ban 1 Bln) | 6 | 2 / 3 | Blokir & hapus file + Peringatan Lanjutan 2/3 | Aktif | — |
| **1 → 2 (3x lagi)** | **7** | Reset ke 0 | **Auto-Ban 1 Tahun** + Auto-logout ke `/Login` | **Banned** | `now + 365 hari` |
| **2 → 3 (Ada lagi)** | **8** | Reset ke 0 | **Auto-Ban Permanen** + Auto-logout ke `/Login` | **Banned Permanen** | `NULL` (Permanen) |

### BR-R-3 — Aturan Penilaian, Tenggat & Ulangan Kelas
- Tugas yang melewati `dueDate`/`dueTime` otomatis tertutup bagi siswa jika `allowLateSubmission = false`; jika `true`, siswa tetap bisa mengirim dengan penanda `Terlambat`.
- Tugas berstatus `accepted` (sudah diterima & dinilai guru) terkunci dan tidak dapat dibatalkan maupun diubah oleh siswa.
- Tugas berstatus `returned` (dikembalikan guru dengan alasan wajib) membuka kembali tombol revisi bagi siswa.
- Konten `Ulangan` yang ditautkan ke Quiz Ulangan hanya boleh dikerjakan siswa **1 kali**; bila `publishGradeImmediately = false`, skor tetap masuk ke halaman Penilaian Guru tetapi disembunyikan dari siswa sampai guru menekan tombol **Publikasikan Nilai**.

### BR-R-4 — Aturan Gamifikasi, Streak & Tantangan Harian
- Klaim koin harian hanya dapat dilakukan sekali per tanggal lokal (`lastDailyClaimDate`).
- Tantangan Harian menghasilkan paket 10 soal acak deterministik berdasarkan kombinasi tanggal (`YYYY-MM-DD`) dan jenjang pengguna (`schoolLevel`); satu akun hanya bisa menyubmit 1 kali per hari (`@@unique([username, dateKey])`).
- Pembelian item Shop menggunakan transaksi atomik agar saldo koin tidak pernah menjadi negatif akibat klik ganda.

---

## 14. Proses Bisnis & Alur Kerja (Business Processes & Workflows)

Rancangan proses bisnis keseluruhan (*End-to-End Business Process*) QuizRush menghubungkan interaksi **Teacher**, **Student**, **Admin Developer**, dan **Sistem Otomatis** dalam lima fase utama yang saling berkesinambungan:

### 14.1 Lima Fase Bisnis Proses End-to-End QuizRush
1. **Fase 1 — Autentikasi, Pemilihan Peran & Daily Streak:** Pengguna membuka situs QuizRush, melakukan Login atau mendaftar (Sign Up) dengan memilih peran `Teacher` atau `Student` (sementara `Admin Kausar` dan `Admin Sam` masuk langsung ke peran `Admin`). Sistem memvalidasi bcrypt, memeriksa status ban (otomatis mencabut ban sementara jika `bannedUntil` sudah lewat), mencatat sesi per-restart, memeriksa *Daily Login Streak*, lalu mengarahkan pengguna ke Dashboard.
2. **Fase 2 — Persiapan Kelas & Distribusi Materi/Kuis (Alur Teacher):** Guru membuat kelas berdasarkan mata pelajaran dan jenjang pendidikan. Sistem menerbitkan Kode Kelas 6 karakter. Guru dapat menyusun kuis Latihan/Ulangan di *Quiz Builder* serta memposting Materi, Tugas, Ulangan (termasuk yang tertaut ke Quiz Ulangan 1x), atau Pengumuman di dalam kelas dengan lampiran hingga 10 file.
3. **Fase 3 — Partisipasi Kelas, Pengerjaan Kuis & Pengumpulan Tugas (Alur Student):** Siswa bergabung ke kelas melalui halaman `/Class` atau pintasan *Gabung Kelas* di Beranda. Siswa membaca materi, mengerjakan kuis dengan item *power-up* dan *Spinning Wheel* 5 detik ber-audio *zero-latency*, mengikuti Tantangan Harian acak, serta menyerahkan tugas tanpa batas jumlah file.
4. **Fase 4 — Mesin Gamifikasi, Keamanan Lampiran & Moderasi Otomatis (Sistem):** Setiap selesai kuis, sistem secara paralel memperbarui `progress_records`, mengevaluasi 16 lencana di `achievements`, menambahkan XP & koin, dan menyegarkan peringkat/statistik. Setiap unggahan file di kelas atau avatar diperiksa oleh *ModerationService* (blokir + hapus + eskalasi auto-ban jika vulgar/minim pakaian) dan *FileSafety* (peringatan + header aman jika file kode/eksekusi berisiko).
5. **Fase 5 — Evaluasi, Penilaian, Tata Kelola Admin & Tindak Lanjut:** Siswa meninjau hasil, pembahasan, dan grafik perkembangan di *My Progress*. Guru memantau pengumpulan di halaman Penilaian, memberi nilai 0–100 atau mengembalikan tugas untuk revisi, serta mengatur publikasi nilai ulangan. Admin Developer memantau keseluruhan kesehatan platform, meninjau riwayat moderasi, atau menindak akun bermasalah dari `/Admin`.

### 14.2 Matriks Keterlibatan Aktor

| Tahapan Proses | Peran Teacher | Peran Student | Peran Admin Developer | Peran Sistem (Otomatis) |
|---|---|---|---|---|
| 1. Autentikasi & Profil | Login, atur profil & avatar | Login/daftar, atur profil & avatar | Login akun khusus Developer | Validasi bcrypt/JWT, cek `bannedUntil`, hitung Daily Streak |
| 2. Persiapan Kelas & Kuis | Buat kelas, susun kuis, posting materi/tugas (maks. 10 file) | Gabung kelas lewat kode 6 karakter | Pantau/hapus kuis atau kelas bermasalah | Terbitkan kode kelas & kode game 6 digit unik |
| 3. Pelaksanaan & Pengumpulan | Distribusi tugas & ulangan 1x | Kerjakan kuis (+ power-up/wheel 5s), kirim tugas (tanpa batas file) | — | Auto-grading, Web Audio SFX, cek file berisiko & moderasi vulgar 3 lapis |
| 4. Gamifikasi & Sanksi | — | Klaim koin harian, Tantangan Harian, Shop, Achievement | Pantau status ban & peringatan vulgar | Update Progress, 16 Badge, XP/Koin, dan eksekusi Auto-Ban bertahap |
| 5. Evaluasi & Pemeliharaan | Nilai tugas (`accepted`/`returned`), publikasikan nilai ulangan | Tinjau nilai, pembahasan & grafik My Progress | Inspeksi akun (tanpa password), ban/unban, reset website | Simpan riwayat penilaian, komentar, dan laporan progres |

### 14.3 Diagram BPMN Alur Bisnis Proses Student

Diagram BPMN di bawah memetakan secara tegas pembagian tanggung jawab dalam satu *Pool* utama (`QUIZ RUSH - ALUR BISNIS PROSES STUDENT`) dengan dua *Swimlane*: **STUDENT** (jalur atas untuk interaksi antarmuka) dan **SISTEM (QUIZ RUSH)** (jalur bawah untuk otomatisasi backend). Elemen BPMN yang digunakan mencakup *Start Event*, *Task*, *Exclusive Gateway (X)* untuk keputusan *Daily Streak*, *Parallel Gateway (+)* untuk pembaruan serentak *My Progress*, *Achievement*, dan *Leaderboard*, serta *End Event*.

[[IMAGE:01_bpmn_student.png|Gambar 14.1 — Diagram BPMN Swimlane Alur Bisnis Proses Student & Sistem QuizRush]]

### 14.4 Flowchart Alur Utama 3 Peran Platform

[[IMAGE:02_alur_utama.png|Gambar 14.2 — Flowchart Alur Utama Interaksi Student, Teacher, dan Admin Developer pada QuizRush]]

### 14.5 Flowchart Keamanan Lampiran Kelas, Moderasi Vulgar & Auto-Ban Bertahap

Diagram berikut menjelaskan alur keputusan backend (`ModerationService` + `file-safety.ts`) yang membedakan secara tegas antara konten vulgar/minim pakaian (diblokir total + dihapus + auto-ban bertahap) dan file berisiko teknis seperti `.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html` (tetap bisa dikirim namun diberi peringatan berlapis & header unduhan aman).

[[IMAGE:07_alur_moderasi_autoban.png|Gambar 14.3 — Flowchart Keamanan Lampiran Kelas, Moderasi Anti-Vulgar 3 Lapis & Auto-Ban Bertahap]]

---

## 15. Perjalanan Pengguna (User Journey & User Flow)

### 15.1 Perjalanan Siswa (Student Journey)
1. **Masuk & Sapaan Awal:** Siswa membuka `/Login`, masuk memakai username/email, lalu tiba di `/Dashboard` melihat sapaan *Welcome back*, saldo koin, tombol klaim harian, banner promo 3 detik, dan pintasan *Kelas Saya*.
2. **Aktivitas Harian:** Siswa mengklaim bonus koin harian (+500 koin), lalu membuka *Tantangan Harian* untuk mengerjakan 10 soal acak harian sesuai jenjangnya.
3. **Belajar di Kelas:** Siswa mengeklik salah satu kelas di *Kelas Saya* (atau menekan *Gabung Kelas* untuk memasukkan kode baru), membuka Materi atau Tugas, mengunduh lampiran (dengan popup konfirmasi jika file bertanda peringatan keamanan), lalu mengunggah berapa pun jumlah file jawaban yang diperlukan dan menekan *Serahkan Tugas*.
4. **Bermain Kuis & Pantau Progres:** Siswa mencari kuis lewat kolom *Temukan quiz...* atau memasukkan kode game 6 digit, menggunakan power-up dari Shop dan *Spinning Wheel* 5 detik, lalu melihat kenaikan XP, akurasi, dan lencana baru di `/Progress` dan `/Achievement`.

### 15.2 Perjalanan Guru (Teacher Journey)
1. **Menyiapkan Kelas & Bank Kuis:** Guru membuat kelas di `/Class`, membagikan kode 6 karakter, dan menyusun soal Pilihan Ganda atau Esai di `/Createquiz` (baik untuk *Latihan* maupun *Ulangan*).
2. **Memposting Materi, Tugas & Ulangan:** Melalui modal *Buat Konten Baru*, guru memilih kategori, mengatur tanggal & jam tenggat, melampirkan tautan serta hingga 10 file. Jika melampirkan file kode (misal `.html` atau `.php`), guru menerima peringatan keamanan, mengonfirmasi *Tetap Posting*, dan materi tampil dengan kartu peringatan yang jelas bagi siswa.
3. **Menilai & Memantau Siswa:** Guru membuka halaman *Penilaian Siswa* (`/submissions`), menyaring siswa berdasarkan status pengumpulan, mengunduh file siswa secara aman, memberikan nilai 0–100 beserta catatan, mengembalikan tugas untuk revisi jika perlu, serta mengatur publikasi nilai ulangan.

### 15.3 Perjalanan Admin Developer (Admin Journey)
1. **Akses Control Center:** `Admin Kausar` atau `Admin Sam` login di `/Login` dan langsung melihat badge `<DEVELOPER>` serta tombol emas **Admin Panel** di navbar.
2. **Pengawasan & Moderasi:** Di `/Admin`, admin melihat ringkasan pengguna, kuis, kelas, dan akun yang sedang di-ban (sementara maupun permanen). Admin dapat menginspeksi detail akun mana saja (password tetap tersembunyi), meninjau jumlah peringatan vulgar (`vulgarWarningCount` & `vulgarBanStage`), mencabut atau menetapkan ban manual, menghapus kuis/kelas bermasalah, atau menjalankan reset website jika dibutuhkan.

---

## 16. Ikhtisar Arsitektur Sistem (System Architecture Overview)

QuizRush dibangun dengan arsitektur **decoupled client-server** dua lapis aplikasi ditambah satu lapis basis data relasional dan penyimpanan berkas lokal yang terlindungi:

1. **Lapis Frontend (`Next.js 16.4.6` — Port `3000`):** Menggunakan App Router dengan Turbopack, React 19, dan Tailwind CSS v4. Seluruh permintaan rute dilindungi oleh `proxy.ts` yang memverifikasi cookie sesi terhadap `SERVER_BOOT_ID` sambil mem-bypass aset statis `/avatars/*` dan `/sounds/*`. Permintaan berkas `/uploads/*` diteruskan lewat `next.config.ts` *rewrites* ke backend `:3001`. Komunikasi API terpusat pada `app/lib/api-client.ts` yang mengenali respons moderasi terstruktur (`ApiRequestError` + `isModerationError`) dan melakukan auto-logout saat akun terkena auto-ban.
2. **Lapis Backend (`NestJS 11` — Port `3001`):** Mengorganisasi logika bisnis ke dalam 10 modul terpisah (`AuthModule`, `AdminModule`, `ClassesModule`, `QuizzesModule`, `DailyChallengeModule`, `AchievementsModule`, `ShopModule`, `ProgressModule`, `ModerationModule`, dan `PrismaModule`). Validasi input memakai `ValidationPipe` global (`whitelist: true, transform: true`), otorisasi memakai `JwtAuthGuard` dan `AdminGuard`, sedangkan unggahan file dikelola `Multer` dengan pemisahan batas guru (maks. 10 file) vs siswa (tanpa batas jumlah file).
3. **Mesin Moderasi & Proteksi Aset Statis:** `ModerationService` (didaftarkan global via `ModerationModule`) menggunakan pustaka `sharp` v0.35.6 untuk mendekode pixel gambar secara *in-process* (<15 ms per gambar) serta menjalankan analisis warna kulit multi-ruang dan deteksi torso/bikini/minim pakaian. Untuk aset statis di `src/main.ts`, setiap berkas berisiko teknis di dalam `/uploads/class/` dipaksa membawa header `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`, dan `Content-Type: application/octet-stream`.
4. **Lapis Data & Penyimpanan (`PostgreSQL 16` + Disk Lokal):** Dikelola oleh Prisma Client v6.19.3 dengan 12 tabel relasional dan 7 migrasi yang sinkron. Berkas unggahan dipisahkan ke direktori `/uploads/avatars/` dan `/uploads/class/`.

[[IMAGE:03_arsitektur_sistem.png|Gambar 16.1 — Diagram Arsitektur Sistem Full-Stack QuizRush (Frontend, Backend, Moderasi & Penyimpanan)]]


---

## 17. Kebutuhan Data (Data Requirements)

### 17.1 Entitas Data Utama

| Entitas / Tabel | Tujuan Penyimpanan | Perkiraan Volume | Retensi |
|---|---|---|---|
| `users` | Identitas pengguna, peran, jenjang, avatar, koin, status ban, masa `bannedUntil`, dan riwayat moderasi vulgar | Ribuan akun | Selama akun aktif / hingga dihapus Admin |
| `quizzes` & `quiz_questions` | Paket kuis Latihan/Ulangan, kode game 6 digit, pengaturan sesi, serta soal PG dan Esai | Ratusan–ribuan kuis | Permanen hingga dihapus pembuat/Admin |
| `classes` & `class_students` | Ruang kelas per mapel, kode kelas 6 karakter, tema banner, dan keanggotaan siswa | Ratusan kelas | Permanen hingga dihapus / reset |
| `class_contents` & `class_submissions` | Materi, Tugas, Ulangan, Pengumuman, lampiran JSON (+ flag `isRisky`), nilai, feedback, komentar kelas & pribadi | Ribuan konten & tugas | Permanen per tahun ajaran |
| `achievements` & `shop_transactions` | XP tambahan, streak, tanggal aktif, klaim harian, inventaris power-up, dan riwayat pembelian/pemakaian item | 1 baris/user + log transaksi | Permanen |
| `progress_records` | Riwayat skor, akurasi, durasi, dan poin setiap sesi pengerjaan kuis | Puluhan ribu sesi | Permanen untuk grafik progres |
| `daily_challenge_attempts` | Riwayat pengerjaan Tantangan Harian acak (`unique(username, dateKey)`) dan pembahasan soal | Maks. 1 baris/user/hari | Permanen |
| `password_reset_tokens` | Token pemulihan kata sandi sekali pakai (kedaluwarsa 30 menit) | Sementara (rendah) | Dihapus otomatis setelah dipakai/kedaluwarsa |

### 17.2 Klasifikasi & Proteksi Data

| Jenis Data | Klasifikasi | Penanganan & Perlindungan |
|---|---|---|
| Kata sandi (`users.password`) | Rahasia Tinggi (*Restricted*) | Hash satu arah `bcrypt` (cost 10); tidak pernah dikembalikan oleh API mana pun termasuk `/admin/*`. |
| Email, username, nama lengkap, avatar | Pribadi (*Personal / PII*) | Hanya diakses lewat sesi terautentikasi JWT; foto galeri dibatasi 5 MB dan dipindai anti-vulgar. |
| Riwayat peringatan vulgar & `bannedUntil` | Internal Moderasi | Hanya ditampilkan kepada Admin Developer di `/Admin` dan pengguna yang bersangkutan saat terkena sanksi. |
| File lampiran kelas & tugas | Operasional Kelas | Hanya anggota kelas (guru/siswa terdaftar) yang dapat mengakses detail kelas; file berisiko dipaksa *download* dengan header keamanan. |
| Skor, XP, koin, lencana, progres | Akademik & Gamifikasi | Nilai ulangan kelas dapat disembunyikan sementara dari siswa sampai guru mengaktifkan publikasi nilai. |

---

## 18. Skema Basis Data & Entity Relationship Diagram (ERD)

Skema basis data QuizRush dikelola sepenuhnya menggunakan **Prisma ORM v6.19.3** pada **PostgreSQL 16** (`quizrush_db`) dengan total **12 tabel aktif** dan **7 migrasi** hingga migrasi terbaru `20261211135048_add_vulgar_moderation_autoban`. Dibandingkan rancangan ERD konseptual awal (7 tabel), implementasi aktual telah berkembang mencakup tabel khusus konten kelas (`class_contents`), pengumpulan tugas (`class_submissions`), transaksi toko (`shop_transactions`), riwayat tantangan harian (`daily_challenge_attempts`), token reset password (`password_reset_tokens`), serta kolom moderasi & ban otomatis pada `users`.

[[IMAGE:04_erd_quizrush.png|Gambar 18.1 — Entity Relationship Diagram (ERD) 12 Tabel Aktual PostgreSQL / Prisma QuizRush]]

### Ringkasan Relasi Kunci Antar Tabel
1. **`users` → `classes` (1:N):** Satu guru (`Teacher`) dapat mengelola banyak kelas melalui `teacherUsername`.
2. **`classes` ↔ `users` via `class_students` (N:M):** Banyak siswa dapat bergabung ke banyak kelas dengan batas unik `(classId, studentUsername)`.
3. **`classes` → `class_contents` (1:N) & `quizzes` → `class_contents` (0..N):** Setiap kelas memiliki banyak Materi, Tugas, Ulangan, dan Pengumuman; konten Ulangan dapat menautkan `linkedQuizCode` ke tabel `quizzes`.
4. **`class_contents` → `class_submissions` (1:N):** Setiap siswa memiliki maksimal satu baris pengumpulan aktif per tugas/ulangan (`@@unique([contentId, studentUsername])`), dengan kolom `files[]` yang tidak dibatasi jumlahnya untuk siswa.
5. **`users` → `achievements` (1:1) → `shop_transactions` (1:N):** Setiap pengguna memiliki tepat satu catatan gamifikasi (`achievements`) yang terhubung ke seluruh riwayat pembelian dan penggunaan item di `shop_transactions`.
6. **`users` & `quizzes` → `progress_records` (1:N):** Setiap pengerjaan kuis dicatat sebagai satu baris rekam progres lengkap untuk grafik *My Progress* dan perhitungan akurasi di Dashboard.
7. **`users` → `daily_challenge_attempts` (1:N):** Mencatat satu percobaan Tantangan Harian per pengguna per tanggal (`@@unique([username, dateKey])`).

---

## 19. Validasi Data & Batasan (Data Validation & Constraints)

| Input / Field | Aturan Validasi & Constraint | Respons jika Melanggar |
|---|---|---|
| `username` & `email` | Unik (*case-insensitive*), tidak kosong saat registrasi; `username` permanen setelah dibuat. | HTTP 400 (`Username/Email sudah digunakan!`). |
| `role` saat Sign Up | Hanya `Teacher` atau `Student`; `Admin` dilarang pada pendaftaran publik. | HTTP 403 (`Akun Admin Developer tidak dapat dibuat melalui registrasi publik`). |
| `gameCode` (Quiz) & `code` (Class) | Tepat 6 karakter alfanumerik unik di database (`@unique`). | Generator otomatis mengulang hingga unik. |
| Lampiran Konten Guru | Maksimal **10 file**, masing-masing maks. **15 MB**. | HTTP 400 (`Maksimal 10 file lampiran`). |
| Lampiran Tugas Siswa | **Tanpa batas jumlah file**, masing-masing maks. **15 MB**, minimal 1 file saat submit tugas upload. | HTTP 400 jika 0 file atau file >15 MB. |
| Upload Avatar Galeri | Format PNG/JPG/JPEG/WEBP/GIF, ukuran maks. **5 MB**. | HTTP 400 jika format tidak valid atau >5 MB. |
| Penilaian Tugas Guru | `grade` bilangan bulat `0–100`; `status` hanya `accepted` atau `returned`; alasan wajib saat `returned`. | HTTP 400 / Popup warning frontend. |
| Moderasi Konten Vulgar | Berlaku pada nama file, teks konten/catatan/komentar, metadata gambar, dan analisis visual `sharp`. | HTTP 403 (`VULGAR_CONTENT_WARNING` / `ACCOUNT_AUTO_BANNED`), file langsung dihapus dari disk. |
| Validasi DTO Global | `ValidationPipe({ whitelist: true, transform: true })` di NestJS `main.ts`. | Field asing dibuang otomatis; tipe tidak cocok ditolak HTTP 400. |

---

## 20. Spesifikasi API (API Specifications)

Seluruh endpoint backend berjalan di `http://localhost:3001` dengan autentikasi `Authorization: Bearer <JWT>` (kecuali endpoint publik `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/auth/reset-password`, dan `/auth/developers`).

### 20.1 Format Error Moderasi & Standar Respons
- **Sukses (200/201):** Mengembalikan objek JSON berisi `message` serta data entitas terkait (plus `hasSecurityWarning: boolean` dan `warnings: string[]` pada endpoint upload kelas bila terdapat file berisiko teknis).
- **Error Moderasi Vulgar (403):** Mengembalikan `{ statusCode: 403, error, code: "VULGAR_CONTENT_WARNING" | "ACCOUNT_AUTO_BANNED", message, moderation: { blocked, reasons, flaggedFiles, banned, banDurationLabel, bannedUntil, totalWarnings, warningsInStage, stageLimit, banStage } }`.

### 20.2 Inventaris Endpoint REST Utama

| Modul | Method & Endpoint | Autentikasi / Peran | Fungsi Utama |
|---|---|---|---|
| **Auth** | `POST /auth/login`, `POST /auth/signup` | Publik | Login (termasuk cek/auto-unban `bannedUntil`) & registrasi Teacher/Student. |
| **Auth** | `GET /auth/me`, `PATCH /auth/me` | JWT | Ambil profil tersinkron & ubah nama/jenjang (sinkron ke kelas, kuis, submission). |
| **Auth** | `PATCH /auth/avatar`, `POST /auth/avatar/upload` | JWT | Pilih 1 dari 12 avatar maskot SVG atau upload foto galeri (maks. 5 MB + cek anti-vulgar). |
| **Auth** | `GET /auth/developers` | Publik | Mengambil profil publik 2 Admin Developer untuk halaman `/Credit`. |
| **Auth** | `POST /auth/forgot-password`, `POST /auth/reset-password` | Publik | Pembuatan token reset 30 menit & penggantian kata sandi. |
| **Classes** | `GET /classes`, `POST /classes`, `POST /classes/join`, `GET /classes/:id` | JWT (`POST` khusus Teacher) | Daftar kelas, buat kelas, gabung via kode 6 karakter, dan detail kelas lengkap. |
| **Classes** | `POST /classes/:id/contents`, `PATCH /classes/:id/contents/:contentId`, `DELETE /classes/:id/contents/:contentId` | JWT (Materi/Tugas/Ulangan khusus Teacher) | CRUD konten kelas (maks. 10 file guru), cek file berisiko + moderasi anti-vulgar 3 lapis. |
| **Classes** | `POST /classes/:id/contents/:contentId/submit`, `POST .../unsubmit`, `POST .../submit-quiz` | JWT (Student) | Kirim tugas **tanpa batas jumlah file** (+ cek file berisiko & anti-vulgar), batalkan pengiriman, dan submit Ulangan 1x otomatis. |
| **Classes** | `PATCH /classes/:id/contents/:contentId/grade` | JWT (Teacher) | Terima & beri nilai 0–100 (`accepted`) atau kembalikan revisi (`returned`). |
| **Classes** | `POST .../comments`, `POST .../private-comment` | JWT (Anggota Kelas) | Komentar kelas publik & komentar pribadi guru-siswa (keduanya melewati moderasi teks anti-vulgar). |
| **Quizzes** | `GET /quizzes`, `GET /quizzes/:code`, `POST /quizzes`, `PATCH /quizzes/:id`, `DELETE /quizzes/:id` | JWT | Pencarian universal semua kuis, ambil soal via kode 6 digit, buat/ubah/hapus kuis Latihan & Ulangan. |
| **Daily Challenge** | `GET /daily-challenge/today`, `POST /daily-challenge/submit` | JWT | Ambil 10 soal acak deterministik harian sesuai jenjang & kirim jawaban 1x/hari. |
| **Progress** | `GET /progress/:username`, `POST /progress` | JWT | Ambil statistik progres/riwayat kuis & catat hasil sesi bermain baru. |
| **Achievements** | `GET /achievements/:username`, `POST /achievements/track`, `POST /achievements/claim` | JWT | Ambil progres 16 lencana, catat aktivitas belajar, dan klaim hadiah tantangan. |
| **Shop** | `GET /shop/catalog`, `POST /shop/purchase`, `POST /shop/use`, `POST /shop/daily-claim` | JWT | Katalog power-up, pembelian koin atomik, pemakaian item di kuis, dan klaim +500 koin harian. |
| **Admin** | `GET /admin/overview`, `GET /admin/users`, `GET /admin/users/:username` | JWT + `AdminGuard` | Statistik global, daftar pengguna + status ban/peringatan vulgar, dan inspeksi detail tanpa password. |
| **Admin** | `PATCH /admin/users/:username/ban`, `DELETE /admin/users/:username`, `DELETE /admin/quizzes/:id`, `DELETE /admin/classes/:id`, `POST /admin/reset-website` | JWT + `AdminGuard` | Ban/unban akun, hapus akun/kuis/kelas, serta reset data website (dengan pelestarian akun Admin Developer). |

---

## 21. Integrasi Layanan & Pustaka Eksternal (Third-Party & Library Integrations)

| Pustaka / Layanan | Peran dalam Sistem | Lokasi Pemakaian | Penanganan Kegagalan |
|---|---|---|---|
| **PostgreSQL 16 + Prisma Client** | Penyimpanan data relasional utama & transaksi atomik | Seluruh service di `my-Quiz-R/src/` | Kegagalan transaksi melakukan *rollback* otomatis agar tidak ada data parsial. |
| **Sharp v0.35.6** | Dekode gambar kecepatan tinggi (JPEG, PNG, WebP, GIF, AVIF, TIFF) untuk analisis visual anti-vulgar/minim pakaian | `my-Quiz-R/src/moderation/moderation.service.ts` | Jika file bukan gambar valid yang bisa didekode, sistem tetap mengandalkan filter nama file & metadata tanpa membuat server crash. |
| **Multer (`@nestjs/platform-express`)** | Penanganan *multipart/form-data* untuk lampiran guru, siswa, dan avatar | `classes.controller.ts` & `auth.controller.ts` | File melebihi batas 15 MB (kelas) atau 5 MB (avatar) langsung ditolak; file yang gagal moderasi langsung di-`unlinkSync`. |
| **Web Audio API (Browser Native)** | Pemutaran efek suara kuis tanpa jeda (`correct.mp3`, `wrong.mp3`, `spinning-wheel.mp3`) | `app/lib/quiz-sounds.ts` | Fallback otomatis ke `HTMLAudioElement` dan fallback offset 1,8 detik untuk `wrong.mp3` bila browser membatasi `AudioContext`. |
| **Lucide React & Tailwind CSS v4** | Ikonografi vektor konsisten & sistem tema Dark Cosmic Neon | Seluruh komponen di `app/` | — |

---

## 22. Kebutuhan UI/UX (UI/UX Requirements)

1. **Identitas Visual Dark Cosmic Neon:** Latar belakang gelap biru malam (`#0b1026` & `#151c36`), aksen neon *cyan* (`#00c3ff`), ungu kosmik (`#8b5cf6`), zamrud (`#10b981`) untuk status berhasil/aktif, kuning amber (`#f59e0b`) untuk **Peringatan Keamanan File Berisiko**, dan merah mawar (`#f43f5e`) untuk **Blokir Konten Vulgar & Status Banned**.
2. **Custom Scrollbar Sesuai Tema:** Bilah gulir (*scrollbar*) browser dikustomisasi bergaya ramping dengan warna gradasi gelap-neon sehingga menyatu dengan tema web dan tidak tampil putih polos bawaan sistem operasi.
3. **Kejelasan Hierarki & Responsivitas:** Tata letak Dashboard dirancang ringkas dan mudah dipahami—kolom kiri memuat Promo Slider 3 detik efek swipe, Kuis Pilihan, dan Tantangan Harian, sedangkan kolom kanan memuat kartu *Statistik & Profil* yang simetris di atas dan *Kelas Saya* (+ tombol pop-up *Gabung Kelas*) di bawah.
4. **Umpan Balik Non-Destruktif & Popup Terpusat (`PopupProvider`):** Seluruh konfirmasi, notifikasi sukses, peringatan file berisiko, peringatan konten vulgar (`1/3`, `2/3`, `3/3`), dan pemberitahuan auto-ban menggunakan modal terpadu `QuizRushPopup` tanpa pernah memunculkan *alert* bawaan browser maupun overlay error merah Next.js.
5. **Konsistensi Navigasi Berdasarkan Peran:** Navbar menampilkan kolom pencarian kuis universal, menu *Beranda*, *Achievement*, *My Progress*, *Kelas*, tombol khusus peran (**Admin Panel** untuk `Admin Kausar`/`Admin Sam`, atau **Kredit** untuk `Teacher`/`Student`), tombol **+ Buat Quiz**, dan tombol **Keluar**.

---

## 23. Arsitektur Informasi & Peta Situs (Information Architecture & Sitemap)

Struktur navigasi QuizRush diorganisasikan menjadi **empat cabang fungsional utama** di bawah titik masuk aplikasi (`/` yang selalu mengarahkan pengguna tanpa sesi aktif ke `/Login`), yakni: (1) **Autentikasi**, (2) **Menu Utama Pengguna**, (3) **Ruang Kelas & Arena Kuis**, serta (4) **Navigasi Khusus Peran & Pengaturan**.

[[IMAGE:05_sitemap_quizrush.png|Gambar 23.1 — Site Map & Arsitektur Informasi Aplikasi Web QuizRush]]

---

## 24. Spesifikasi Layar & Tangkapan Layar Asli Website (Screen Specifications & Live UI)

Seluruh gambar tampilan pada bagian ini diambil **secara langsung dari website QuizRush yang berjalan** (`http://localhost:3000`) sehingga mewakili bentuk antarmuka, warna tema, tata letak, dan perilaku sistem yang sesungguhnya.

### 24.1 Halaman Masuk (Login Page — `/Login`)
- **Tujuan:** Gerbang autentikasi tunggal untuk seluruh peran (`Student`, `Teacher`, dan `Admin Developer`).
- **Elemen Utama:** Logo burung hantu QuizRush di atas kartu putih bercahaya neon *cyan*, judul *Welcome Back*, input *Email Address / Username* dan *Password*, tautan *Forget password?*, tombol *Login*, serta tautan pendaftaran *Sign Up*.
- **Perilaku Khusus:** Jika akun sedang diblokir sementara atau permanen (akibat ban manual Admin maupun auto-ban vulgar), pesan penolakan menampilkan alasan serta tanggal berakhirnya masa ban.

[[IMAGE:ui_login_live.jpg|Gambar 24.1 — Tangkapan Layar Asli Halaman Login QuizRush (/Login)]]

### 24.2 Halaman Beranda Utama (Dashboard — `/Dashboard`)
- **Tujuan:** Pusat aktivitas belajar, pencarian kuis, pemantauan statistik pribadi, dan pintasan masuk kelas.
- **Elemen Utama:**
  - Navbar atas lengkap dengan kolom pencarian *Temukan quiz...*, navigasi utama, tombol **Admin Panel** (atau **Kredit** untuk non-admin), dan **+ Buat Quiz**.
  - Header *Welcome back, [NAMA]* beserta badge `<DEVELOPER>` (khusus Admin) dan input cepat kode game 6 digit.
  - Banner promo QuizRush 4 slide yang berganti otomatis tiap 3 detik dengan efek transisi *swipe*, diikuti daftar *Kuis Pilihan* (tab Rekomendasi, Quiz Guru, Semua) dan panel *Tantangan Harian* (10 soal acak tiap hari).
  - Kolom kanan atas: kartu **Statistik & Profil** simetris dengan cincin *Saldo Koin Shop* di tengah, dikelilingi kartu *Total XP*, *Akurasi*, *Streak*, *Selesai*, tombol **Klaim +500 Koin Harian**, dan ringkasan jumlah kuis.
  - Kolom kanan bawah: kartu **Kelas Saya** ringkas dengan tombol **+ Gabung Kelas** yang membuka modal pop-up kode kelas.

[[IMAGE:ui_dashboard_live.png|Gambar 24.2 — Tangkapan Layar Asli Halaman Dashboard Utama QuizRush (/Dashboard)]]

### 24.3 Halaman Daftar Kelas (Class Management — `/Class`)
- **Tujuan:** Menampilkan seluruh kelas yang diajar (sebagai Pengajar) maupun diikuti (sebagai Siswa) dengan visual kartu modern ala ruang kelas digital.
- **Elemen Utama:** Kartu kelas ber-banner gradien (`emerald`, `purple`, `cyan`, `amber`), lencana jenjang & peran (*Pengajar*/*Siswa*), avatar pengajar yang tersinkron, kotak **Kode Kelas** 6 karakter dengan tombol salin cepat, jumlah siswa tergabung, serta tautan langsung **Masuk Kelas →**.

### 24.4 Halaman Detail Tugas Kelas, Peringatan File Berisiko & Pengumpulan Siswa (`/Class/[id]/item/[contentId]`)
- **Tujuan:** Menampilkan rincian Materi/Tugas/Ulangan, lampiran guru beserta tanda peringatan keamanan bila ada file berisiko, komentar kelas, komentar pribadi, dan panel **Tugas Anda** di sisi kanan bagi siswa.
- **Elemen Utama yang Terlihat pada Web Aktif:**
  - Banner peringatan kuning **Peringatan Keamanan: 1 lampiran berpotensi berbahaya** yang menjelaskan bahwa file tipe `.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll. tetap bisa diunduh namun harus diperiksa keamanannya sebelum dijalankan.
  - Kartu lampiran berisiko (`web haram.html`) dengan ikon segitiga peringatan, badge **PERINGATAN KEAMANAN .HTML**, keterangan jenis risiko, dan tombol unduh aman (memicu popup konfirmasi sebelum mengunduh).
  - Panel kanan **Tugas Anda** untuk siswa dengan catatan pengumpulan, tombol **+ Tambah file** (sekarang tanpa batasan `/10` sehingga siswa bebas mengunggah banyak file), dan tombol **Serahkan Tugas**.

[[IMAGE:ui_class_assignment_live.jpg|Gambar 24.3 — Tangkapan Layar Asli Halaman Detail Tugas Kelas dengan Peringatan Keamanan Lampiran HTML]]

### 24.5 Ringkasan Layar Tambahan dalam Ekosistem
- **Halaman Arena Kuis (`/Play/[code]`):** Tampilan soal PG/Esai, timer per soal, efek suara instan *zero-latency*, tombol power-up, dan overlay *Spinning Wheel* berdurasi tepat 5,0 detik.
- **Halaman Penilaian Pengumpulan Guru (`/Class/[id]/item/[contentId]/submissions`):** Tata letak *Master-Detail* dengan filter status siswa, tampilan lampiran siswa lengkap dengan peringatan keamanan untuk file berisiko, input nilai 0–100 + feedback, tombol *Kembalikan (Returned)* / *Terima & Nilai*, dan tombol *Publikasikan/Sembunyikan Nilai Ulangan*.
- **Halaman My Progress (`/Progress`), Achievement (`/Achievement`), Shop (`/Shop`), Account (`/Account`), Admin (`/Admin`), dan Credit (`/Credit`):** Seluruhnya mengikuti tema Dark Cosmic Neon dengan sinkronisasi avatar dan profil secara waktu nyata.

---

## 25. Matriks Peran & Hak Akses (Roles & Permissions Matrix — RBAC)

| Kemampuan / Fitur | `Student` | `Teacher` | `Admin` (`Admin Kausar` & `Admin Sam`) | Mekanisme Pengaman |
|---|---|---|---|---|
| Login, Logout, Reset Password, Edit Profil & Avatar | ✓ | ✓ | ✓ | `JwtAuthGuard` + `proxy.ts` |
| Mengerjakan Kuis, Tantangan Harian, Shop, Progress, Achievement | ✓ | ✓ | ✓ | `JwtAuthGuard` |
| Membuat & Mengelola Kuis (`Latihan` / `Ulangan`) | — | ✓ | ✓ | Cek peran & kepemilikan `authorUsername` |
| Membuat Kelas Baru & Memposting Materi/Tugas/Ulangan (maks. 10 file) | — | ✓ | — (via Teacher) / Hapus di Admin | Cek `role === 'Teacher'` & `teacherUsername` |
| Bergabung ke Kelas & Memposting Pengumuman di Forum | ✓ | ✓ | — | `assertClassMember` |
| Mengumpulkan Tugas Siswa (**tanpa batas jumlah file**) | ✓ | — (tidak di kelas sendiri) | — | Cek anggota non-pengajar + tenggat |
| Menilai Tugas Siswa (`accepted`/`returned`) & Publikasi Nilai Ulangan | — | ✓ (di kelas sendiri) | — | Cek `teacherUsername` |
| Mengirim File Berisiko (`.exe`, `.bat`, `.sh`, `.php`, `.html`) dengan Warning | ✓ (tanpa batas jumlah) | ✓ (maks. 10 file) | — | `file-safety.ts` + header `attachment/nosniff/sandbox` |
| Terkena Pemblokiran Konten Vulgar & Auto-Ban Bertahap | ✓ (Blokir + Auto-Ban) | ✓ (Blokir + Auto-Ban) | Blokir file saja (bebas auto-ban) | `ModerationService` |
| Melihat Tombol `Kredit` & Halaman `/Credit` | ✓ | ✓ | — (diganti `Admin Panel`) | Kondisi `role !== 'Admin'` di navbar |
| Akses `/Admin`: Inspeksi Akun (tanpa password), Ban/Unban, Hapus Data, Reset Web | — | — | ✓ | `AdminGuard` |

---

## 26. Kebutuhan Non-Fungsional (Non-Functional Requirements — NFR)

| ID | Kategori | Kebutuhan Non-Fungsional | Target Terukur |
|---|---|---|---|
| NFR-001 | Performa API | Waktu respons endpoint utama (Dashboard, Kelas, Pencarian Kuis) | ≤ 300 ms p95 pada lingkungan lokal |
| NFR-002 | Performa Moderasi Visual | Waktu dekode & analisis gambar via `sharp` (resize 160×160 in-process) | ≤ 100 ms per gambar |
| NFR-003 | Latensi Audio Kuis | Waktu respon pemutaran `correct.mp3` & `wrong.mp3` sejak klik jawaban | ≤ 20 ms via Web Audio API `AudioBuffer` |
| NFR-004 | Integritas Data | Penyimpanan skor, transaksi koin Shop, dan eskalasi ban | Transaksi atomik Prisma; 0 saldo negatif |
| NFR-005 | Keamanan Unduhan | Pencegahan eksekusi skrip (Stored XSS) dari file unggahan `.html`/`.svg`/`.php` | 100% header `attachment`, `nosniff`, `sandbox` |
| NFR-006 | Keamanan Sesi | Pembersihan sesi otomatis saat server Next.js di-restart | Validasi cookie vs `SERVER_BOOT_ID` di `proxy.ts` |
| NFR-007 | Kebersihan Penyimpanan | File yang ditolak moderasi vulgar tidak boleh tertinggal di server | 0 file vulgar tersisa di disk (`fs.unlinkSync`) |
| NFR-008 | Kualitas Kode | Bebas error kompilasi & aturan lint | 0 error `tsc`, 0 error/warning `eslint`, `next build` & `nest build` sukses |

### 26.1 Pencegahan Race Condition & Integritas Transaksi

| Skenario Konkurensi | Perlindungan yang Diterapkan | Status |
|---|---|---|
| Submit Tantangan Harian ganda di hari yang sama | Constraint unik database `@@unique([username, dateKey])` di `daily_challenge_attempts` | Aktif |
| Siswa mengirim ulang tugas bersamaan atau ganda | Constraint unik `@@unique([contentId, studentUsername])` + `upsert` atomik di `class_submissions` | Aktif |
| Pembelian item Shop ganda agar saldo tidak minus | Pengecekan saldo + pengurangan koin + update inventaris + catat transaksi dalam `$transaction` | Aktif |
| Perubahan nama profil bersamaan dengan pemuatan kelas/kuis | Sinkronisasi lintas tabel (`users`, `classes`, `quizzes`, `class_submissions`) dalam `$transaction` | Aktif |
| Unggah file vulgar lalu terjadi error di tengah jalan | Pembersihan file (`cleanupUploadedFiles`) sebelum melempar exception pada seluruh cabang error | Aktif |

---

## 27. Kebutuhan Keamanan (Security Requirements)

1. **Perlindungan Stored XSS & Eksekusi File Unggahan:** Meskipun file `.html`, `.htm`, `.svg`, `.php`, `.js`, `.exe`, `.bat`, `.sh`, `.sa`, dll. diizinkan diunggah ke kelas demi kebutuhan pembelajaran, `main.ts` memeriksa `resolvedPath.startsWith(classUploadsPrefix) && isRiskyFilename(resolvedPath)` dan memaksa header `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`, serta `Content-Type: application/octet-stream`. Selain itu, frontend menonaktifkan pratinjau `<img>` langsung untuk file berisiko seperti `.svg`.
2. **Pencegahan Penyalahgunaan Konten Vulgar & Minim Pakaian:** Moderasi 3 lapis di backend bersifat *authoritative* (tidak bisa dilewati meski pengguna memanipulasi frontend/Postman), mencakup nama file, metadata EXIF/XMP, teks konten/komentar, dan analisis pixel gambar (`sharp`) hingga kategori bikini & bertelanjang dada.
3. **Perlindungan Kredensial & Akses Admin:** Kata sandi di-hash dengan `bcrypt` (10 salt rounds), tidak pernah diseleksi ke respons JSON, dan rute `/admin/*` dikunci ketat oleh `JwtAuthGuard` + `AdminGuard`.
4. **Sanitasi Nama File & Path Traversal:** Seluruh nama file unggahan disaring dengan `path.basename` dan regex `[^a-zA-Z0-9._-]` sebelum disimpan ke disk sehingga mustahil menimpa direktori sistem.
5. **Isolasi Sesi & Validasi Masukan:** Token JWT disimpan di `sessionStorage` + session cookie terikat `SERVER_BOOT_ID`, CORS dibatasi ke origin frontend yang sah (`localhost:3000` / `127.0.0.1:3000` / `FRONTEND_URL`), dan seluruh DTO melewati `ValidationPipe` ketat.

---

## 28. Privasi & Kepatuhan (Privacy & Compliance Requirements)

- **Privasi Kata Sandi Mutlak:** Bahkan di Panel Admin Developer (`/Admin`), kolom kata sandi hanya menampilkan penanda teks `•••••••• (Disembunyikan demi privasi)`.
- **Minimasi Data Pribadi:** QuizRush hanya mengumpulkan data minimal yang dibutuhkan untuk pembelajaran (nama tampilan, username, email opsional, peran, jenjang, dan avatar).
- **Kerahasiaan Komentar Pribadi & Nilai:** Komentar pribadi antara guru dan satu siswa hanya dapat dibaca oleh guru pengampu kelas dan siswa yang bersangkutan; nilai ulangan yang belum dipublikasikan otomatis disembunyikan dari respons API siswa (`hideUnpublishedExamGrade`).
- **Pembersihan Berkas Otomatis:** Saat konten kelas dihapus oleh guru/admin atau avatar diganti, berkas lama di `/uploads/` ikut dihapus dari disk agar tidak meninggalkan jejak file yatim.

---

## 29. Autentikasi & Otorisasi (Authentication & Authorization)

1. **Alur Masuk:** `POST /auth/login` menerima `identifier` (username atau email) dan `password`. Jika password valid, sistem memeriksa `isBanned`:
   - Bila `isBanned = true` dan `bannedUntil` sudah lewat (`now >= bannedUntil`), sistem **otomatis mencabut ban** di database (`isBanned = false, banReason = null, bannedAt = null, bannedUntil = null`) sambil tetap mempertahankan `vulgarWarningCount` dan `vulgarBanStage`, lalu mengizinkan login.
   - Bila masih aktif di-ban, login ditolak HTTP 403 dengan menampilkan alasan dan batas waktu ban (atau keterangan permanen).
2. **Validasi Setiap Permintaan (`JwtStrategy`):** Setiap permintaan ber-JWT kembali memeriksa database untuk memastikan akun masih ada dan tidak baru saja di-ban (baik oleh Admin maupun auto-ban vulgar).
3. **Penjaga Rute Frontend (`proxy.ts`):** Rute selain `/Login*` wajib memiliki cookie `quizrush_session` yang cocok dengan `SERVER_BOOT_ID`. Aset statis `/avatars/`, `/sounds/`, gambar, dan font dikecualikan agar tidak teralihkan ke halaman login.

---

## 30. Kebutuhan Notifikasi & Umpan Balik (Notification & Feedback Requirements)

| Peristiwa Sistem | Jenis Umpan Balik UI | Target Pengguna | Perilaku |
|---|---|---|---|
| Memilih file berisiko (`.exe`, `.bat`, `.sh`, `.php`, `.html`) | Popup Warning + Banner Amber + Badge | Guru & Siswa | File tetap masuk daftar, tetapi ditandai peringatan sebelum dikirim. |
| Menekan Posting / Serahkan Tugas dengan file berisiko | Dialog Konfirmasi (`variant: 'warning'`) | Guru & Siswa | Pengguna harus memilih *Tetap Posting* / *Tetap Kirim* atau *Periksa Lagi*. |
| Mengklik lampiran berisiko untuk diunduh | Dialog Konfirmasi (`Peringatan Keamanan File`) | Guru & Siswa | Unduhan baru dijalankan setelah pengguna menekan *Tetap Unduh*. |
| Mengunggah konten/judul vulgar atau foto minim pakaian (pelanggaran ke-1 s.d. ke-3 / tahap lanjut 1–2) | Popup Warning (`Peringatan Konten Vulgar (X/3)`) | Guru & Siswa | File ditolak & dihapus otomatis dari form; tanpa overlay error Next.js. |
| Mencapai batas Auto-Ban (1 Bulan / 1 Tahun / Permanen) | Popup Error (`Akun Diban Otomatis (...)`) | Guru & Siswa | Token langsung dihapus, sesi berakhir, dan pengguna diarahkan ke `/Login`. |
| Tugas berhasil dikirim / dinilai / nilai ulangan dipublikasikan | Popup Sukses (`QuizRushPopup`) | Siswa & Guru | Status di halaman langsung diperbarui tanpa perlu refresh manual. |

---

## 31. Penanganan Kesalahan & Pengecualian (Error Handling & Exception Scenarios)

| Skenario Kesalahan | Kode HTTP | Penanganan Backend | Penanganan Frontend |
|---|---|---|---|
| Username/Password salah saat login | 401 | `UnauthorizedException('Username atau Password salah!')` | Popup *Login Gagal* dengan tombol *Coba Lagi*. |
| Akun sedang di-ban (sementara/permanen) | 403 | `ForbiddenException` berisi alasan + tanggal berakhir ban | Popup penolakan login atau auto-logout ke `/Login`. |
| File vulgar/minim pakaian terdeteksi (belum ban) | 403 | Hapus file di disk + tambah strike + kirim `code: 'VULGAR_CONTENT_WARNING'` | Ditangani via `isModerationError` tanpa `console.error`; tampil popup peringatan + hapus file dari form. |
| File vulgar memicu Auto-Ban | 403 | Hapus file + update `isBanned`/`bannedUntil`/`vulgarBanStage` + `code: 'ACCOUNT_AUTO_BANNED'` | `ApiClient` otomatis `clearToken()`, tampil popup ban, redirect ke `/Login`. |
| Guru melampirkan > 10 file | 400 | `cleanupUploadedFiles` + `BadRequestException` | Popup warning *Batas File* di modal guru. |
| File melebihi 15 MB (kelas) atau 5 MB (avatar) | 413 / 400 | Ditolak langsung oleh Multer `limits.fileSize` | Popup error ukuran file terlalu besar. |
| Siswa mengirim tugas setelah tenggat (late ditutup) | 400 | `cleanupUploadedFiles` + `BadRequestException` | Tombol kirim otomatis diganti banner terkunci *Pengumpulan ditutup*. |

---

## 32. Kasus Tepi & Skenario Abnormal (Edge Cases & Abnormal Scenarios)

1. **Nama file dengan trik pengelabuan (*leetspeak* / pemisah simbol):** Misalnya `b0k3p_hd.mp4`, `p.o.r.n.png`, atau `t_e_l_a_n_j_a_n_g.jpg` tetap tertangkap oleh normalisasi `deLeet` + `collapseRepeats` di `ModerationService`.
2. **Foto vulgar/bikini/bertelanjang dada dengan nama file acak/polos (misal `IMG_b580a6fb.jpg.jpeg`):** Tetap tertangkap oleh Lapis 2 (metadata EXIF/XMP) dan Lapis 3 (analisis visual pixel `sharp` + deteksi torso & 4 klaster kulit).
3. **Kata pelajaran normal yang mengandung potongan huruf sensitif:** Kata seperti `analisis_html.pdf`, `javascript_bab1.html`, `algebra_bab2.pdf`, `library_diagram.png`, atau `abstract_method.pdf` TIDAK memicu false-positive karena token pendek (`anal`, `jav`, `bra`, `abs`, `sex`) hanya dicocokkan sebagai kata utuh.
4. **Grafik/diagram berwarna krem/oranye polos:** Diabaikan oleh pengecekan standar deviasi luminansi (`skinStdDev >= 7.5`) dan jumlah warna unik (`uniqueColorBuckets >= 16`) sehingga diagram pelajaran tidak salah diblokir.
5. **File `.svg` yang dapat berisi `<script>`:** Diklasifikasikan sebagai file berisiko (`web`), tidak dirender sebagai `<img>` inline pada lampiran kelas, dan diunduh secara aman dengan header `attachment` + `sandbox`.
6. **File `wrong.mp3` dengan jeda hening ±1,8 detik di awal rekaman:** Dideteksi otomatis ambang amplitudonya saat decode `AudioBuffer` (dengan fallback `1.8s`) sehingga bunyi salah terdengar seketika saat opsi salah diklik.
7. **Pengguna terkena ban sementara 1 bulan lalu masa 30 hari berakhir:** Saat login kembali setelah tanggal `bannedUntil`, ban otomatis dicabut oleh backend; namun `vulgarBanStage` tetap bernilai `1`, sehingga jika mengulangi 3x lagi akan langsung naik ke **Ban 1 Tahun** dan pelanggaran berikutnya **Ban Permanen**.

---

## 33. Skenario Positif & Negatif (Positive & Negative Scenarios)

| ID | Jenis | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|---|
| P-01 | Positif | Guru membuat kelas baru dan siswa bergabung lewat pop-up *Gabung Kelas* di Dashboard | Kelas tampil di *Kelas Saya* dan `/Class`; anggota muncul di tab *Orang*. |
| P-02 | Positif | Guru memposting Tugas dengan file `web_latihan.html` dan `materi.pdf` (total ≤ 10 file) | Muncul warning + konfirmasi untuk `.html`; posting berhasil; kartu lampiran menampilkan badge `PERINGATAN KEAMANAN .HTML`; unduhan membawa header `attachment`, `nosniff`, `sandbox`. |
| P-03 | Positif | Siswa mengumpulkan 15 file sekaligus pada satu Tugas | Seluruh 15 file diterima tanpa error batas 10 file; tombol menampilkan `+ Tambah file (15 file)`. |
| P-04 | Positif | Siswa memainkan kuis Latihan, menjawab salah, lalu memutar *Spinning Wheel* | Suara salah langsung berbunyi tanpa jeda; roda berputar tepat 5,0 detik sinkron dengan `spinning-wheel.mp3`. |
| P-05 | Positif | Siswa membuka Tantangan Harian pada dua tanggal berbeda | Paket 10 soal acak berbeda antar hari; koin bertambah dan percobaan ke-2 di hari sama dikunci. |
| P-06 | Positif | Pengguna mengganti avatar (maskot SVG atau upload foto galeri aman ≤ 5 MB) | Foto profil langsung terbarui di Navbar, Dashboard, Kelas, dan Halaman Akun. |
| P-07 | Positif | Admin (`Admin Kausar` / `Admin Sam`) membuka `/Admin` dan menginspeksi akun siswa | Detail akun, kuis, kelas, dan riwayat peringatan vulgar tampil lengkap; password tetap `••••••••`. |
| N-01 | Negatif | Pengguna non-Admin mencoba membuka `/Admin` atau memanggil API `/admin/*` | Akses ditolak (HTTP 403 / dialihkan); navbar hanya menampilkan tombol `Kredit` ke `/Credit`. |
| N-02 | Negatif | Guru mencoba melampirkan 11 file pada satu konten kelas | Ditolak dengan peringatan maksimal 10 file di frontend maupun backend. |
| N-03 | Negatif | Guru/Siswa mengunggah foto telanjang, wanita berbikini, pria bertelanjang dada, atau file `foto_cewe_telanjang.jpg` (pelanggaran 1–3) | File ditolak HTTP 403, langsung dihapus dari disk, muncul popup `Peringatan Konten Vulgar (1/3..3/3)` tanpa overlay merah Next.js. |
| N-04 | Negatif | Pengguna mengulangi pelanggaran vulgar ke-4 (>3x), lalu 3x lagi (ke-7), lalu 1x lagi (ke-8) | Ke-4: **Auto-Ban 1 Bulan** + auto-logout; ke-7: **Auto-Ban 1 Tahun** + auto-logout; ke-8: **Auto-Ban Permanen**. |
| N-05 | Negatif | Siswa mencoba mengerjakan Quiz Ulangan kelas untuk ke-2 kalinya | Tombol terkunci *Sudah Dikerjakan* dan backend menolak pengiriman ulang. |

---

## 34. Strategi Pengujian (Testing Strategy)

| Lapisan Uji | Cakupan Pengujian | Perintah / Alat Verifikasi | Status Aktual |
|---|---|---|---|
| **Static Typecheck & Lint (Frontend)** | Validasi seluruh tipe TypeScript React 19 / Next.js 16 & aturan ESLint | `pnpm exec tsc --noEmit` & `pnpm run lint` | **Lulus (0 error, 0 warning)** |
| **Production Build (Frontend & Backend)** | Kompilasi penuh 20 rute Next.js (Turbopack) dan seluruh 10 modul NestJS | `pnpm run build` (frontend & `my-Quiz-R`) | **Lulus (0 error)** |
| **Skema & Migrasi Database** | Validasi skema Prisma & sinkronisasi 7 migrasi ke PostgreSQL 16 | `prisma migrate dev` & `prisma generate` | **Sinkron & Lulus** |
| **Uji Otomatis Moderasi & Auto-Ban** | Filter nama file vulgar vs pelajaran normal, analisis visual `sharp` (berpakaian vs bikini vs shirtless), dan eskalasi 8-strike di PostgreSQL | Skrip Node `verify_moderation.js` | **Lulus 100%** |
| **Uji Header Keamanan Unduhan** | Verifikasi HTTP 200 + `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `CSP: sandbox` pada `/uploads/class/*.html` | Probe HTTP ke `localhost:3001` | **Lulus 100%** |
| **Uji Live Browser (E2E Manual)** | Login `Admin Kausar` & akun biasa, tampilan Dashboard, Kelas, Tugas dengan file `.html`, upload gambar vulgar, dan respons tanpa overlay error | Browser live pada `localhost:3000` | **Terverifikasi** |

---

## 35. Kasus Uji & Hasil yang Diharapkan (Test Cases & Expected Results)

| ID | Kondisi Awal | Langkah Pengujian | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| TC-001 | Akun `Admin Kausar` / `Admin Sam` terdaftar | Login di `/Login` dengan password `quizrush` | Masuk ke `/Dashboard`, tampil badge `<DEVELOPER>` & tombol `Admin Panel`. | Lolos |
| TC-002 | Akun `Teacher` / `Student` aktif | Login dan lihat navbar | Tombol `Admin Panel` tidak ada, diganti tombol `Kredit` menuju `/Credit`. | Lolos |
| TC-003 | Halaman `/Credit` dibuka | Cek deskripsi pengembang & footer | Tampil deskripsi terbaru Muhammad Kausar & Samuel Georgiou; tanpa `SIB4A` & tanpa `Powered by Gemini AI`. | Lolos |
| TC-004 | Dashboard dibuka | Cek slider promo, kolom kanan & pencarian | Slider geser tiap 3 detik efek swipe; *Statistik & Profil* di atas, *Kelas Saya* (+ pop-up Gabung Kelas) di bawah; pencarian menemukan kuis guru & rekomendasi. | Lolos |
| TC-005 | Guru membuka modal Buat Tugas | Pilih 1 file `.html` / `.exe` / `.bat` / `.sh` / `.sa` / `.php` lalu klik Posting | Muncul warning saat pilih, konfirmasi *Tetap Posting*, berhasil diposting, kartu lampiran menampilkan badge `PERINGATAN KEAMANAN`. | Lolos |
| TC-006 | Guru memilih 11 file di modal konten kelas | Pilih 11 file sekaligus | Frontend & backend membatasi tepat 10 file. | Lolos |
| TC-007 | Siswa membuka halaman Tugas | Tambahkan 12+ file tugas lalu klik *Serahkan Tugas* | Tidak ada batasan `/10`; seluruh file berhasil terkirim ke server. | Lolos |
| TC-008 | File `.html` terunggah di `/uploads/class/` | Akses URL file melalui browser / HTTP GET | Respons `200 OK` dengan `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `CSP: sandbox`, `application/octet-stream`. | Lolos |
| TC-009 | Pengguna mengunggah file `wanita_bikini.jpg`, `pria_shirtless.png`, `foto_cewe_telanjang.jpg` | Kirim pada konten kelas atau tugas siswa | Ditolak HTTP 403, file dihapus dari disk, muncul popup `Peringatan Konten Vulgar (1/3)` tanpa overlay merah Next.js. | Lolos |
| TC-010 | Pengguna mengunggah foto berpakaian rapi vs foto bikini/bertelanjang dada bernama `IMG_202602.png` | Analisis visual backend (`sharp`) | Foto berpakaian rapi lolos; foto bikini & bertelanjang dada ditolak dengan alasan konten visual vulgar/minim pakaian. | Lolos |
| TC-011 | Pengguna mengunggah file berjudul `analisis_html.pdf`, `algebra_bab2.pdf`, `library_diagram.png` | Kirim di kelas | Lolos moderasi vulgar (0 false-positive). | Lolos |
| TC-012 | Akun siswa/guru melakukan pelanggaran vulgar 1 s.d. 8 kali berturut-turut | Rekam pelanggaran melalui `ModerationService` | Strike 1–3 = peringatan; Strike 4 = **Ban 1 Bulan**; Strike 5–6 = peringatan; Strike 7 = **Ban 1 Tahun**; Strike 8 = **Ban Permanen**. | Lolos |
| TC-013 | Akun sedang terkena Ban 1 Bulan, lalu `bannedUntil` disimulasikan lewat | Login kembali di `/Login` | Ban otomatis tercabut, akun bisa login, dan `vulgarBanStage` tetap `1`. | Lolos |
| TC-014 | Siswa bermain kuis Latihan | Pilih jawaban salah & aktifkan *Spinning Wheel* | Suara salah langsung terdengar tanpa jeda; *Spinning Wheel* berputar tepat 5,0 detik selaras dengan audionya. | Lolos |
| TC-015 | Halaman `/Achievement` dibuka | Periksa tombol aksi di header & kartu | Tidak ada lagi tombol *Redeem*; 16 lencana dan progres tampil normal. | Lolos |
| TC-016 | Pengguna mengubah avatar di `/Account` | Pilih maskot SVG atau upload foto galeri ≤ 5 MB | Avatar baru langsung tampil di seluruh halaman (Navbar, Dashboard, Kelas, Tab Orang, Account). | Lolos |

---

## 36. Kriteria Penerimaan (Acceptance Criteria)

| ID | Kriteria Penerimaan | Mengacu pada |
|---|---|---|
| AC-001 | Seluruh 3 peran (`Student`, `Teacher`, `Admin`) dapat login dengan validasi bcrypt/JWT, dan sesi otomatis reset saat server dimulai ulang. | FR-001 s.d. FR-003 |
| AC-002 | Akun `Admin Kausar` dan `Admin Sam` memiliki akses penuh ke `/Admin` tanpa pernah menampilkan password pengguna, sedangkan akun lain melihat tombol `Kredit` ke `/Credit`. | FR-050 s.d. FR-052 |
| AC-003 | Pencarian kuis global menampilkan hasil dari kuis guru maupun kuis rekomendasi secara lengkap. | FR-011 |
| AC-004 | Tantangan Harian menghasilkan 10 soal acak berbeda setiap hari sesuai jenjang dari bank 260+ soal dan hanya bisa dikerjakan 1x/hari. | FR-014 |
| AC-005 | Suara jawaban salah di arena kuis berbunyi instan tanpa jeda dan *Spinning Wheel* berjalan tepat 5,0 detik selaras dengan audionya. | FR-021, FR-022 |
| AC-006 | Lampiran guru dibatasi maksimal 10 file per konten kelas, sedangkan pengumpulan tugas siswa tidak dibatasi jumlah filenya. | FR-033, FR-034 |
| AC-007 | File berisiko (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll.) tetap bisa diposting guru maupun dikirim siswa dengan peringatan lengkap di UI dan header unduhan aman (`attachment`, `nosniff`, `sandbox`). | FR-040 s.d. FR-042 |
| AC-008 | Konten vulgar & minim pakaian (telanjang, wanita berbikini, pria bertelanjang dada, maupun judul file mencurigakan) ditolak, langsung dihapus dari disk, tidak memicu overlay error Next.js, dan menerapkan eskalasi auto-ban (>3x = 1 bulan, 3x lagi = 1 tahun, berikutnya = permanen). | FR-043 s.d. FR-046 |
| AC-009 | Foto profil (12 maskot SVG + upload galeri maks. 5 MB) tersinkron di seluruh halaman dan tombol *Redeem* tidak muncul di halaman Achievement. | FR-005, FR-006, FR-015 |
| AC-010 | Build backend (`nest build`), typecheck frontend (`tsc --noEmit`), dan lint (`eslint`) seluruhnya lulus dengan 0 error. | NFR-008 |


---

## 37. Definition of Done (DoD)

- [x] Seluruh 12 tabel Prisma dan 7 migrasi PostgreSQL (termasuk `add_vulgar_moderation_autoban`) sudah diterapkan dan Prisma Client telah digenerate.
- [x] Autentikasi JWT, bcrypt, sesi per-restart (`proxy.ts`), serta 2 akun khusus Admin Developer (`Admin Kausar` & `Admin Sam`) berjalan stabil.
- [x] Dashboard, My Progress, Achievement (tanpa tombol Redeem), Shop, Daily Challenge (260+ soal acak harian), Credit, dan Account (12 maskot SVG + upload galeri tersinkron) selesai dan bersih dari error.
- [x] Arena kuis memiliki audio Web Audio API tanpa jeda (termasuk auto-skip jeda hening `wrong.mp3`) serta *Spinning Wheel* presisi 5,0 detik.
- [x] Ruang kelas menerapkan batas maks. 10 file untuk guru dan tanpa batas jumlah file untuk siswa, peringatan berlapis + unduhan aman untuk file berisiko (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, dll.), serta moderasi ketat anti-vulgar/minim pakaian + auto-ban bertahap (1 bulan → 1 tahun → permanen).
- [x] Seluruh pemeriksaan `nest build`, `tsc --noEmit`, `eslint`, uji header unduhan aman, serta uji otomatis moderasi & auto-ban 8-strike lulus 100%.
- [x] Dokumen PRD induk 53 bagian ini dilengkapi diagram terbaru dan tangkapan layar asli website QuizRush dalam 1 file PDF utuh.

---

## 38. Kebutuhan Performa & Skalabilitas (Performance & Scalability Requirements)

| Aspek | Kondisi & Rancangan Saat Ini | Strategi Skalabilitas ke Depan |
|---|---|---|
| **Rendering Frontend** | Next.js 16 App Router + Turbopack + `cacheComponents` & `partialPrefetching` menghasilkan perpindahan halaman cepat dan ringan. | Penerapan CDN untuk aset statis `/avatars/*` & `/sounds/*` saat deploy produksi. |
| **Pemrosesan Audio Kuis** | Decode sekali ke `AudioBuffer` di memori browser (`app/lib/quiz-sounds.ts`) sehingga pemutaran ulang berlatensi <20 ms tanpa mengunduh ulang file `.mp3`. | Tetap *client-side* sehingga menambah pengguna tidak membebani server. |
| **Moderasi Visual Gambar** | `sharp` mengecilkan gambar ke 160×160 pixel secara native *in-process* (waktu analisis rata-rata ~10–25 ms per gambar). | Dapat dipindahkan ke *worker queue* terpisah atau diperkaya model ONNX lokal bila trafik unggah mencapai ratusan gambar/detik. |
| **Pengumpulan Tugas Tanpa Batas Jumlah File** | Multer menyimpan file secara *streaming* ke disk lokal dengan batas 15 MB per file untuk menjaga konsumsi RAM server tetap rendah. | Penambahan *object storage* (S3/R2) dan kuota ruang per kelas saat skala sekolah besar. |
| **Query Basis Data** | Indeks unik pada `username`, `email`, `gameCode`, `classes.code`, `(classId, studentUsername)`, `(contentId, studentUsername)`, dan `(username, dateKey)`. | Penambahan paginasi *cursor* pada riwayat kuis/kelas ketika jumlah baris melebihi ratusan ribu. |

---

## 39. Kebutuhan Deployment & Infrastruktur (Deployment & Infrastructure Requirements)

| Komponen | Spesifikasi Lingkungan Aktif | Catatan Operasional |
|---|---|---|
| **Frontend Server** | Node.js + pnpm, Next.js 16.4.6 (`http://localhost:3000`) | Memerlukan `next.config.ts` *rewrites* `/uploads/:path*` → backend `:3001`. |
| **Backend API Server** | Node.js + pnpm, NestJS 11 (`http://localhost:3001`) | Menjalankan `ModerationModule`, `sharp` (binary native Windows/Linux x64), serta static assets `/uploads/` ber-header aman. |
| **Database Server** | PostgreSQL 16 (`localhost:5432`, database `quizrush_db`) | Terkelola via Prisma Migrate (`prisma migrate deploy` di produksi). |
| **Penyimpanan Berkas** | Direktori lokal `my-Quiz-R/uploads/avatars` & `my-Quiz-R/uploads/class` | Harus memiliki izin baca/tulis pada proses Node.js backend dan masuk cakupan backup rutin. |

---

## 40. Konfigurasi Lingkungan (Environment Configuration)

| Variabel | Lokasi | Kegunaan | Default / Contoh |
|---|---|---|---|
| `DATABASE_URL` | `my-Quiz-R/.env` | Koneksi PostgreSQL Prisma | `postgresql://postgres:***@localhost:5432/quizrush_db?schema=public` |
| `JWT_SECRET` | `my-Quiz-R/.env` | Kunci penandatanganan token JWT | String acak rahasia minimal 32 karakter |
| `PORT` | `my-Quiz-R/.env` | Port server NestJS | `3001` |
| `FRONTEND_URL` | `my-Quiz-R/.env` | Origin CORS tambahan yang diizinkan | `http://localhost:3000` |
| `APP_URL` | `my-Quiz-R/.env` | URL dasar untuk tautan reset password | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | `True_QuizRush/.env.local` | URL backend yang dipanggil frontend & rewrite `/uploads/` | `http://localhost:3001` |

---

## 41. Kebutuhan CI/CD (CI/CD Requirements)

Setiap perubahan kode sebelum digabung (*merge*) atau dirilis wajib melewati gerbang pemeriksaan berikut:

| Gerbang Pemeriksaan | Perintah | Direktori | Wajib Lulus |
|---|---|---|---|
| Validasi Skema Prisma | `pnpm exec prisma validate` | `my-Quiz-R/` | Ya |
| Build Backend NestJS | `pnpm run build` (`nest build`) | `my-Quiz-R/` | Ya |
| Typecheck Frontend | `pnpm exec tsc --noEmit` | `True_QuizRush/` | Ya |
| Lint Frontend | `pnpm run lint` (`eslint`) | `True_QuizRush/` | Ya |
| Build Produksi Frontend | `pnpm run build` (`next build`) | `True_QuizRush/` | Ya |
| Uji Moderasi & Auto-Ban | `node .../verify_moderation.js` | Scratch / Test Suite | Ya |

---

## 42. Pemantauan, Logging & Observabilitas (Monitoring, Logging & Observability)

- **Log Startup & Routing NestJS:** Mencatat seluruh pemetaan rute 10 modul beserta status seeding 2 akun Admin Developer saat startup.
- **Log Reset Password:** Mencetak tautan reset beserta masa kedaluwarsa 30 menit pada konsol backend selama mode pengembangan.
- **Keterlacakan Moderasi di Database & Admin Panel:** Setiap pelanggaran konten vulgar langsung tercatat pada kolom `vulgarWarningCount`, `vulgarStageWarnings`, `vulgarBanStage`, `lastVulgarWarningAt`, `isBanned`, `banReason`, `bannedAt`, dan `bannedUntil` sehingga Admin Developer dapat memantau siapa saja pengguna yang pernah terkena peringatan atau auto-ban langsung dari `/Admin`.
- **Pencegahan Kebocoran Error di Frontend:** Respons moderasi yang diharapkan (`VULGAR_CONTENT_WARNING`, `ACCOUNT_AUTO_BANNED`) ditangani oleh `isModerationError` tanpa memanggil `console.error`, sementara galat tak terduga (jaringan putus, 500 server) tetap dicatat di konsol untuk memudahkan penelusuran.

---

## 43. Pencadangan & Pemulihan Bencana (Backup & Disaster Recovery)

1. **Backup Database PostgreSQL:** Pencadangan berkala menggunakan `pg_dump` terhadap `quizrush_db` (mencakup seluruh 12 tabel termasuk akun, kuis, kelas, nilai siswa, progres, dan riwayat moderasi).
2. **Backup Berkas Unggahan:** Sinkronisasi harian folder `my-Quiz-R/uploads/avatars` dan `my-Quiz-R/uploads/class` agar lampiran materi guru, tugas siswa, dan foto profil tetap utuh saat pemulihan.
3. **Fitur Reset Website Terkendali di `/Admin`:** Jika diperlukan pengosongan ulang data uji/semester baru, Admin Developer dapat menjalankan `POST /admin/reset-website` yang secara atomik membersihkan data kuis, kelas, progres, dan akun non-admin sembari menjaga kedua akun Admin Developer (`Admin Kausar` & `Admin Sam`) tetap utuh dan siap masuk.

---

## 44. Kebutuhan Pelaporan & Analitik (Reporting & Analytics Requirements)

| Permukaan Pelaporan | Pengguna | Metrik & Data yang Ditampilkan |
|---|---|---|
| **Kartu Statistik & Profil (Dashboard)** | Student, Teacher, Admin | Total XP, Saldo Koin Shop, Akurasi (%), Streak Harian, Kuis Selesai, total kuis tersedia, dan status klaim harian. |
| **Halaman My Progress (`/Progress`)** | Student & Teacher | Grafik performa belajar, riwayat sesi kuis Latihan/Ulangan, akurasi rata-rata, skor tertinggi, serta daftar kuis kelas tertaut. |
| **Telemetry & Penilaian Tugas (`/submissions`)** | Teacher | Jumlah siswa Sudah Kumpul, Perlu Dinilai, Accepted, Returned, Belum Kumpul, rincian skor Ulangan otomatis, serta file jawaban per siswa. |
| **Admin Overview (`/Admin`)** | Admin Developer | Total akun per peran, jumlah akun Banned (sementara/permanen), total kuis Latihan & Ulangan, total kelas, dan riwayat peringatan vulgar tiap akun. |

---

## 45. Kebutuhan Migrasi Data (Data Migration Requirements)

Seluruh perubahan skema basis data pada `my-Quiz-R` dikelola secara bertahap dan dapat dilacak melalui **7 file migrasi Prisma** di `my-Quiz-R/prisma/migrations/`. Migrasi terbaru (`20261211135048_add_vulgar_moderation_autoban`) bersifat **aditif** (menambahkan 5 kolom baru pada `users` dengan nilai default aman `0` dan `NULL`) sehingga:
- Seluruh akun yang sudah ada sebelumnya tidak mengalami kehilangan data (*zero data loss*).
- Tidak diperlukan *backfill* manual karena setiap pengguna lama otomatis mulai di `vulgarWarningCount = 0`, `vulgarStageWarnings = 0`, `vulgarBanStage = 0`, `bannedUntil = NULL`.
- Proses deployment cukup menjalankan `prisma migrate deploy` sebelum menyalakan build backend terbaru.

---

## 46. Risiko & Strategi Mitigasi (Risks & Mitigation Strategies)

| ID | Risiko | Kemungkinan | Dampak | Strategi Mitigasi |
|---|---|---|---|---|
| R-001 | **False-positive** pada moderasi visual (foto potret berpakaian rapi atau gambar pelajaran berwarna krem salah dianggap vulgar) | Sedang | Tinggi | Menggunakan pengecekan berlapis: rasio area torso (`Y 28%–88%`), rentang vertikal kulit, standar deviasi luminansi (`skinStdDev >= 7.5`), jumlah warna unik (`>= 16`), dan pengecualian gambar kecil (`< 48px`). Admin juga dapat mencabut ban instan dari `/Admin`. |
| R-002 | **False-negative** pada foto minim pakaian dengan pencahayaan ekstrem/filter warna gelap | Sedang | Sedang | Menggabungkan 3 lapis deteksi (kata/judul file + metadata EXIF/XMP + visual multi-ruang warna RGB/YCbCr/HSV) serta menyediakan kontrol hapus konten & ban manual oleh Admin. |
| R-003 | **Serangan Stored XSS atau eksekusi malware** karena file `.html`, `.svg`, `.php`, `.exe`, `.bat` diizinkan di kelas | Sedang | Tinggi | Backend memaksa `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `CSP: sandbox`, dan `application/octet-stream`; frontend menonaktifkan pratinjau langsung file berisiko dan mewajibkan konfirmasi sebelum mengunduh. |
| R-004 | **Konsumsi disk besar** karena pengumpulan tugas siswa tidak dibatasi jumlah filenya | Sedang | Sedang | Setiap file tetap dibatasi maks. 15 MB di Multer; saat konten kelas dihapus, file terkait di disk ikut dibersihkan otomatis. |
| R-005 | **Server backend lama tertinggal di port 3001** saat pengembangan di Windows (menyebabkan skema Prisma tidak sinkron) | Rendah | Sedang | Selalu hentikan proses Node lama sebelum `prisma migrate dev` / `prisma generate`, lalu jalankan ulang `pnpm run start:dev`. |

---

## 47. Ketergantungan & Asumsi (Dependencies & Assumptions)

**Ketergantungan Teknis**
- PostgreSQL 16 berjalan aktif di `localhost:5432` dengan database `quizrush_db`.
- Node.js modern (v20/v22/v24) dan `pnpm` tersedia untuk menjalankan frontend dan backend.
- Pustaka `sharp` v0.35.6 terpasang dengan binary platform yang sesuai di `my-Quiz-R`.

**Asumsi Operasional**
- Lingkungan penggunaan utama saat ini adalah pengembangan lokal / jaringan sekolah lokal (`localhost:3000` & `localhost:3001`) dengan opsi mudah diarahkan ke domain produksi melalui variabel `FRONTEND_URL` dan `NEXT_PUBLIC_API_URL`.
- Pengguna mengakses QuizRush melalui browser modern (Chrome, Edge, Firefox, Safari) yang mendukung Web Audio API dan ES2022+.
- Waktu sistem server akurat agar perhitungan tenggat tugas, reset Tantangan Harian, dan masa berlaku `bannedUntil` (30 hari / 365 hari) presisi.

---

## 48. Batasan & Keterbatasan (Constraints & Limitations)

1. **Moderasi Visual Berbasis Heuristik Multi-Ruang Warna:** Deteksi visual saat ini memakai analisis pixel `sharp` (RGB Kovac + YCbCr + HSV + segmentasi region torso) yang sangat cepat dan berjalan 100% lokal tanpa biaya API eksternal. Meski efektif menangkap ketelanjangan, bikini, dan pria bertelanjang dada, akurasinya masih dapat ditingkatkan di masa depan dengan model AI visi lokal (ONNX) untuk kasus pose ekstrem atau pencahayaan neon/monokrom.
2. **Pemindaian Isi Video/PDF:** Saat ini moderasi memeriksa nama file, teks, metadata gambar, dan pixel gambar statis; isi frame di dalam video `.mp4` atau teks di dalam dokumen terenkripsi belum dipindai di rilis ini.
3. **Pengiriman Email Reset Password:** Tautan reset password saat ini dicetak di konsol server untuk lingkungan lokal dan belum terhubung ke penyedia SMTP produksi.
4. **Penyimpanan Disk Lokal:** Lampiran kelas disimpan di folder lokal server (`my-Quiz-R/uploads/`) sehingga jika suatu saat aplikasi dijalankan multi-instance, penyimpanan perlu dipindahkan ke *shared object storage* (S3/R2).

---

## 49. Strategi Rilis & Status Pengerjaan (Release & Rollout Strategy)

### 49.1 Tahapan Rilis & Status Pengerjaan Aktual (per 2026-12-11)

| Fase | Cakupan Fitur | Status Pengerjaan | Hasil Verifikasi |
|---|---|---|---|
| **Fase 1 — Fondasi Sistem & Auth** | Setup Next.js 16 + NestJS 11 + PostgreSQL 16, Login/Signup/Reset Password, sesi per-restart (`proxy.ts`) | **Selesai & Aktif** | Lolos build & uji login |
| **Fase 2 — Kuis, Gamifikasi & Audio** | Quiz Builder PG/Esai, 13 mini-game, Tantangan Harian 260+ soal acak, Shop, Achievement (tanpa Redeem), My Progress, Web Audio API + Wheel 5 detik | **Selesai & Aktif** | Audio zero-latency & 5,0s terverifikasi |
| **Fase 3 — Redesain UI, Profil & Admin** | Dashboard baru (Welcome Back, promo swipe 3s, Statistik & Profil simetris, Pintasan Kelas pop-up), custom scrollbar, 12 maskot SVG + upload galeri, Admin Panel (`Admin Kausar` & `Admin Sam`), halaman `/Credit` | **Selesai & Aktif** | Tangkapan layar live terverifikasi |
| **Fase 4 — Keamanan Lampiran & Batas Peran** | File berisiko (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`) tetap bisa dikirim dengan peringatan + header unduhan aman; guru maks. 10 file vs siswa tanpa batas jumlah file | **Selesai & Aktif** | Uji live UI + HTTP header `attachment/nosniff/sandbox` lulus |
| **Fase 5 — Moderasi Ketat Vulgar & Auto-Ban** | Migrasi Prisma `add_vulgar_moderation_autoban`, `sharp` + `ModerationService` 3 lapis (hingga bikini & minim pakaian), auto-ban 1 bln → 1 thn → permanen, bebas overlay error Next.js | **Selesai & Aktif** | Uji otomatis 8-strike + uji foto live lulus 100% |

### 49.2 Prosedur Rollback Aman
- Jika terdapat penyesuaian ambang batas (*threshold*) deteksi visual moderasi, perubahan cukup dilakukan pada `my-Quiz-R/src/moderation/moderation.service.ts` lalu di-build ulang tanpa perlu menyentuh data pengguna.
- Jika pengguna tertentu terdampak false-positive, Admin Developer dapat mencabut ban secara langsung dalam satu klik di `/Admin` (`PATCH /admin/users/:username/ban`).

---

## 50. Pemeliharaan & Dukungan Operasional (Maintenance & Support Requirements)

| Area Pemeliharaan | Penanggung Jawab | Panduan Rutin |
|---|---|---|
| **Backend, Migrasi & Keamanan Moderasi** | Muhammad Kausar (`@Admin Kausar`) | Memantau log server `:3001`, meninjau daftar akun terkena peringatan vulgar/ban di `/Admin`, memperbarui kamus kata & kalibrasi ambang deteksi visual bila diperlukan. |
| **Frontend, UI/UX & Konten Kuis** | Samuel Georgiou (`@Admin Sam`) | Memantau konsistensi tampilan lintas resolusi, memperkaya aset visual/avatar & bank soal, serta memastikan pengalaman pengguna bebas error. |
| **Pembersihan & Pemulihan Data** | Kedua Admin Developer | Menjalankan backup rutin `quizrush_db` + folder `uploads/`, serta menggunakan fitur *Reset Website* di `/Admin` hanya saat pergantian siklus pengujian/semester. |

---

## 51. Peningkatan Masa Depan & Peta Jalan (Future Enhancements & Roadmap)

| Prioritas | Rencana Pengembangan | Nilai Tambah bagi Pengguna |
|---|---|---|
| **R-1** | **Live Multiplayer Room (WebSocket)** | Guru dapat memandu kuis serentak di kelas dengan papan peringkat langsung yang bergerak tiap soal selesai. |
| **R-2** | **Model AI Visi Lokal (ONNX NSFW Classifier)** | Menambah lapisan ke-4 moderasi gambar dengan klasifikasi neural network lokal untuk akurasi ekstra pada gambar kompleks. |
| **R-3** | **Ekspor Laporan Nilai Kelas (PDF & Excel)** | Memudahkan guru mengunduh rekap nilai tugas dan ulangan seluruh siswa dalam sekali klik. |
| **R-4** | **Integrasi SMTP Email & Notifikasi Tenggat** | Mengirim tautan reset password langsung ke kotak masuk email pengguna serta pengingat otomatis sebelum deadline tugas. |
| **R-5** | **Dukungan Object Storage (S3 / R2)** | Memungkinkan penyimpanan lampiran kelas tanpa batas secara terdistribusi saat jumlah sekolah/pengguna berkembang pesat. |

---

## 52. Glosarium & Terminologi (Glossary & Terminology)

| Istilah | Definisi dalam Sistem QuizRush |
|---|---|
| **Student / Teacher / Admin** | Tiga peran resmi pengguna QuizRush; peran `Admin` dikhususkan untuk pengembang (`Admin Kausar` dan `Admin Sam`). |
| **Daily Login Streak** | Hitungan hari login berturut-turut yang memberi hadiah koin harian dan dapat dilindungi dengan item *Streak Freeze*. |
| **Tantangan Harian** | Fitur kuis harian 10 soal acak deterministik per jenjang dari bank 260+ soal yang hanya bisa diikuti 1 kali per hari. |
| **Spinning Wheel 5 Detik** | Roda undian power-up/bonus pada mode Latihan yang durasi putarannya disinkronkan presisi 5,0 detik dengan file audio `spinning-wheel.mp3`. |
| **Ulangan 1x Otomatis** | Konten kelas bertipe `Ulangan` yang ditautkan ke Quiz mode Ulangan; siswa hanya bisa mengerjakan 1 kali dan nilainya masuk otomatis ke halaman Penilaian Guru. |
| **File Berisiko Teknis** | File berekstensi kode, skrip, atau eksekusi (`.exe`, `.bat`, `.sh`, `.sa`, `.php`, `.html`, `.svg`, dll.) yang tetap diizinkan di kelas dengan peringatan berlapis dan header unduhan aman. |
| **Moderasi Anti-Vulgar 3 Lapis** | Sistem pemeriksaan otomatis backend (`ModerationService`) yang memindai nama file/teks, metadata gambar, dan analisis visual pixel (`sharp`) untuk memblokir konten telanjang, bikini, dan minim pakaian. |
| **Auto-Ban Bertahap** | Mekanisme sanksi otomatis untuk pelanggaran vulgar: 1–3 peringatan, >3x = ban 1 bulan, 3x lagi = ban 1 tahun, dan pelanggaran berikutnya = ban permanen. |
| **DeveloperBadge** | Lencana visual neon khusus bertuliskan `DEVELOPER` yang tampil di samping nama `Muhammad Kausar` dan `Samuel Georgiou`. |

---

## 53. Referensi & Lampiran (References & Appendices)

### Lampiran A — Inventaris Rute Frontend Aktif (`True_QuizRush/app/`)

| Kelompok | Rute | Peran Akses | Keterangan |
|---|---|---|---|
| Autentikasi | `/`, `/Login`, `/Login/ForgotPassword`, `/Login/ResetPassword` | Publik | Gerbang masuk, daftar, lupa & reset kata sandi. |
| Utama | `/Dashboard`, `/Progress`, `/Achievement`, `/Shop`, `/DailyChallenge` | Semua (Login) | Beranda utama, grafik progres, 16 lencana (tanpa Redeem), toko power-up, tantangan harian acak. |
| Ruang Kelas | `/Class`, `/Class/[id]`, `/Class/[id]/item/[contentId]`, `/Class/[id]/item/[contentId]/submissions` | Semua (Anggota) | Daftar kelas, forum/tugas/orang, detail materi/tugas + upload tanpa batas siswa, halaman penilaian guru. |
| Kuis | `/Createquiz`, `/Play/[code]` | Guru/Admin (Create), Semua (Play) | Pembuatan kuis PG/Esai & arena bermain dengan Web Audio API & Spinning Wheel 5s. |
| Akun & Peran | `/Account`, `/Admin`, `/Credit` | Login (`/Admin` khusus Admin; `/Credit` non-admin) | Pengaturan profil & 12 avatar/upload galeri, pusat kendali developer, dan halaman kredit pengembang. |

### Lampiran B — Daftar Ekstensi File Berisiko Teknis (`file-safety.ts`)

| Kategori Risiko | Ekstensi yang Diberi Peringatan & Header Unduhan Aman |
|---|---|
| **File Eksekusi (`executable`)** | `.exe`, `.msi`, `.com`, `.dll`, `.scr`, `.pif`, `.apk`, `.jar`, `.app`, `.deb`, `.rpm`, `.bin`, `.out` |
| **File Skrip / Perintah (`script`)** | `.bat`, `.cmd`, `.ps1`, `.psm1`, `.sh`, `.sa`, `.bash`, `.zsh`, `.vbs`, `.vbe`, `.jse`, `.wsf`, `.wsh`, `.hta`, `.reg`, `.js`, `.mjs`, `.cjs`, `.py`, `.rb`, `.pl` |
| **File Kode Web / Markup (`web`)** | `.html`, `.htm`, `.xhtml`, `.php`, `.phtml`, `.jsp`, `.asp`, `.aspx`, `.svg`, `.xml` |

### Lampiran C — Kriteria Deteksi Visual Anti-Vulgar & Minim Pakaian (`ModerationService`)

| Lapisan / Aturan | Parameter Kunci | Tujuan Perlindungan |
|---|---|---|
| **Filter Awal Grafik/Ikon** | `width >= 48 && height >= 48`, `uniqueColorBuckets >= 16` (5-bit/kanal), `skinStdDev >= 7.5` | Mencegah grafik datar, kotak warna krem polos, dan ikon kecil terkena false-positive. |
| **Aturan 1 — Paparan Kulit Luas** | `totalSkinRatio >= 0.32 && largestRegionRatio >= 0.16 && centerSkinRatio >= 0.30` | Menangkap foto ketelanjangan penuh maupun hampir telanjang. |
| **Aturan 2 — Torso / Bikini / Bertelanjang Dada** | `totalSkinRatio >= 0.17 && torsoSkinRatio >= 0.21 && centerSkinRatio >= 0.19 && top4SkinRatio >= 0.14 && skinVerticalSpan >= 0.35` | Menangkap foto wanita berbikini (kulit terpecah 2–4 klaster oleh tali bikini) dan pria bertelanjang dada/minim pakaian, sambil meloloskan potret berpakaian rapi. |
| **Aturan 3 — Fokus Area Tubuh Tengah** | `totalSkinRatio >= 0.20 && centerSkinRatio >= 0.26 && torsoSkinRatio >= 0.18 && boundingBoxSkinDensity >= 0.38 && largestRegionRatio >= 0.10` | Menangkap foto *close-up* dada/perut/pakaian minim yang terpusat di tengah bingkai. |

### Lampiran D — Daftar 12 Tabel & 7 Migrasi Prisma (`my-Quiz-R/prisma/`)

- **12 Tabel Aktif:** `users`, `quizzes`, `quiz_questions`, `classes`, `class_students`, `class_contents`, `class_submissions`, `achievements`, `shop_transactions`, `progress_records`, `daily_challenge_attempts`, `password_reset_tokens`.
- **Migrasi Terbaru:** `20261211135048_add_vulgar_moderation_autoban` (menambahkan kolom `bannedUntil`, `vulgarWarningCount`, `vulgarStageWarnings`, `vulgarBanStage`, `lastVulgarWarningAt` pada `users`).

### Lampiran E — Profil Tim Pengembang (Sesuai Halaman `/Credit` & `/Admin`)

| Nama Lengkap | Username Admin | Tanggung Jawab Utama |
|---|---|---|
| **Muhammad Kausar** | `Admin Kausar` | Ide pengembang, migrasi database, arsitektur & pengembangan backend, serta ide fitur kelas digital. |
| **Samuel Georgiou** | `Admin Sam` | Design UI/UX, pengembangan frontend, logo design QuizRush, serta ide mekanisme quiz interaktif. |

### Lampiran F — Ringkasan Perubahan Kebijakan Dibanding Versi Sebelumnya

| Kebijakan Lama | Kebijakan Baru (Berlaku pada Dokumen Ini) |
|---|---|
| File `.exe`, `.bat`, `.sh`, `.php`, `.html` diblokir keras oleh Multer (tidak bisa dikirim). | Diizinkan diposting/dikirim oleh guru maupun siswa dengan peringatan keamanan berlapis di UI serta header unduhan aman (`attachment`, `nosniff`, `sandbox`). |
| Pengumpulan tugas siswa dibatasi maksimal 10 file (sama seperti guru). | Siswa **tidak dibatasi jumlah filenya** saat mengumpulkan tugas; guru tetap dibatasi maksimal **10 file** per konten kelas. |
| Belum ada filter konten vulgar / minim pakaian dan belum ada ban otomatis bertahap. | Diterapkan moderasi anti-vulgar 3 lapis (termasuk wanita berbikini & pria bertelanjang dada) dengan pemblokiran + hapus file + eskalasi auto-ban (**>3x = 1 bulan → 3x lagi = 1 tahun → berikutnya = permanen**). |
| Error moderasi memunculkan overlay `Console ApiRequestError` di mode dev Next.js 16. | Ditangani rapi lewat `isModerationError` tanpa `console.error`, hanya menampilkan popup peringatan/auto-ban QuizRush. |
