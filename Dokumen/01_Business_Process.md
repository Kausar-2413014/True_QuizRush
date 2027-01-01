# 01 — Business Process QuizRush

> **Bagian Terpisah dari Living PRD QuizRush (`Versi 2.10.0` · Terakhir Diperbarui: `2027-01-02`)**
> Dokumen induk: [PRD_QuizRush.md](./PRD_QuizRush.md) · Dokumen terkait: [02_BPMN.md](./02_BPMN.md) · [03_ERD.md](./03_ERD.md) · [04_UI_Design.md](./04_UI_Design.md)

---

## 1. Konteks Produk & Pemetaan Masalah ke Solusi Kode

**QuizRush** adalah platform pembelajaran gamifikasi, kuis interaktif dua mode (**Latihan** & **Ulangan**), dan ruang kelas digital berbasis web untuk lima kategori jenjang: **SD**, **SMP**, **SMA**, **Perguruan Tinggi (`PERGURUAN_TINGGI`)**, dan **Umum (`PUBLIC`)**.

| Masalah Bisnis Sebelumnya | Solusi Aktual pada Kode QuizRush | Referensi Modul |
|---|---|---|
| Latihan soal monoton tanpa umpan balik instan maupun pendamping belajar | Arena **Quiz Latihan** dilengkapi **13 Mini-Game** (*Shuffle-Bag*), **Spinning Wheel 5 detik**, **24 Power-Up Shop** + **12 Power-Up Roda**, efek suara Web Audio API, dan **Bot Burung Hantu Rushi** yang bereaksi saat menjawab benar/salah & saat nilai akhir keluar | `app/Play/[code]/`, `app/components/QuizRushOwlBot.tsx` |
| Navigasi lintas fitur membutuhkan banyak klik saat berpindah halaman | **Bot Navigasi Rushi** melayang tanpa kotak (`80px–96px`) di pojok kiri bawah di seluruh halaman setelah login dengan panel pintasan 1 klik ke semua fitur dan input cepat 6 digit Kode Kuis | `app/components/OwlBotContext.tsx`, `app/components/QuizRushOwlBot.tsx` |
| Ujian daring rawan pindah tab, keluar layar penuh, atau gangguan UI | Mode **Quiz Ulangan** menerapkan *Fullscreen Lock*, deteksi `visibilitychange` & `blur`, blokir *copy/devtools*, batas maksimal **3x pelanggaran** (peringatan 5 detik), serta **menyembunyikan Bot Navigasi secara otomatis** selama ujian | `app/Play/[code]/components/UlanganArenaView.tsx` |
| Distribusi materi, pengumpulan tugas, dan rekap nilai guru tersebar di banyak aplikasi | Modul **Ruang Kelas Digital** (`/Class`) menyatukan kode kelas 6 karakter, Materi, Tugas (maks. 10 lampiran), Ulangan tertaut, penilaian `0–100` (`accepted`/`returned`), serta komentar kelas & pribadi | `app/Class/`, `my-Quiz-R/src/classes/` |
| Risiko unggahan teks atau gambar tidak pantas/vulgar | **ModerationService** memeriksa teks, nama berkas, dan analisis citra (`sharp`), menghapus berkas melanggar seketika, dan menjatuhkan **Auto-Ban bertingkat** (1 Bulan → 1 Tahun → Permanen) | `my-Quiz-R/src/moderation/moderation.service.ts` |
| Kurangnya pemicu belajar harian yang konsisten | **Tantangan Harian** menghasilkan **10 soal acak unik tiap hari** sesuai jenjang akun (reset `00:00 WIB`, maks. `+100 Koin`) ditambah klaim bonus harian `+500 Koin` | `app/Dashboard/components/DailyChallengeSection.tsx`, `my-Quiz-R/src/daily-challenge/` |

---

## 2. Aktor, Persona & Matriks Hak Akses (RBAC)

1. **`Student` (Siswa / Pelajar)** — Bergabung ke kelas via kode 6 karakter, membaca materi, mengumpulkan tugas, mengerjakan Quiz Latihan & Ulangan, menyelesaikan Tantangan Harian, membuat Quiz Latihan mandiri, berbelanja Power-Up di Shop, mengumpulkan 16 Badge Siswa, serta didampingi Bot Rushi.
2. **`Teacher` (Guru / Pengajar)** — Menyusun **Quiz Ulangan** & **Quiz Latihan**, mengelola Ruang Kelas, memposting Materi/Tugas/Ulangan/Pengumuman, menilai submisi (`0–100` atau revisi), mengatur publikasi nilai ulangan, serta mengumpulkan 16 Badge Guru.
3. **`Admin` (Admin Developer — `Admin Kausar` & `Admin Sam`)** — Memegang kendali penuh `/Admin` (`AdminGuard`) untuk memantau metrik global, menginspeksi akun (password tersamarkan), melakukan *Ban/Unban*, memoderasi kuis/kelas, dan menjalankan *Reset Website*.

| Kapabilitas / Fitur | `Student` | `Teacher` | `Admin` | Penegakan Akses |
|---|:---:|:---:|:---:|---|
| Login, Sign Up (`Student`/`Teacher`), Lupa/Reset Password | ✓ | ✓ | ✓ (Seeded) | Registrasi publik role `Admin` ditolak (`AuthService`) |
| Bot Navigasi Rushi (Pojok Kiri Bawah setelah Login) | ✓ | ✓ | ✓ (+ Shortcut `/Admin`) | Aktif bila token valid & bukan saat mengerjakan Ulangan |
| Edit Nama, Jenjang & Foto Profil / 12 Avatar (`/Account`) | ✓ | ✓ | ✓ | `JwtAuthGuard` + `ModerationService` |
| Cari Semua Quiz Global & Mainkan via `gameCode` 6 digit | ✓ | ✓ | ✓ | `GET /quizzes`, `GET /quizzes/code/:code` |
| Buat Quiz Mode **Latihan** (`/Createquiz`) | ✓ | ✓ | ✓ | Server memaksa `Latihan` bila pembuat `Student` |
| Buat Quiz Mode **Ulangan** (`/Createquiz`) | ✗ | ✓ | ✓ | Ditolak server untuk `Student` (`QuizzesService`) |
| Buat Kelas Baru & Posting Materi/Tugas/Ulangan | ✗ (`403`) | ✓ | ✓ | `ClassesService` memeriksa peran pembuat kelas |
| Gabung Kelas via Kode 6 Karakter (`POST /classes/join`) | ✓ | ✓ | ✓ | Cegah duplikasi di `class_students` |
| Kumpul Tugas & Kerjakan Ulangan Kelas (1x Pengerjaan) | ✓ | — | — | Dikunci 1x per siswa pada `class_submissions` |
| Nilai Tugas & Publikasi Nilai Ulangan (`/submissions`) | ✗ (`403`) | ✓ (Pemilik) | ✓ | Hanya guru pemilik kelas |
| Tantangan Harian (10 Soal), Klaim `+500` Koin, Shop (24 Item) | ✓ | ✓ | ✓ | Transaksi atomik Prisma |
| My Progress (`/Progress`) & Achievement (`/Achievement`) | ✓ | ✓ | ✓ | Terkunci sesuai jenjang profil & 16 badge per peran |
| Halaman Kredit (`/Credit`) vs Panel Admin (`/Admin`) | `/Credit` | `/Credit` | `/Admin` & `/Credit` | `AdminGuard` menolak non-Admin dengan `403` |

---

## 3. Proses Bisnis As-Is vs To-Be (6 Fase End-to-End)

### Kondisi As-Is (Sebelum Sistem)
1. Penyebaran materi, pengumpulan tugas, dan pengerjaan kuis tersebar di grup pesan instan, formulir statis, dan *spreadsheet* manual.
2. Tidak ada pemisahan pengalaman antara latihan gamifikasi (interaktif + pendamping bot) dan ujian resmi terawasi (*fullscreen proctoring*).
3. Tidak ada moderasi otomatis terhadap unggahan tidak pantas maupun dasbor analitik belajar terpadu.

### Proses Bisnis To-Be (6 Fase Aktual)

1. **Fase 1 — Autentikasi Berlapis, Sesi Boot & Personalisasi Profil**: `proxy.ts` menegakkan sesi per *server boot*; `AuthService` memverifikasi status *ban* & `bcrypt`, lalu menerbitkan JWT; `apiClient.setToken()` memancarkan `quizrush:auth-change` yang mengaktifkan Bot Rushi.
2. **Fase 2 — Persiapan Ruang Kelas & Penyusunan Quiz Studio**: Guru membuat kelas (kode 6 karakter) dan konten; pembuat menyusun soal PG/Esai, gambar soal, Mini-Game, dan Power-Up di `/Createquiz` atau impor `.qrquiz`/`.csv` dengan pemeriksaan `ModerationService`.
3. **Fase 3 — Penemuan Quiz, Navigasi Cepat Rushi & Pelaksanaan Arena Dua Mode**: Pengguna menemukan kuis lewat pencarian global, Beranda, kelas, atau input 6 digit di panel shortcut Bot Rushi. Mode **Latihan** menampilkan reaksi & komentar Rushi secara *real-time*; mode **Ulangan** menyembunyikan Bot Rushi dan mengaktifkan *Fullscreen Anti-Cheat*.
4. **Fase 4 — Auto-Grading, Leaderboard, Evaluasi Nilai Rushi & Sinkronisasi Kelas**: Sistem mencatat hasil ke `POST /progress` (dan `submit-quiz` untuk ulangan kelas), memperbarui **Leaderboard Submit Pertama**, mengkreditkan koin sesi, dan Bot Rushi menyampaikan evaluasi Nilai & Rank (`D`–`S`).
5. **Fase 5 — Ekonomi Koin, Tantangan Harian, Shop, Achievement & Analitik Progress**: Klaim `+500 Koin` harian, 10 soal Tantangan Harian (`+100 Koin`), belanja 24 Power-Up di `/Shop`, klaim 5 Misi & 16 Badge di `/Achievement`, serta grafik `/Progress`.
6. **Fase 6 — Evaluasi Tugas oleh Guru & Pengawasan Admin Developer**: Penilaian `0–100` (`accepted`/`returned`) di `/submissions`, diskusi komentar kelas/pribadi, serta moderasi penuh oleh `Admin` di `/Admin`.

---

## 4. Kebutuhan Fungsional (`FR-01` s/d `FR-19`)

| ID | Kebutuhan Fungsional | Aktor | Lokasi Implementasi |
|---|---|---|---|
| **FR-01** | Registrasi (`Student`/`Teacher`), login *case-insensitive* + `bcrypt`, reset password token 30 menit, dan proteksi sesi boot (`proxy.ts`). | Semua | `proxy.ts`, `my-Quiz-R/src/auth/` |
| **FR-02** | Pembaruan profil (nama, 5 jenjang) & foto profil (12 avatar SVG bawaan atau upload foto maks. 5 MB). | Semua | `app/Account/`, `auth.service.ts` |
| **FR-03** | Pencarian kuis global & eksplorasi **Kuis Pilihan** di `DashboardNavbar` & `/Dashboard` (tab Rekomendasi, Quiz Guru, Public, Semua) khusus kuis `PUBLIC` non-`Ulangan`. | Semua | `DashboardNavbar.tsx`, `Dashboard/page.tsx` |
| **FR-04** | Quiz Studio (`/Createquiz`) PG & Esai (`any`/`all`/`proportional`), gambar soal, pemilih **Banner Kartu** (10 preset SVG + upload maks. 3 MB), visibilitas **`PUBLIC`/`PRIVATE` (Token)** + modal Salin Token, 13 Mini-Game + **Sandbox Uji Coba**, 12 Power-Up + **Sandbox Uji Coba**, impor/ekspor `.qrquiz v2.0` & `.csv`. | Teacher, Student, Admin | `app/Createquiz/`, `quizzes.service.ts`, `quizzes.controller.ts` |
| **FR-05** | Arena **Quiz Latihan**: 13 Mini-Game (*Shuffle-Bag*), Web Audio API instan, *Spinning Wheel* 5 dtk, 3-Slot Inventory, dan Tas Power-Up Shop. | Semua | `app/Play/[code]/` |
| **FR-06** | **Leaderboard Quiz Latihan** mencatat hanya *submit pertama* per akun (urut poin, skor, durasi) tanpa akun *banned*. | Semua | `QuizFinishedView.tsx`, `progress.service.ts` |
| **FR-07** | Arena **Quiz Ulangan** *Fullscreen CBT* dengan penanda ragu-ragu, navigasi soal, anti-curang (5 detik, maks. 3x pelanggaran → nilai `0`). | Student, Teacher | `UlanganArenaView.tsx`, `Play/[code]/page.tsx` |
| **FR-08** | Kunci pengerjaan 1x untuk Ulangan Kelas & kontrol publikasi nilai oleh guru. | Student, Teacher | `Play/[code]/page.tsx`, `classes.service.ts` |
| **FR-09** | Ruang Kelas Digital kode 6 karakter, posting Materi/Tugas/Ulangan/Pengumuman (maks. 10 lampiran), komentar kelas & pribadi. | Teacher, Student | `app/Class/`, `classes.service.ts` |
| **FR-10** | Submisi tugas multi-file, *unsubmit* (sebelum `accepted`), dan penilaian guru `0–100` (`accepted`/`returned`). | Student, Teacher | `app/Class/[id]/item/[contentId]/` |
| **FR-11** | Tantangan Harian 10 soal acak unik per hari sesuai jenjang (`+10 Koin/benar`, maks. `+100 Koin`, reset `00:00 WIB`). | Semua | `DailyChallengeSection.tsx`, `daily-challenge.service.ts` |
| **FR-12** | Power-Up Shop (`/Shop`) 24 item (termasuk item `★ Langka`), klaim harian `+500 Koin`, sinkron ke `shopInventory`. | Semua | `app/Shop/`, `shop.service.ts` |
| **FR-13** | Achievement (`/Achievement`): XP, Level (`300 XP/level`), peringkat se-peran, 5 misi, 16 badge per peran. | Semua | `app/Achievement/`, `achievements.service.ts` |
| **FR-14** | My Progress (`/Progress`): grafik skor, tren kecepatan-akurasi, penguasaan mapel, dan kalender aktivitas. | Semua | `app/Progress/`, `progress.service.ts` |
| **FR-15** | Moderasi konten vulgar (teks, nama file, analisis gambar `sharp`) & keamanan ekstensi file dengan *Auto-Ban* 3 tahap. | Sistem | `file-safety.ts`, `moderation.service.ts` |
| **FR-16** | Admin Panel (`/Admin`) khusus `Admin Kausar` & `Admin Sam`: statistik, inspeksi akun (password tersamarkan), Ban/Unban, kelola kuis/kelas, *Reset Website*. | Admin | `app/Admin/page.tsx`, `admin.service.ts` |
| **FR-17** | Halaman Kredit (`/Credit`) menampilkan profil live pengembang dari `/auth/developers`. | Semua | `app/Credit/page.tsx` |
| **FR-18** | Dialog terpusat `QuizRushPopup` (`PopupProvider`) berilustrasi maskot untuk sukses, peringatan, error, dan konfirmasi. | Semua | `PopupProvider.tsx`, `QuizRushPopup.tsx` |
| **FR-19** | **Bot Navigasi Burung Hantu QuizRush ("Rushi")** tanpa kotak (`80px–96px`) di pojok kiri bawah: tampil setelah login di semua halaman kecuali saat mengerjakan Quiz Ulangan, bereaksi & berkomentar pada Quiz Latihan & Tantangan Harian, serta menyediakan Panel Shortcut Navigasi + input cepat Kode Kuis. | Semua | `OwlBotContext.tsx`, `QuizRushOwlMascot.tsx`, `QuizRushOwlBot.tsx` |

---

## 5. Aturan Bisnis Aktual (`BR-01` s/d `BR-17`)

| ID | Aturan Bisnis | Penegakan di Kode |
|---|---|---|
| **BR-01** | Password selalu di-hash `bcrypt` dan tidak pernah dikembalikan dalam teks asli (`passwordMasked` di Admin). | `auth.service.ts`, `admin.service.ts` |
| **BR-02** | Hanya `Admin Kausar` & `Admin Sam` berstatus `Admin`; akun `Admin` kebal dari *ban*, hapus, dan *Reset Website*. | `admin.service.ts`, `auth.service.ts` |
| **BR-03** | `Student` hanya boleh membuat Quiz `Latihan`; Quiz `Ulangan` khusus `Teacher` & `Admin`. | `quizzes.service.ts` |
| **BR-04** | `gameCode` = 6 digit numerik unik; Kode Kelas = 6 karakter alfanumerik kapital tanpa `0, O, 1, I`. | `quizzes.service.ts`, `classes.service.ts` |
| **BR-05** | Klaim harian `+500 Koin` & Tantangan Harian (`+100 Koin`) masing-masing maksimal 1x per hari (`YYYY-MM-DD` WIB). | `shop.service.ts`, `daily-challenge.service.ts` |
| **BR-06** | *Spinning Wheel* (Horizontal Arcade Roulette Spinner) Latihan aktif tiap 3 *streak* benar, 5 soal terjawab, atau item *Lucky Spin* (durasi gulir horizontal 4,3 detik tersinkron SFX + opsi Lewati Animasi). | `Play/[code]/page.tsx`, `SpinningWheelModal.tsx` |
| **BR-07** | Leaderboard Quiz Latihan hanya mencatat **submit pertama** per akun; percobaan ulang diberi label `ULANG`. | `progress.service.ts` |
| **BR-08** | Skala Rank Latihan: **S** (`≥90`), **A** (`80–89`), **B** (`70–79`), **C** (`55–69`), **D** (`<55`). | `QuizFinishedView.tsx`, `OwlBotContext.tsx` |
| **BR-09** | Mode Ulangan: keluar *Fullscreen* / pindah tab / *blur* → peringatan 5 detik; maks. 3x pelanggaran → nilai `0`. | `Play/[code]/page.tsx`, `UlanganArenaView.tsx` |
| **BR-10** | Submisi berstatus `accepted` dikunci dan tidak bisa dibatalkan (*unsubmit*) oleh siswa. | `classes.service.ts` |
| **BR-11** | Maksimal 10 berkas per posting/submisi; ekstensi eksekusi berbahaya otomatis ditolak. | `classes.controller.ts`, `file-safety.ts` |
| **BR-12** | Eskalasi *Auto-Ban* vulgar: Stage 0 (3x → Ban **1 Bulan**), Stage 1 (3x → Ban **1 Tahun**), Stage ≥2 (1x → Ban **Permanen**). | `moderation.service.ts` |
| **BR-13** | Akun berstatus *banned* ditolak pada login & seluruh request JWT; token klien dibersihkan otomatis. | `jwt.strategy.ts`, `api-client.ts` |
| **BR-14** | Mutasi koin, stok `shopInventory`, dan klaim hadiah dibungkus transaksi atomik `prisma.$transaction`. | `shop.service.ts`, `achievements.service.ts` |
| **BR-15** | Bot Rushi hanya muncul setelah login di luar `/Login*` dan **wajib disembunyikan** saat `mode === 'Ulangan' && stage === 'playing'`. | `OwlBotContext.tsx`, `QuizRushOwlBot.tsx` |
| **BR-16** | Pada Quiz Latihan, Bot Rushi menampilkan ekspresi & komentar kontekstual untuk setiap hasil jawaban serta evaluasi nilai akhir & Rank (`D`–`S`). | `OwlBotContext.tsx`, `Play/[code]/page.tsx` |
| **BR-17** | Kuis bertipe **`Ulangan`** maupun berstatus **`PRIVATE`** disembunyikan dari etalase publik **Kuis Pilihan**, tampilan `Lihat Semua`, penghitung kuis siap dimainkan, dan pencarian cepat Dashboard, namun tetap dapat diakses lewat token/kode game 6 digit, `/Class`, `/Play/[code]`, `/Account`, dan `/Admin`. | `Dashboard/page.tsx`, `DashboardNavbar.tsx`, `GameCodeInput.tsx`, `Createquiz/page.tsx` |
