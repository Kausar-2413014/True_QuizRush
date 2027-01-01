# PRD — QuizRush: Platform Pembelajaran Gamifikasi, Kuis Interaktif & Ruang Kelas Digital

> **Living Product Requirements Document (Dokumen Hidup)**
> Dokumen ini merupakan sumber kebenaran tunggal (*Single Source of Truth*) untuk **1. Business Process**, **2. BPMN**, **3. ERD**, dan **4. UI Design** pada proyek **QuizRush**. Dokumen ini **wajib dan otomatis diperbarui** setiap kali terdapat penambahan, perubahan, atau penghapusan fitur pada frontend (`my-app`) maupun backend (`my-Quiz-R`).

---

## Informasi Dokumen

| Atribut | Keterangan |
|---|---|
| **ID Dokumen** | `PRD-QUIZRUSH-LIVING` |
| **Judul Produk** | QuizRush — Platform Belajar & Kuis Interaktif Berbasis Gamifikasi |
| **Versi Saat Ini** | `2.10.0` |
| **Status** | Aktif (*Living Document* — Tersinkron dengan Kode Aktual) |
| **Terakhir Diperbarui** | `2027-01-02` |
| **Tim Pengembang** | Muhammad Kausar (*Full-Stack & Backend Architect*) & Samuel Georgiou (*UI/UX & Front-End Developer*) — Sistem Informasi, Universitas Mulia Balikpapan |
| **Stack Teknologi** | Frontend: Next.js `16.4.6` (App Router, `cacheComponents: true`), React `19.3.0`, Tailwind CSS `4.3.3` · Backend: NestJS `11`, Prisma ORM `6`, SQLite / PostgreSQL |
| **Lokasi Kode Utama** | Frontend: `my-app/app/` · Backend & Skema DB: `my-app/my-Quiz-R/` |
| **Dokumen Terpisah** | [01_Business_Process.md](./01_Business_Process.md) · [02_BPMN.md](./02_BPMN.md) · [bpmn/*.bpmn (Camunda)](./bpmn/) · [03_ERD.md](./03_ERD.md) · [erd/quizrush_erd.dbml](./erd/quizrush_erd.dbml) · [04_UI_Design.md](./04_UI_Design.md) |

### Riwayat Revisi (Feature Changelog)

| Versi | Tanggal | Ringkasan Perubahan Fitur | Bagian PRD yang Diperbarui |
|---|---|---|---|
| `1.0.0` | `2026-12-04` | Rilis fondasi: Autentikasi JWT, Ruang Kelas 6 karakter, Quiz Studio (`.qrquiz`/`.csv`), Arena Latihan (13 Mini-Game & 12 Power-Up) & Ulangan (Fullscreen Proctoring), Shop 24 Item, Achievement 16 Badge, My Progress, Pencarian Global. | Bab 1, Bab 2, Bab 3, Bab 4 |
| `2.0.0` | `2026-12-18` | Penambahan 5 jenjang (`SD`, `SMP`, `SMA`, `PERGURUAN_TINGGI`, `PUBLIC`), Tantangan Harian 10 soal acak (`DailyChallengeAttempt`), Leaderboard submit pertama Quiz Latihan, gambar soal (`imageUrl`), foto profil & 12 avatar SVG, Moderasi Konten Vulgar & Auto-Ban 3 tahap, Admin Panel (`/Admin`), Halaman Kredit (`/Credit`), Pop-up Maskot (`QuizRushPopup`), efek suara Web Audio API & Spinning Wheel 5 detik. | Bab 1, Bab 2, Bab 3, Bab 4 |
| `2.1.0` | `2026-12-28` | Penambahan **Bot Navigasi Burung Hantu QuizRush ("Rushi")** tanpa kotak (`80px–96px`) di pojok kiri bawah layar setelah login: aktif di seluruh halaman kecuali saat mengerjakan Quiz Ulangan, memberikan ekspresi & komentar reaksi jawaban benar/salah/nilai akhir pada Quiz Latihan & Tantangan Harian, serta menyediakan Panel Shortcut Navigasi Cepat + input Kode Kuis. | Bab 1 (FR-19, BR-15, BR-16, Fase 3–4), Bab 2 (BPMN 2.3, 2.4, 2.8), Bab 4 (Komponen Global, Wireframe, Z-Index) |
| `2.2.0` | `2026-12-30` | Inisialisasi fondasi Design System **Crisp Matte Arcade Dark** (`design-system/quizrush/MASTER.md` & `FEATURE_LOCK.md`): migrasi token global di `app/globals.css` (canvas `#0B0D12`, surface `#131720`, elevated `#1B212E`, border `rgba(255,255,255,0.08)`, aksen solid `#3B82F6`, reward amber `#F59E0B`, scrollbar matte netral, `prefers-reduced-motion`) dan tipografi `Outfit` + `Inter` + `JetBrains Mono` di `app/layout.tsx`. | Bab 4 (Design System 4.5 & `04_UI_Design.md`) |
| `2.3.0` | `2027-01-01` | Evolusi Design System menjadi **Vibrant Tactile Arcade Dark** (`MASTER.md`, `app/globals.css`, dan seluruh halaman `/Dashboard`): base canvas `#0F131F`, card surface `#181F30` dengan gaya *tactile 3D press* (`border-b-4`), *semantic color coding* solid (`#3B82F6` Biru CTA, `#F59E0B` Amber Koin/Shop, `#10B981` Emerald Progres/Latihan/Kelas, `#F97316` Coral Streak/Tantangan Harian, `#8B5CF6` Violet Power-Up/Quiz Guru), serta mempertahankan `FloatingBackgroundIcons` putih halus. | Bab 4 (Design System 4.5 & `04_UI_Design.md`) |
| `2.4.0` | `2027-01-01` | Penambahan sistem **Dual-Theme Global (Dark & Light Mode)** (`ThemeProvider`, `ThemeToggle` di `DashboardNavbar`, CSS variables adaptif `.dark` & `:root` Playful Tactile Light `#F3F6FB`/`#FFFFFF`, `FloatingBackgroundIcons` adaptif) serta perombakan visual kartu game **Kuis Pilihan** (`QuizCard`) dengan header berwarna berpola dot, ikon Tabler besar, badge mode, `#gameCode`, `MagicCard` spotlight, dan tombol Play tactile. | Bab 4 (Komponen Global, Design System 4.5 & `04_UI_Design.md`) |
| `2.4.1` | `2027-01-01` | Penyempurnaan `/Dashboard`: (1) Menghilangkan outline fokus persegi biru di dalam `<input>` `GameCodeInput` (memindahkan aturan `:focus-visible` global `globals.css` ke `@layer base` agar indikator fokus hanya tampil rapi pada container luar melengkung `focus-within` di Dark & Light Mode); (2) Menyembunyikan kuis bertipe **`Ulangan`** dari seluruh tab **Kuis Pilihan** (`Rekomendasi`, `Quiz Guru`, `Public`, `Semua`), tampilan `Lihat Semua`, penghitung kuis siap dimainkan, dan pencarian cepat Dashboard tanpa membatasi akses lewat kode game 6 digit, `/Class`, `/Play`, maupun manajemen guru/admin. | Bab 1 (FR-03, BR-17 & `01_Business_Process.md`), Bab 4 (`04_UI_Design.md`) |
| `2.5.0` | `2027-01-01` | Penambahan komponen reusable **`AnimatedModal`** (`app/components/AnimatedModal.tsx`, berbasis `motion/react` `AnimatePresence` + React Portal + *ref-counted scroll lock*, animasi masuk spring & keluar mulus, dual-theme `#151C2E`/`#FFFFFF`, `border-b-4`, strip aksen atas) serta penyeragaman seluruh modal Dashboard: `ClassActionModal` (segmented control `layoutId` tanpa neon glow/gradien cyan, kode kelas 6 karakter bersih), `CreateQuizModal` (dual-theme, kartu tactile Latihan/Ulangan `AppIcon`, dropdown `Jenjang / Kategori` lebar penuh anti-terpotong), dan `DailyChallengeSection` (modal 10 soal dual-theme, transisi antar soal `AnimatePresence mode="wait"`, kartu opsi A–D tactile, layar hasil + `fireConfettiBurst`). Pola dicatat di `MASTER.md`. | Bab 4 (4.2, 4.3, `04_UI_Design.md` & `MASTER.md`) |
| `2.6.0` | `2027-01-01` | Redesign penuh **`/Createquiz`** (Dual-Theme Dark/Light sesuai `MASTER.md`, *sticky action sub-header*, layout 2 kolom dengan *sticky* Live Preview `QuizCard` + tab pengaturan `Waktu & Skor` / `Mini-Game` / `Power-Up`, panel impor/ekspor collapsible) serta 3 fitur baru: (1) **Banner Kartu Quiz** (10 preset vektor SVG lokal di `public/images/quiz-banners/` + upload custom PNG/JPG/WEBP maks. 3 MB via `POST /quizzes/banner/upload` dengan moderasi, tampil *full-bleed* `object-cover` + scrim di `QuizCard`); (2) **Visibilitas `PUBLIC` / `PRIVATE` (Khusus Token)** (enum `QuizVisibility` + kolom `visibility` & `banner` pada `quizzes`, modal sukses dengan tombol **Salin Token 6 Digit**, dan penyembunyian kuis `PRIVATE` dari `Kuis Pilihan` & pencarian Dashboard namun tetap bisa diakses via kode 6 digit / `/Class`); (3) **Pembaruan skema `.qrquiz v2.0`** (*backward-compatible* dengan v1.0). | Bab 1 (FR-03, FR-04, BR-17 & `01_Business_Process.md`), Bab 3 (`03_ERD.md` & `quizrush_erd.dbml`), Bab 4 (`04_UI_Design.md`) |
| `2.7.0` | `2027-01-01` | Penambahan fitur **Uji Coba Interaktif (Sandbox Preview)** di `/Createquiz` menggunakan `AnimatedModal`: (1) `MiniGameSandboxModal` di `MiniGameManager` (tombol **Uji Coba** di seluruh 13 item Mini-Game + **Uji Coba Acak**, menjalankan komponen asli `LatihanMiniGameArena` secara lokal memakai soal draft pengguna atau contoh soal dummy, dilengkapi timer/poin/penalti simulasi, **Ulangi Uji Coba**, & **Ganti Mini-Game**); (2) `PowerUpSandboxModal` di `PowerUpManager` (tombol **Uji Coba** di seluruh 12 item Power-Up dengan kartu soal mini, timer, skor/multiplier, streak, tombol **Aktifkan Power-Up**, & **Reset Simulasi**). 100% lokal tanpa request API & tanpa mereset draft soal. | Bab 1 (FR-04 & `01_Business_Process.md`), Bab 4 (`04_UI_Design.md`) |
| `2.7.1` | `2027-01-01` | Penyempurnaan UX `/Createquiz` & `AnimatedModal`: (1) Menambahkan dukungan ukuran lebar (`3xl`, `4xl`, `5xl`, `wide`, `maxWidthClass`) pada `AnimatedModal` dan melebarkan `MiniGameSandboxModal` (`w-[94vw] max-w-5xl`) serta `PowerUpSandboxModal` (`w-[92vw] max-w-4xl`) agar area gameplay & opsi A–D lega; (2) Menyembunyikan dropdown pilihan Mini-Game di header `QuestionEditorCard` saat mode **"Acak Otomatis"** (hanya tampil bila Mini-Game aktif + mode **"Atur Per Soal"**) serta menormalisasi `miniGameId: 'auto'` saat menyimpan kuis mode acak. | Bab 4 (`04_UI_Design.md` & `MASTER.md`) |
| `2.8.0` | `2027-01-02` | Redesign penuh alur **Quiz Latihan** di `/Play/[code]` (`page.tsx`, `QuizLobbyView`, `LatihanArenaView`, `ShopPowerUpBag`, `SpinningWheelModal`, `QuizFinishedView`) ke sistem Dual-Theme Dashboard (`MASTER.md`, `#0B101D`/`#E8EEF7`, `FloatingBackgroundIcons`, `ThemeToggle`, `AppIcon`, `AnimatedModal`, `NumberTicker`, `fireConfettiBurst`) tanpa menyentuh `UlanganArenaView.tsx` maupun logika gameplay/API: Lobby menampilkan banner kartu kuis penuh + 3 stat semantik + tombol tactile; Arena Latihan memiliki HUD adaptif + konfirmasi keluar `AnimatedModal` + opsi A–D tactile + Tas Shop `AnimatedModal`; Spinning Wheel (5 detik tersinkron SFX) dibungkus `AnimatedModal`; Layar Selesai memakai `NumberTicker`, `Confetti`, diagram donat adaptif, & Leaderboard bersih. | Bab 4 (4.2 & `04_UI_Design.md`) |
| `2.8.1` | `2027-01-02` | Penyelarasan penuh tampilan UI seluruh **13 Mini-Game** (9 PG + 4 Esai) pada `LatihanMiniGameArena.tsx` ke sistem **Dual-Theme Tactile Dashboard** (Dark Mode `#151C2E` & Light Mode `#FFFFFF` dengan `border-b-4`, bebas neon glow buram & browser focus outline biru, kontras tinggi untuk dial, kabel bom, target, sakelar, dan indikator penalti/sektor) tanpa mengubah mekanik, timer, penalti, atau kondisi menang/kalah; penghapusan wrapper dark `#0D1326` pada `LatihanArenaView.tsx` & `MiniGameSandboxModal.tsx`; serta penambahan ruang aman (`pb-36 sm:pb-32` dan `lg:px-24 xl:px-28`) agar arena mini-game tidak bertabrakan dengan dock `TAS Shop`/`INVENTORY (0/3)` kanan bawah maupun maskot Rushi kiri bawah. | Bab 4 (4.2 & `04_UI_Design.md`) |
| `2.8.2` | `2027-01-02` | Pelebaran layout arena **Quiz Latihan** (`LatihanArenaView.tsx`: `w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-32`, pemadatan kartu soal saat Mini-Game aktif agar panggung Mini-Game mendapat ruang horizontal & vertikal maksimal) serta **modularisasi seluruh 13 Mini-Game** dari `LatihanMiniGameArena.tsx` ke folder `app/Play/[code]/components/minigames/` (13 modul terpisah + `types.ts` + `index.ts`) yang dipakai bersama oleh `/Play/[code]` dan `MiniGameSandboxModal` di `/Createquiz`. | Bab 4 (4.2 & `04_UI_Design.md`) |
| `2.8.3` | `2027-01-02` | Rombak visual & animasi arcade interaktif **Batch 1 (Mini-Game 1–7)** pada `app/Play/[code]/components/minigames/` berbasis ilustrasi SVG *bold-outline* & `motion/react` (adaptif Dark & Light Mode, tampil otomatis di `/Play/[code]` dan Sandbox `/Createquiz`): (1) `MazeRunnerPg` (hero bot `layoutId`, kunci emas melayang, laser emitter, gerbang kubah); (2) `CutWireBomPg` (bom C4 dinamit + layar LED digital `DEFUSED`/`BOOM!!`, sakelar fisik, jembatan 4 kabel Merah/Biru/Kuning/Hijau melengkung, tang potong saat hover, kabel terputus + percikan listrik); (3) `PuzzleTilePg` (kristal SVG retak bertahap 0→3/3 & pecah + lingkaran kutukan); (4) `SpaceShootPg` (meriam kembar berputar mengikuti kursor, asteroid + perisai heksagonal, ranjau berduri, laser dual-core); (5) `MemoryFlipPg` (kartu flip 3D `rotateY` + bar hitung mundur hafalan); (6) `CyberSafeDialPg` (pintu brankas baja berengsel + baut + 3 palang kunci bergeser terbuka + roda gerigi berputar); (7) `AlchemistPotionPg` (kuali alkimia mendidih berubah warna dinamis + 4 labu kaca elemen). | Bab 4 (4.2 & `04_UI_Design.md`) |
| `2.9.0` | `2027-01-02` | Penyelesaian rombak visual & animasi arcade interaktif **Batch 2 (Mini-Game 8–13)** — melengkapi 13/13 Mini-Game berbasis ilustrasi SVG *bold-outline* + `motion/react` adaptif Dark & Light Mode serta pelebaran `MiniGameSandboxModal` (`w-[95vw] max-w-[1200px]`): (8) `CyberGateCatcherPg` (4 jalur portal energi, Malware Drone SVG turun, Magnetic Catcher Paddle `layoutId`); (9) `NeonArcheryPg` (busur recurve SVG ditarik, wind gauge, 4 papan target konsentris berpenyangga + reticle berputar + anak panah melesat menancap); (10) `VaultCrackerEsai` (gembok sandi SVG shackle terbuka, silinder pin tumbler, papan keycap mekanik + alarm sirine); (11) `BridgeBuilderEsai` (jurang & jembatan hologram 5 segmen + Hero Bot menyeberang ke portal); (12) `CyberWordForgeEsai` (paron besi + palu cyber mengayun berpercikan emas + batangan ingot suku kata); (13) `RocketLaunchEsai` (menara peluncuran & roket bertangki bahan bakar terisi dinamis + roket meluncur saat aman + gauge thrust overheat). | Bab 4 (4.2 & `04_UI_Design.md`) |
| `2.10.0` | `2027-01-02` | Penyempurnaan visual & UX alur **Quiz Latihan** (`/Play/[code]`): (1) **Tata Letak Adaptif Gambar Soal** di `LatihanArenaView.tsx` (deteksi rasio asli `naturalWidth / naturalHeight` saat `onLoad`: gambar *landscape* `> 1.25` di atas teks soal, gambar kotak/vertikal `<= 1.25` 2 kolom menyamping di layar `md+` dengan gambar di kiri & soal di kanan, frame halus tanpa neon glow, zoom modal via `AnimatedModal`, serta padding bawah lega `pb-40` agar tombol kirim mini-game Esai seperti *Hologram Bridge Builder* tidak tertutup dock `TAS Shop` / `Inventory`); (2) **12 Ikon SVG Unik Power-Up** (`app/components/PowerUpSvgIcon.tsx`, gaya *bold-outline game sticker* tanpa ikon kembar, terpasang seragam di `SpinningWheelModal`, 3-Slot Inventory `LatihanArenaView`, `ShopPowerUpBag`, `PowerUpManager`, & `PowerUpSandboxModal`); (3) **Horizontal Arcade Roulette Spinner** pada `SpinningWheelModal.tsx` (`AnimatedModal` `max-w-4xl`, lintasan horizontal 48 kartu dengan `motion/react` `cubic-bezier(0.12, 0.85, 0.18, 1)` 4,3 detik tersinkron SFX, jarum tengah emas/amber + *gradient edge mask*, bar indikator 12 Power-Up, tombol **Lewati Animasi**, sorot pemenang + `Confetti`, & panel detail hadiah). | Bab 1 (`BR-06` & `01_Business_Process.md`), Bab 4 (4.2 & `04_UI_Design.md`) |

---

## Daftar Isi

1. [Bagian 1 — Business Process](#1-business-process)
   - [1.1 Konteks Produk & Masalah yang Diselesaikan](#11-konteks-produk--masalah-yang-diselesaikan)
   - [1.2 Aktor, Persona & Matriks Hak Akses (RBAC)](#12-aktor-persona--matriks-hak-akses-rbac)
   - [1.3 Proses Bisnis As-Is vs To-Be (6 Fase End-to-End)](#13-proses-bisnis-as-is-vs-to-be-6-fase-end-to-end)
   - [1.4 Kebutuhan Fungsional (Functional Requirements)](#14-kebutuhan-fungsional-functional-requirements)
   - [1.5 Aturan Bisnis Aktual (Business Rules)](#15-aturan-bisnis-aktual-business-rules)
2. [Bagian 2 — BPMN (Business Process Model and Notation)](#2-bpmn-business-process-model-and-notation)
   - [2.1 BPMN Autentikasi JWT, Proteksi Sesi Boot & Profil](#21-bpmn-autentikasi-jwt-proteksi-sesi-boot--profil)
   - [2.2 BPMN Penyusunan Quiz Studio & Pencarian Quiz Global](#22-bpmn-penyusunan-quiz-studio--pencarian-quiz-global)
   - [2.3 BPMN Arena Quiz Mode Latihan, Power-Up, Leaderboard & Reaksi Bot Rushi](#23-bpmn-arena-quiz-mode-latihan-power-up-leaderboard--reaksi-bot-rushi)
   - [2.4 BPMN Arena Quiz Mode Ulangan, Fullscreen Anti-Cheat & Penyembunyian Bot](#24-bpmn-arena-quiz-mode-ulangan-fullscreen-anti-cheat--penyembunyian-bot)
   - [2.5 BPMN Ruang Kelas Digital, Submisi Tugas & Penilaian Pengajar](#25-bpmn-ruang-kelas-digital-submisi-tugas--penilaian-pengajar)
   - [2.6 BPMN Ekosistem Gamifikasi: Tantangan Harian, Shop, Achievement & Progress](#26-bpmn-ekosistem-gamifikasi-tantangan-harian-shop-achievement--progress)
   - [2.7 BPMN Moderasi Konten Vulgar, Auto-Ban Bertingkat & Admin Panel](#27-bpmn-moderasi-konten-vulgar-auto-ban-bertingkat--admin-panel)
   - [2.8 BPMN Bot Navigasi Burung Hantu (Rushi) — Siklus Hidup, Shortcut & Reaksi](#28-bpmn-bot-navigasi-burung-hantu-rushi--siklus-hidup-shortcut--reaksi)
3. [Bagian 3 — ERD (Entity Relationship Diagram) & Kamus Data](#3-erd-entity-relationship-diagram--kamus-data)
   - [3.1 Diagram ERD Lengkap (12 Tabel Relasional Prisma)](#31-diagram-erd-lengkap-12-tabel-relasional-prisma)
   - [3.2 Daftar Enum Basis Data](#32-daftar-enum-basis-data)
   - [3.3 Kamus Data (Data Dictionary — 12 Tabel)](#33-kamus-data-data-dictionary--12-tabel)
   - [3.4 Transaksi Atomik & Pemetaan Modul API](#34-transaksi-atomik--pemetaan-modul-api)
4. [Bagian 4 — UI Design (Sitemap, Spesifikasi Layar, Wireframe & Design System)](#4-ui-design-sitemap-spesifikasi-layar-wireframe--design-system)
   - [4.1 Arsitektur Informasi & Sitemap Aplikasi](#41-arsitektur-informasi--sitemap-aplikasi)
   - [4.2 Spesifikasi Rute Halaman & Komponen Utama](#42-spesifikasi-rute-halaman--komponen-utama)
   - [4.3 Spesifikasi Komponen Global & Bot Navigasi Burung Hantu (Rushi)](#43-spesifikasi-komponen-global--bot-navigasi-burung-hantu-rushi)
   - [4.4 Wireframe Tata Letak Antarmuka](#44-wireframe-tata-letak-antarmuka)
   - [4.5 Design System "Vibrant Tactile Arcade Dark"](#45-design-system-vibrant-tactile-arcade-dark)
5. [Bagian 5 — Protokol Pembaruan Living PRD Saat Penambahan Fitur](#5-protokol-pembaruan-living-prd-saat-penambahan-fitur)

---

## 1. Business Process

### 1.1 Konteks Produk & Masalah yang Diselesaikan

**QuizRush** menyatukan pembuatan kuis interaktif, evaluasi ujian terawasi (*proctored CBT*), ruang kelas digital, serta ekosistem gamifikasi dalam satu aplikasi web untuk lima kategori jenjang: **SD**, **SMP**, **SMA**, **Perguruan Tinggi (`PERGURUAN_TINGGI`)**, dan **Umum (`PUBLIC`)**.

| Masalah Bisnis Sebelumnya | Solusi Aktual pada Kode QuizRush | Referensi Modul |
|---|---|---|
| Latihan soal terasa monoton, tanpa umpan balik instan maupun pendamping belajar interaktif | Arena **Quiz Latihan** dilengkapi **13 Mini-Game** (*Shuffle-Bag*), **Spinning Wheel 5 detik**, **24 Power-Up Shop** + **12 Power-Up Roda**, efek suara instan, serta **Bot Burung Hantu Rushi** yang bereaksi & berkomentar langsung saat menjawab benar/salah dan saat nilai akhir keluar | `app/Play/[code]/`, `app/components/QuizRushOwlBot.tsx` |
| Navigasi lintas fitur memakan banyak langkah saat berpindah antarhalaman | **Bot Navigasi Rushi** melayang di pojok kiri bawah di seluruh halaman setelah login dengan panel pintasan 1 klik ke semua fitur dan input cepat 6 digit Kode Kuis | `app/components/OwlBotContext.tsx`, `app/components/QuizRushOwlBot.tsx` |
| Ujian daring rawan kecurangan pindah tab, keluar layar penuh, atau gangguan UI | Mode **Quiz Ulangan** menerapkan *Fullscreen Lock*, sensor `visibilitychange` & `blur`, blokir *copy/devtools*, batas maksimal **3x pelanggaran** (hitung mundur 5 detik), serta **menyembunyikan Bot Navigasi secara otomatis** selama pengerjaan ujian | `app/Play/[code]/components/UlanganArenaView.tsx` |
| Distribusi materi, pengumpulan tugas, dan rekap nilai ulangan guru tercecer di banyak aplikasi | Modul **Ruang Kelas Digital** (`/Class`) menyatukan kode kelas 6 karakter, Materi, Tugas (maks. 10 lampiran), Ulangan tertaut, penilaian `0–100` (`accepted`/`returned`), serta komentar kelas & pribadi | `app/Class/`, `my-Quiz-R/src/classes/` |
| Risiko unggahan teks atau gambar tidak pantas/vulgar dari pengguna | **ModerationService** memeriksa teks, nama berkas, dan piksel gambar (`sharp`), menghapus berkas melanggar seketika, dan menjatuhkan **Auto-Ban bertingkat** (1 Bulan → 1 Tahun → Permanen) | `my-Quiz-R/src/moderation/moderation.service.ts` |
| Kurangnya pemicu belajar harian yang konsisten | **Tantangan Harian** menghasilkan **10 soal acak unik tiap hari** sesuai jenjang akun (reset `00:00 WIB`, hadiah maks. `+100 Koin`) ditambah klaim bonus harian `+500 Koin` | `app/Dashboard/components/DailyChallengeSection.tsx`, `my-Quiz-R/src/daily-challenge/` |

---

### 1.2 Aktor, Persona & Matriks Hak Akses (RBAC)

Sistem memiliki **3 peran pengguna (`Role`)** yang ditegakkan oleh `JwtAuthGuard`, `AdminGuard`, dan validasi service di backend:

1. **`Student` (Siswa / Pelajar)** — Mengikuti kelas via kode 6 karakter, membaca materi, mengumpulkan tugas, mengerjakan Quiz Latihan & Ulangan, mengerjakan Tantangan Harian, membuat Quiz Latihan mandiri, berbelanja Power-Up di Shop, mengumpulkan 16 Badge Siswa, serta didampingi Bot Rushi.
2. **`Teacher` (Guru / Pengajar)** — Memiliki kapabilitas pembuatan **Quiz Ulangan** maupun **Quiz Latihan**, membuat & mengelola Ruang Kelas, mengunggah Materi/Tugas/Ulangan/Pengumuman, menilai submisi siswa (`0–100` atau revisi), mengatur publikasi nilai ulangan, serta mengumpulkan 16 Badge Guru.
3. **`Admin` (Admin Developer — `Admin Kausar` & `Admin Sam`)** — Pengelola tertinggi sistem yang memiliki akses penuh ke `/Admin` (`AdminGuard`) untuk memantau statistik global, menginspeksi akun pengguna (dengan password tetap tersamarkan), melakukan *Ban/Unban*, memoderasi seluruh kuis/kelas, dan menjalankan *Reset Website*.

| Kapabilitas / Fitur | `Student` | `Teacher` | `Admin` | Penegakan Akses |
|---|:---:|:---:|:---:|---|
| Login, Sign Up (`Student`/`Teacher`), Lupa/Reset Password | ✓ | ✓ | ✓ (Seeded) | Registrasi publik role `Admin` ditolak (`AuthService`) |
| Bot Navigasi Rushi (Pojok Kiri Bawah setelah Login) | ✓ | ✓ | ✓ (+ Shortcut `/Admin`) | Aktif bila token sesi valid & bukan saat mengerjakan Ulangan |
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

### 1.3 Proses Bisnis As-Is vs To-Be (6 Fase End-to-End)

#### Kondisi As-Is (Sebelum Sistem)
1. Penyebaran materi, pengumpulan tugas, dan pelaksanaan kuis tersebar di grup pesan instan, formulir statis, serta *spreadsheet* manual.
2. Tidak ada pembedaan mekanisme antara **latihan mandiri yang menyenangkan** (gamifikasi, umpan balik langsung, asisten pendamping) dan **ujian resmi yang ketat** (layar penuh anti-curang).
3. Tidak ada sistem moderasi otomatis terhadap unggahan teks/berkas tidak pantas maupun dasbor analitik perkembangan lintas sesi.

#### Proses Bisnis To-Be pada Implementasi Aktual (6 Fase)

- **Fase 1 — Autentikasi Berlapis, Sesi Boot & Personalisasi Profil**
  - Akses ke `/` atau rute terproteksi tanpa cookie sesi boot aktif (`proxy.ts`) otomatis diarahkan ke `/Login`.
  - Setelah login berhasil (`POST /auth/login`), `apiClient.setToken()` menyimpan JWT di `sessionStorage`, menyetel cookie sesi `quizrush_session`, dan memancarkan event `quizrush:auth-change` yang langsung membangunkan **Bot Navigasi Burung Hantu Rushi** di pojok kiri bawah layar untuk menyapa pengguna.
  - Pengguna dapat menyesuaikan identitas, jenjang (`SD` s/d `PUBLIC`), serta foto profil (12 avatar SVG atau unggah foto galeri maks. 5 MB) di `/Account`.

- **Fase 2 — Persiapan Ruang Kelas & Penyusunan Quiz Studio (Disertai Moderasi Otomatis)**
  - Guru membuat kelas berkode 6 karakter di `/Class` dan memposting `Materi`, `Tugas`, `Ulangan`, atau `Pengumuman` (maks. 10 lampiran file).
  - Di `/Createquiz`, pengguna menyusun soal PG (4 opsi) dan/atau Esai (`any`, `all`, `proportional`) lengkap dengan gambar soal opsional, pengaturan waktu, 13 Mini-Game, dan 12 Power-Up, atau mengimpor file `.qrquiz` / `.csv`.
  - Seluruh input teks dan unggahan gambar/dokumen melewati `ModerationService` + `file-safety.ts` sebelum disimpan ke database.

- **Fase 3 — Penemuan Quiz, Navigasi Cepat Bot Rushi & Pelaksanaan Arena Dua Mode**
  - Pengguna menemukan kuis lewat pencarian global `DashboardNavbar`, bagian eksplorasi `/Dashboard`, ruang kelas, atau mengetikkan 6 digit kode kuis langsung di **Panel Shortcut Bot Rushi** dari halaman mana pun.
  - **Saat Mode Latihan (`stage === 'playing'`)**: Pemain mengerjakan soal dengan variasi 13 Mini-Game, memakai 24 item Tas Power-Up Shop & 3-Slot Inventory Spinning Wheel (5 detik). Setiap kali menjawab, **Bot Rushi** menampilkan ekspresi animasi & balon komentar kontekstual (benar, kombo streak, jawaban kilat `<5 detik`, sebagian benar, salah, penalti, atau diselamatkan *Second Chance* / *Nyawa Ekstra*).
  - **Saat Mode Ulangan (`stage === 'playing'`)**: Browser masuk ke *Fullscreen CBT*, **Bot Rushi otomatis disembunyikan total**, dan sistem pengawas memantau keluar layar penuh / pindah tab / pindah aplikasi (peringatan 5 detik, maksimal 3x pelanggaran sebelum diskualifikasi nilai `0`).

- **Fase 4 — Auto-Grading, Leaderboard, Evaluasi Nilai oleh Bot Rushi & Sinkronisasi Kelas**
  - Saat sesi selesai, sistem menghitung skor akhir (`0–100`), poin, akurasi, serta Rank (`D` s/d `S`), lalu menyimpannya melalui `POST /progress` (dan `POST .../submit-quiz` untuk ulangan kelas).
  - Pada **Quiz Latihan**, `ProgressService` menghitung koin hadiah sesi, mencatat **submit pertama** pengguna ke **Leaderboard Quiz Latihan**, dan **Bot Rushi** memberikan komentar evaluasi akhir sesuai perolehan Nilai, Rank (`S`/`A`/`B`/`C`/`D`), Poin, serta Koin yang diraih.

- **Fase 5 — Ekonomi Koin, Tantangan Harian, Shop, Achievement & Analitik Progress**
  - Setiap hari pengguna dapat mengklaim `+500 Koin` harian dan menyelesaikan **10 soal acak Tantangan Harian** (maks. `+100 Koin`, disertai reaksi Bot Rushi).
  - Koin dibelanjakan di `/Shop` untuk 24 Power-Up (termasuk item `★ Langka` eksklusif Shop) yang otomatis tersinkron ke Tas Arena Latihan.
  - Aktivitas belajar memperbarui XP, Level (`300 XP/level`), 5 Misi, 16 Badge di `/Achievement`, serta grafik analitik & kalender keaktifan di `/Progress`.

- **Fase 6 — Evaluasi Tugas oleh Guru & Pengawasan Admin Developer**
  - Guru memeriksa berkas tugas atau jawaban esai siswa di `/submissions`, memberikan nilai `0–100` (`accepted`) atau mengembalikan untuk revisi (`returned`), serta berdiskusi lewat komentar kelas/pribadi.
  - `Admin Kausar` dan `Admin Sam` memantau kesehatan platform, menindak pelanggaran, atau mereset data demo melalui `/Admin`.

---

### 1.4 Kebutuhan Fungsional (Functional Requirements)

| ID | Kebutuhan Fungsional | Aktor | Lokasi Implementasi |
|---|---|---|---|
| **FR-01** | Registrasi (`Student`/`Teacher`), login *case-insensitive* (username/email + `bcrypt`), token reset password 30 menit, dan proteksi sesi per *server boot* (`proxy.ts`). | Semua | `proxy.ts`, `my-Quiz-R/src/auth/` |
| **FR-02** | Pembaruan profil (nama, jenjang 5 kategori) dan foto profil (12 avatar SVG bawaan atau unggah foto galeri maks. 5 MB dengan pembersihan foto lama). | Semua | `app/Account/`, `auth.service.ts` |
| **FR-03** | Pencarian kuis terpusat & eksplorasi **Kuis Pilihan** di `DashboardNavbar` dan `/Dashboard` dengan filter *Rekomendasi*, *Quiz Guru*, *Public*, dan *Semua* berdasarkan judul, mapel, `gameCode`, jenjang, atau pembuat — mengecualikan kuis bertipe `Ulangan` dan kuis berstatus `PRIVATE` agar hanya kuis publik non-ulangan yang tampil di etalase Dashboard. | Semua | `DashboardNavbar.tsx`, `Dashboard/page.tsx` |
| **FR-04** | Studio pembuatan & pengeditan kuis (`/Createquiz`) untuk soal PG & Esai (`any`, `all`, `proportional`), unggah gambar soal, pemilih **Banner Kartu** (10 SVG preset lokal + upload custom maks. 3 MB), kontrol visibilitas **`PUBLIC` / `PRIVATE` (Khusus Token)** + modal sukses **Salin Token 6 Digit**, konfigurasi waktu, 13 Mini-Game + **Sandbox Uji Coba**, 12 Power-Up + **Sandbox Uji Coba**, serta impor/ekspor `.qrquiz v2.0` (*backward-compatible* v1) & `.csv`. | Teacher, Student, Admin | `app/Createquiz/`, `quizzes.service.ts`, `quizzes.controller.ts` |
| **FR-05** | Arena **Quiz Latihan** dengan pengacakan *Shuffle-Bag* 13 Mini-Game (9 PG, 4 Esai), efek suara Web Audio API tanpa jeda hening, *Spinning Wheel* 5 detik tiap 3 streak / 5 soal, 3-Slot Inventory, dan Tas Power-Up Shop. | Semua | `app/Play/[code]/` |
| **FR-06** | **Leaderboard Quiz Latihan** yang mencatat dan mengurutkan hanya *submit pertama* tiap akun (berdasarkan poin tertinggi, skor, lalu durasi tercepat) dan mengabaikan akun berstatus *banned*. | Semua | `QuizFinishedView.tsx`, `progress.service.ts` |
| **FR-07** | Arena **Quiz Ulangan** dalam mode *Fullscreen CBT* dengan penanda ragu-ragu, navigasi nomor soal, anti-curang (fullscreen/tab/window blur/shortcut block), hitung mundur 5 detik, dan diskualifikasi nilai `0` pada pelanggaran ke-3. | Student, Teacher | `UlanganArenaView.tsx`, `Play/[code]/page.tsx` |
| **FR-08** | Pembatasan pengerjaan Ulangan Kelas maksimal **1 kali** per siswa serta visibilitas nilai akhir yang mengikuti status publikasi guru (`publishGradeImmediately` / penilaian guru). | Student, Teacher | `Play/[code]/page.tsx`, `classes.service.ts` |
| **FR-09** | Manajemen **Ruang Kelas Digital** berkode 6 karakter, pembuatan konten `Materi`, `Tugas`, `Ulangan`, `Pengumuman` (maks. 10 lampiran), komentar kelas, dan komentar pribadi. | Teacher, Student | `app/Class/`, `classes.service.ts` |
| **FR-10** | Pengumpulan tugas multi-berkas + pembatalan pengiriman (*unsubmit* sebelum berstatus `accepted`), serta halaman penilaian guru (`0–100`, `accepted` / `returned`). | Student, Teacher | `app/Class/[id]/item/[contentId]/` |
| **FR-11** | **Tantangan Harian** berisi 10 soal PG acak unik per hari sesuai jenjang akun (`+10 Koin/benar`, maks. `+100 Koin`, terkunci 1x sehari hingga `00:00 WIB`) beserta pembahasan *fun fact*. | Semua | `DailyChallengeSection.tsx`, `daily-challenge.service.ts` |
| **FR-12** | **Power-Up Shop** (`/Shop`) dengan 24 item dalam 5 kategori (termasuk item `★ Langka` eksklusif Shop), klaim bonus harian `+500 Koin`, dan sinkronisasi stok ke `shopInventory`. | Semua | `app/Shop/`, `shop.service.ts` |
| **FR-13** | Halaman **Achievement** (`/Achievement`) dengan perhitungan XP & Level (`300 XP/level`), peringkat se-peran, 5 misi tantangan berhadiah XP/Koin, dan 16 lencana per peran. | Semua | `app/Achievement/`, `achievements.service.ts` |
| **FR-14** | Dasbor analitik **My Progress** (`/Progress`) menampilkan total XP, akurasi, *streak* harian, grafik perbandingan skor sesi, tren kecepatan-akurasi, penguasaan per mapel, dan kalender aktivitas. | Semua | `app/Progress/`, `progress.service.ts` |
| **FR-15** | **Moderasi Konten & Keamanan Berkas** otomatis yang memblokir ekstensi berbahaya serta teks/gambar vulgar dengan sanksi peringatan hingga *Auto-Ban* bertingkat. | Sistem | `file-safety.ts`, `moderation.service.ts` |
| **FR-16** | **Admin Developer Panel** (`/Admin`) khusus `Admin Kausar` & `Admin Sam` untuk ringkasan sistem, inspeksi akun (password tersamarkan), *Ban/Unban*, hapus kuis/kelas, dan *Reset Website* (`RESET QUIZRUSH`). | Admin | `app/Admin/page.tsx`, `admin.service.ts` |
| **FR-17** | Halaman **Tentang & Kredit** (`/Credit`) yang menampilkan profil tim pengembang secara langsung dari endpoint `/auth/developers`. | Semua | `app/Credit/page.tsx` |
| **FR-18** | Sistem dialog terpusat **QuizRushPopup** (`PopupProvider`) berilustrasi maskot untuk pesan sukses, peringatan, error, dan konfirmasi aksi destruktif. | Semua | `PopupProvider.tsx`, `QuizRushPopup.tsx` |
| **FR-19** | **Bot Navigasi Burung Hantu QuizRush ("Rushi")** tanpa bingkai kotak (`80px` mobile / `96px` desktop) di pojok kiri bawah layar: muncul setelah login di seluruh halaman aplikasi kecuali saat mengerjakan Quiz Ulangan, memberikan reaksi ekspresi & komentar jawaban benar/salah/nilai akhir pada Quiz Latihan & Tantangan Harian, serta menyediakan Panel Shortcut Navigasi + input cepat Kode Kuis. | Semua | `OwlBotContext.tsx`, `QuizRushOwlMascot.tsx`, `QuizRushOwlBot.tsx` |

---

### 1.5 Aturan Bisnis Aktual (Business Rules)

| ID | Aturan Bisnis | Penegakan di Kode |
|---|---|---|
| **BR-01** | Password di-hash menggunakan `bcrypt` dan tidak pernah dikembalikan dalam teks asli, termasuk pada fitur inspeksi akun di `/Admin` (`passwordMasked`). | `auth.service.ts`, `admin.service.ts` |
| **BR-02** | Hanya dua akun pengembang (`Admin Kausar` & `Admin Sam`) yang memegang peran `Admin`; akun `Admin` kebal dari *ban*, penghapusan, maupun operasi *Reset Website*. | `admin.service.ts`, `auth.service.ts` |
| **BR-03** | Siswa (`Student`) hanya diizinkan membuat kuis bertipe `Latihan`; pembuatan kuis `Ulangan` wajib berstatus `Teacher` atau `Admin`. | `quizzes.service.ts`, `CreateQuizModal.tsx` |
| **BR-04** | `gameCode` kuis terdiri dari **6 digit numerik unik**, sedangkan kode kelas terdiri dari **6 karakter alfanumerik kapital** tanpa karakter ambigu (`0`, `O`, `1`, `I`). | `quizzes.service.ts`, `classes.service.ts` |
| **BR-05** | Klaim bonus harian `+500 Koin` dan pengerjaan Tantangan Harian (`10 soal`, maks. `+100 Koin`) masing-masing dibatasi **1 kali per tanggal kalender (`YYYY-MM-DD` WIB)** per akun. | `shop.service.ts`, `daily-challenge.service.ts` |
| **BR-06** | *Spinning Wheel* (Horizontal Arcade Roulette Spinner) di mode Latihan aktif setiap kelipatan **3 jawaban benar beruntun**, kelipatan **5 soal terjawab**, atau aktivasi item *Lucky Spin*, dengan durasi gulir horizontal **4,3 detik** tersinkron SFX (dan opsi **Lewati Animasi**). | `Play/[code]/page.tsx`, `SpinningWheelModal.tsx` |
| **BR-07** | Leaderboard Quiz Latihan hanya mencatat **percobaan (submit) pertama** per akun; percobaan ulang tetap memberi latihan & progres tetapi diberi label `ULANG` tanpa menggeser papan peringkat. | `progress.service.ts` |
| **BR-08** | Skala evaluasi akhir Quiz Latihan memetakan nilai `0–100` ke 5 tingkatan Rank: **Rank S** (`≥90`), **Rank A** (`80–89`), **Rank B** (`70–79`), **Rank C** (`55–69`), dan **Rank D** (`<55`). | `QuizFinishedView.tsx`, `OwlBotContext.tsx` |
| **BR-09** | Pada mode Ulangan, keluar dari *Fullscreen*, pindah tab, atau kehilangan fokus jendela memicu peringatan **5 detik**; gagal kembali dalam 5 detik atau mencapai **3x pelanggaran** menghentikan ujian otomatis dengan **nilai `0`**. | `Play/[code]/page.tsx`, `UlanganArenaView.tsx` |
| **BR-10** | Submisi tugas yang sudah dinilai dan diterima guru (`status === 'accepted'`) dikunci dan tidak dapat dibatalkan (*unsubmit*) oleh siswa. | `classes.service.ts` |
| **BR-11** | Unggahan lampiran dibatasi maksimal **10 berkas** per posting/submisi dan menolak ekstensi eksekusi/skrip berbahaya (`.exe`, `.bat`, `.ps1`, `.sh`, `.js`, `.php`, dll.). | `classes.controller.ts`, `file-safety.ts` |
| **BR-12** | Eskalasi penalti moderasi konten vulgar berlaku bertingkat: **Tahap 1** = 3x peringatan memicu Auto-Ban **1 Bulan**; **Tahap 2** = 3x peringatan berikutnya memicu Auto-Ban **1 Tahun**; **Tahap 3** = 1x pelanggaran berikutnya memicu Auto-Ban **Permanen**. | `moderation.service.ts` |
| **BR-13** | Akun yang sedang dalam masa *ban* langsung ditolak pada saat login maupun pada setiap request API ber-JWT; sesi otomatis dibersihkan di sisi klien. | `jwt.strategy.ts`, `api-client.ts` |
| **BR-14** | Seluruh mutasi saldo koin, stok `shopInventory`, dan klaim hadiah misi dieksekusi di dalam transaksi database atomik (`prisma.$transaction`) agar saldo tidak pernah negatif atau terduplikasi. | `shop.service.ts`, `achievements.service.ts` |
| **BR-15** | **Bot Navigasi Rushi** hanya dirender apabila pengguna telah terautentikasi (`hasToken && user`) di luar rute publik (`/`, `/Login*`), dan **wajib disembunyikan sepenuhnya** ketika `quiz.mode === 'Ulangan' && stage === 'playing'`. | `OwlBotContext.tsx`, `QuizRushOwlBot.tsx`, `Play/[code]/page.tsx` |
| **BR-16** | Pada Quiz Latihan, Bot Rushi wajib memberikan reaksi visual dan komentar kontekstual untuk setiap hasil jawaban (benar, kombo `≥3x`, cepat `<5 dtk`, sebagian benar, salah, penyelamat nyawa/kesempatan kedua, waktu habis, penalti mini-game) serta evaluasi nilai akhir & Rank (`D`–`S`). | `OwlBotContext.tsx`, `Play/[code]/page.tsx` |
| **BR-17** | Kuis bertipe **`Ulangan`** maupun berstatus **`PRIVATE`** disembunyikan dari etalase publik **Kuis Pilihan** (`Rekomendasi`, `Quiz Guru`, `Public`, `Semua`), tampilan `Lihat Semua`, penghitung `"X kuis siap dimainkan"`, dan pencarian cepat `DashboardNavbar`/`Dashboard`, namun tetap dapat diakses langsung melalui **input kode game / token 6 digit**, `/Class`, `/Play/[code]`, `/Account`, dan `/Admin`. | `Dashboard/page.tsx`, `DashboardNavbar.tsx`, `GameCodeInput.tsx`, `Createquiz/page.tsx` |

---

## 2. BPMN (Business Process Model and Notation)

Seluruh diagram BPMN di bawah ini memodelkan interaksi *swimlane* antar-aktor (**Pengguna / Student / Teacher / Admin**, **Frontend Next.js & Bot Rushi**, serta **Backend NestJS & Database Prisma**) sesuai kode aktual.

### 2.1 BPMN Autentikasi JWT, Proteksi Sesi Boot & Profil

1. **[START]** Pengguna mengakses URL aplikasi; middleware `proxy.ts` memeriksa cookie `quizrush_session` terhadap `SERVER_BOOT_ID`.
2. **[GATEWAY]** Jika sesi belum valid, sistem mengarahkan ke `/Login`. Pengguna mengirim kredensial login atau mendaftar akun baru.
3. Backend `AuthService` memverifikasi status *ban* dan kecocokan hash `bcrypt`, lalu menerbitkan `access_token` JWT.
4. `apiClient.setToken()` menyimpan token, menyetel cookie sesi, dan memicu event `quizrush:auth-change`.
5. **Bot Navigasi Rushi** mendeteksi sesi aktif, memuat profil `/auth/me`, dan muncul di pojok kiri bawah menyapa pengguna di `/Dashboard`.
6. **[END]** Pengguna berada dalam sesi terautentikasi dan dapat mengelola profil/avatar di `/Account`.

```mermaid
flowchart LR
  subgraph U["Pengguna (Student / Teacher / Admin)"]
    A1(["START: Buka Aplikasi"]) --> A2["Input Login / Sign Up di /Login"]
    A6["Masuk /Dashboard & Kelola Profil /Account"] --> A7(["END: Sesi Aktif"])
  end

  subgraph FE["Frontend Next.js (proxy.ts + OwlBotContext)"]
    B1{"Cookie Sesi Boot Valid?"}
    B2["Simpan JWT di sessionStorage & Emit quizrush:auth-change"]
    B3["Aktifkan Bot Rushi di Pojok Kiri Bawah + Sapaan Awal"]
  end

  subgraph BE["Backend NestJS (AuthService + ModerationService)"]
    C1["Cek Akun, Status Ban & Verifikasi bcrypt"]
    C2{"Valid & Tidak Banned?"}
    C3["Kembalikan Error 401 / 403"]
    C4["Terbitkan JWT Access Token"]
  end

  A1 --> B1
  B1 -- "Tidak" --> A2
  B1 -- "Ya" --> B3
  A2 --> C1 --> C2
  C2 -- "Tidak" --> C3 --> A2
  C2 -- "Ya" --> C4 --> B2 --> B3 --> A6
```

---

### 2.2 BPMN Penyusunan Quiz Studio & Pencarian Quiz Global

1. **[START]** Pengguna membuka `/Createquiz` (melalui tombol Buat Quiz atau shortcut Bot Rushi).
2. Pembuat menyusun soal PG/Esai, mengunggah gambar soal opsional, mengatur Mini-Game & Power-Up, atau mengimpor berkas `.qrquiz` / `.csv`.
3. **[GATEWAY]** `ModerationService` memeriksa teks & gambar soal, lalu `QuizzesService` memvalidasi DTO serta memaksa mode `Latihan` bila pembuat adalah `Student`.
4. Jika lolos, sistem menerbitkan `gameCode` 6 digit unik, menyimpan ke `quizzes` & `quiz_questions`, dan mencatat progres lencana `quiz_created`.
5. **[END]** Kuis langsung dapat ditemukan di pencarian global `DashboardNavbar`, Beranda, maupun dimainkan lewat input Kode Kuis pada Bot Rushi.

```mermaid
flowchart TD
  subgraph AU["Pembuat Quiz (Teacher / Student / Admin)"]
    Q1(["START: Buka /Createquiz"]) --> Q2["Susun Soal PG/Esai, Gambar, Mini-Game & Power-Up atau Impor .qrquiz/.csv"]
    Q2 --> Q3["Klik Simpan Quiz"]
    Q7["Salin GameCode 6 Digit / Cari di Navbar & Shortcut Rushi"] --> Q8(["END: Quiz Siap Dimainkan"])
  end

  subgraph SV["Backend NestJS (QuizzesService + ModerationService)"]
    Q4{"Lolos Moderasi & Validasi DTO?"}
    Q4a["Tolak 400 / 403 + Catat Peringatan Moderasi bila Vulgar"]
    Q5["Paksa Mode Latihan jika Role = Student"]
    Q6["Generate GameCode 6 Digit Unik & Simpan ke quizzes + quiz_questions"]
  end

  Q3 --> Q4
  Q4 -- "Tidak" --> Q4a --> Q2
  Q4 -- "Ya" --> Q5 --> Q6 --> Q7
```

---

### 2.3 BPMN Arena Quiz Mode Latihan, Power-Up, Leaderboard & Reaksi Bot Rushi

1. **[START]** Pemain membuka `/Play/[code]` untuk kuis bertipe `Latihan`, mengatur sakelar 13 Mini-Game di Lobby, lalu menekan **Mulai Bermain**.
2. **Bot Rushi** menyemangati pemain di awal sesi (`notifyQuizStart`), dan pemain menjawab soal menggunakan tampilan 2D atau Mini-Game interaktif serta dapat mengaktifkan Power-Up dari Tas Shop (`24 item`) atau 3-Slot Inventory.
3. **[GATEWAY]** Setiap jawaban dievaluasi:
   - Jika salah namun *Second Chance* / *Nyawa Ekstra* aktif → pemain memilih ulang tanpa putus *streak*, Rushi memberi reaksi penyelamatan (`notifySavedAttempt`).
   - Jika benar / sebagian benar / salah final → efek suara diputar, poin & nilai sementara diperbarui, dan **Bot Rushi** melompat/bergoyang menampilkan balon komentar reaksi (`notifyAnswerResult`).
4. **[GATEWAY]** Jika tercapai kelipatan 3 *streak* benar atau 5 soal terjawab, modal *Spinning Wheel* berputar selama 5 detik untuk memberi Power-Up tambahan.
5. Setelah soal terakhir selesai, `POST /progress` menghitung koin hadiah dan memperbarui **Leaderboard Submit Pertama**, sementara **Bot Rushi** menyampaikan komentar evaluasi sesuai Nilai Akhir (`0–100`) & Rank (`D`–`S`). **[END]**

```mermaid
flowchart TD
  subgraph PL["Pemain (Student / Teacher / Admin)"]
    L1(["START: Lobby Quiz Latihan"]) --> L2["Mulai Bermain & Selesaikan Soal / Mini-Game"]
    L2 --> L3["Gunakan Tas Power-Up Shop / 3-Slot Inventory (Opsional)"]
    L3 --> L4["Kirim Jawaban PG / Esai"]
  end

  subgraph AR["Arena Frontend & Bot Burung Hantu Rushi"]
    L5{"Jawaban Benar?"}
    L5a{"Ada Second Chance / Nyawa Ekstra?"}
    L5b["Rushi Bereaksi: Diselamatkan! Pilih Ulang Tanpa Putus Streak"]
    L6["Rushi Melompat + Komentar Pujian / Kombo Streak + Suara Benar"]
    L7["Rushi Empatik + Komentar Motivasi + Suara Salah"]
    L8{"Streak 3x / 5 Soal?"}
    L8a["Spinning Wheel 5 Detik -> Klaim Power-Up ke Inventory"]
    L9{"Masih Ada Soal?"}
    L11["Tampilkan QuizFinishedView (Rank D-S, Diagram, Leaderboard) + Komentar Nilai Akhir dari Rushi"]
  end

  subgraph BK["Backend NestJS (ProgressService)"]
    L10["POST /progress: Simpan Skor, Hitung Hadiah Koin & Evaluasi Leaderboard Submit #1"]
  end

  L4 --> L5
  L5 -- "Ya / Sebagian" --> L6 --> L8
  L5 -- "Tidak" --> L5a
  L5a -- "Ya" --> L5b --> L2
  L5a -- "Tidak" --> L7 --> L8
  L8 -- "Ya" --> L8a --> L9
  L8 -- "Tidak" --> L9
  L9 -- "Ya" --> L2
  L9 -- "Tidak" --> L10 --> L11 --> L12(["END: Latihan Selesai"])
```

---

### 2.4 BPMN Arena Quiz Mode Ulangan, Fullscreen Anti-Cheat & Penyembunyian Bot

1. **[START]** Siswa membuka `/Play/[code]` (baik mandiri maupun tertaut kelas `?classId=...&contentId=...`).
2. **[GATEWAY]** Jika merupakan Ulangan Kelas dan siswa sudah pernah mengumpulkan sebelumnya, akses langsung dikunci (`1x pengerjaan`).
3. Saat siswa menekan **Mulai Ujian (Mode Fullscreen)**:
   - Browser masuk ke mode layar penuh (`requestFullscreen()`).
   - `setUlanganPlaying(true)` dipanggil sehingga **Bot Navigasi Rushi langsung disembunyikan sepenuhnya** selama ujian berlangsung.
4. **[GATEWAY]** Pengawas anti-curang memantau keluar *Fullscreen*, pindah tab, atau pindah aplikasi:
   - Pelanggaran ke-1 atau ke-2 memunculkan modal hitung mundur **5 detik** untuk kembali ke *Fullscreen*.
   - Jika waktu 5 detik habis atau mencapai **3x pelanggaran**, ujian dihentikan paksa dengan **nilai `0`**.
5. Saat ujian dikumpulkan, sistem keluar dari *Fullscreen*, mengirim nilai ke `POST .../submit-quiz` & `POST /progress`, menampilkan status pengumpulan (nilai hanya tampil jika diizinkan guru), dan **Bot Rushi aktif kembali** untuk membantu navigasi keluar arena. **[END]**

```mermaid
flowchart TD
  subgraph ST["Siswa (Peserta Ujian)"]
    U1(["START: Buka Quiz Ulangan"]) --> U2["Klik Mulai Ujian (Mode Fullscreen)"]
    U4["Kerjakan Soal PG/Esai & Tandai Ragu-ragu"] --> U8["Konfirmasi & Kumpulkan Ujian"]
  end

  subgraph PR["Proctor Frontend & Kontrol Bot Rushi"]
    U1a{"Sudah Pernah Submit Ulangan Kelas?"}
    U1b["Kunci Akses Ulangan (1x Pengerjaan)"]
    U3["Masuk Fullscreen + Sembunyikan Bot Rushi (isUlanganPlaying = true)"]
    U5{"Terdeteksi Keluar FS / Pindah Tab / Blur?"}
    U6{"Pelanggaran >= 3x atau > 5 Detik?"}
    U6a["Modal Peringatan Pengawas 5 Detik"]
    U7["Diskualifikasi Otomatis (Nilai = 0)"]
    U10["Keluar Fullscreen + Tampilkan Hasil/Status Publikasi + Munculkan Kembali Bot Rushi"]
  end

  subgraph BEU["Backend NestJS (ClassesService + ProgressService)"]
    U9["Simpan ClassSubmission (submit-quiz) & ProgressRecord"]
  end

  U1 --> U1a
  U1a -- "Ya" --> U1b --> U11(["END: Terkunci"])
  U1a -- "Tidak" --> U2 --> U3 --> U4 --> U5
  U5 -- "Ya" --> U6
  U6 -- "Belum" --> U6a --> U4
  U6 -- "Ya" --> U7 --> U9
  U5 -- "Aman" --> U8 --> U9 --> U10 --> U12(["END: Ujian Tercatat"])
```

---

### 2.5 BPMN Ruang Kelas Digital, Submisi Tugas & Penilaian Pengajar

1. **[START]** Guru membuat kelas di `/Class` (kode 6 karakter) lalu memposting konten `Materi`, `Tugas`, `Ulangan`, atau `Pengumuman` beserta lampiran (lolos cek `file-safety` & `ModerationService`).
2. Siswa bergabung memakai kode kelas, membaca materi (`trackAchievement('material_read')`), dan mengunggah berkas tugas + catatan pada detail tugas.
3. Guru membuka `/Class/[id]/item/[contentId]/submissions` untuk memeriksa berkas/jawaban siswa.
4. **[GATEWAY]** Guru memilih **Terima & Beri Nilai (`0–100`, status `accepted`)** atau **Kembalikan untuk Revisi (`status: returned` + komentar)**.
5. Jika dikembalikan (`returned`), siswa memperbaiki unggahan dan mengirim ulang; jika diterima (`accepted`), nilai final terkunci. **[END]**

```mermaid
flowchart LR
  subgraph TC["Teacher (Guru)"]
    K1(["START: Buat Kelas & Posting Tugas/Materi"]) --> K2["Bagikan Kode Kelas 6 Karakter"]
    K6["Periksa Submisi Siswa di /submissions"] --> K7{"Keputusan Guru?"}
    K8["Beri Nilai 0-100 (Status: accepted)"]
    K9["Kembalikan + Catatan Revisi (Status: returned)"]
  end

  subgraph SC["Student (Siswa)"]
    K3["Gabung Kelas via Kode"] --> K4["Unggah Lampiran Tugas & Catatan"]
    K10["Perbaiki & Kirim Ulang Tugas"]
    K11(["END: Nilai Tugas Terkunci"])
  end

  subgraph SYS["Backend NestJS (ClassesService + ModerationService)"]
    K5["Validasi Tenggat, Keamanan File & Moderasi -> Simpan ClassSubmission"]
  end

  K2 --> K3
  K4 --> K5 --> K6
  K7 -- "Terima" --> K8 --> K11
  K7 -- "Revisi" --> K9 --> K10 --> K5
```

---

### 2.6 BPMN Ekosistem Gamifikasi: Tantangan Harian, Shop, Achievement & Progress

```mermaid
flowchart TD
  G1(["START: Pengguna Login di Beranda"]) --> G2{"Pilih Aktivitas Harian"}
  G2 -- "Klaim Harian" --> G3["POST /shop/daily-claim (1x/hari) -> +500 Koin Atomik"]
  G2 -- "Tantangan Harian" --> G4["GET /daily-challenge/today -> Jawab 10 Soal Acak Sesuai Jenjang"]
  G4 --> G5["POST /daily-challenge/submit -> +10 Koin/Benar (Maks +100) + Fun Fact + Reaksi Bot Rushi"]
  G3 --> G6["Saldo Koin Bertambah di Profil & /Shop"]
  G5 --> G6
  G6 --> G7["Beli 24 Power-Up di /Shop (prisma.$transaction) -> Masuk shopInventory"]
  G7 --> G8["Gunakan Power-Up dari Tas Arena saat Quiz Latihan"]
  G8 --> G9["Klaim Misi & Buka 16 Badge di /Achievement + Pantau Grafik di /Progress"]
  G9 --> G10(["END: Siklus Gamifikasi Tersinkron"])
```

---

### 2.7 BPMN Moderasi Konten Vulgar, Auto-Ban Bertingkat & Admin Panel

1. **[START]** Pengguna mengirim teks (nama, judul/soal kuis, kelas, komentar) atau mengunggah berkas/gambar (foto profil, gambar soal, lampiran kelas/tugas).
2. `ModerationService` memeriksa kata kunci terlarang, nama berkas, dan analisis visual gambar (`sharp`).
3. **[GATEWAY]** Apakah terdeteksi vulgar/terlarang?
   - **Tidak**: Lanjutkan penyimpanan normal.
   - **Ya**: Hapus segera berkas yang terlanjur terunggah dari disk, tambah `vulgarWarningCount` & `vulgarStageWarnings`, lalu evaluasi tahap sanksi:
     - `banStage 0` mencapai 3x peringatan → **Auto-Ban 1 Bulan** (`banStage = 1`).
     - `banStage 1` mencapai 3x peringatan → **Auto-Ban 1 Tahun** (`banStage = 2`).
     - `banStage >= 2` melanggar lagi → **Auto-Ban Permanen** (`banStage = 3`, `bannedUntil = null`).
4. Jika terkena *Auto-Ban*, klien langsung menghapus token sesi (`apiClient.clearToken()`), menyembunyikan Bot Rushi, dan memblokir akses akun hingga masa *ban* berakhir atau dibuka manual oleh `Admin` di `/Admin`. **[END]**

```mermaid
flowchart TD
  M1(["START: Kirim Teks / Unggah File"]) --> M2["Inspeksi Teks, Nama File & Analisis Citra (ModerationService)"]
  M2 --> M3{"Terdeteksi Konten Vulgar?"}
  M3 -- "Tidak" --> M4(["END: Data Disimpan Normal"])
  M3 -- "Ya" --> M5["Hapus File dari Disk & Catat Peringatan pada Tabel users"]
  M5 --> M6{"Ambang Batas Tahap Terlampaui?"}
  M6 -- "Belum (<3x pada Stage 0/1)" --> M7["Tolak Request (403 Warning) + Tampilkan Sisa Batas Peringatan"]
  M6 -- "Stage 0 (3x)" --> M8["Auto-Ban 1 Bulan (banStage = 1)"]
  M6 -- "Stage 1 (3x)" --> M9["Auto-Ban 1 Tahun (banStage = 2)"]
  M6 -- "Stage >= 2 (1x)" --> M10["Auto-Ban Permanen (banStage = 3)"]
  M8 --> M11["Hapus Token Sesi Klien & Blokir Akses Akun"]
  M9 --> M11
  M10 --> M11
  M11 --> M12(["END: Hanya Dapat Ditinjau / Unban oleh Admin di /Admin"])
```

---

### 2.8 BPMN Bot Navigasi Burung Hantu (Rushi) — Siklus Hidup, Shortcut & Reaksi

Diagram khusus ini memodelkan perilaku menyeluruh **Bot Navigasi Rushi** (`OwlBotProvider` + `QuizRushOwlBot`):

```mermaid
flowchart TD
  O1(["START: Perubahan Rute / Event Sesi"]) --> O2{"Rute Publik (/ atau /Login*) atau Belum Login?"}
  O2 -- "Ya" --> O3["Sembunyikan Bot Rushi"]
  O2 -- "Tidak (Sudah Login)" --> O4{"Sedang Mengerjakan Quiz Ulangan? (mode = Ulangan & stage = playing)"}
  O4 -- "Ya" --> O5["Sembunyikan Bot Rushi & Tutup Panel Navigasi"]
  O4 -- "Tidak" --> O6["Tampilkan Maskot Rushi Tanpa Kotak (80px-96px) di Pojok Kiri Bawah"]

  O6 --> O7{"Interaksi / Event yang Terjadi"}
  O7 -- "Pindah Halaman Utama" --> O8["Tampilkan Balon Sapaan Kontekstual Halaman"]
  O7 -- "Jawab Soal Quiz Latihan" --> O9["Ubah Ekspresi & Glow Maskot + Komentar Benar / Kombo / Sebagian / Salah"]
  O7 -- "Selesai Quiz Latihan / Harian" --> O10["Evaluasi Nilai Akhir, Rank (D-S), Poin & Hadiah Koin"]
  O7 -- "Pengguna Klik Maskot Rushi" --> O11["Buka Panel Shortcut Navigasi (Semua Menu Sesuai Role + Input Kode Kuis 6 Digit)"]
  O11 --> O12["Klik Menu / Submit Kode -> router.push() & Tutup Panel"]
```

---

## 3. ERD (Entity Relationship Diagram) & Kamus Data

### 3.1 Diagram ERD Lengkap (12 Tabel Relasional Prisma)

Skema basis data didefinisikan secara otoritatif pada `my-app/my-Quiz-R/prisma/schema.prisma`, berpusat pada entitas `USERS` yang berelasi ke **11 tabel lainnya** (total **12 tabel**):

```mermaid
erDiagram
  USERS ||--o{ QUIZZES : "creates (authorUsername)"
  USERS ||--o{ CLASSES : "teaches (teacherUsername)"
  USERS ||--o{ CLASS_STUDENTS : "enrolls (studentUsername)"
  USERS ||--o{ CLASS_SUBMISSIONS : "submits (studentUsername)"
  USERS ||--o| ACHIEVEMENTS : "owns (username)"
  USERS ||--o{ SHOP_TRANSACTIONS : "performs (username)"
  USERS ||--o{ PROGRESS_RECORDS : "records (username)"
  USERS ||--o{ DAILY_CHALLENGE_ATTEMPTS : "attempts (username)"
  USERS ||--o{ PASSWORD_RESET_TOKENS : "requests (username)"

  QUIZZES ||--o{ QUIZ_QUESTIONS : "contains (quizId)"
  QUIZZES ||--o{ CLASS_CONTENTS : "linked as exam (linkedQuizCode)"
  QUIZZES ||--o{ PROGRESS_RECORDS : "tracked in (quizId)"

  CLASSES ||--o{ CLASS_STUDENTS : "has members (classId)"
  CLASSES ||--o{ CLASS_CONTENTS : "publishes (classId)"
  CLASS_CONTENTS ||--o{ CLASS_SUBMISSIONS : "receives (contentId)"

  ACHIEVEMENTS ||--o{ SHOP_TRANSACTIONS : "logs inventory (username)"

  USERS {
    string id PK
    string username UK
    string password
    string name
    string email UK
    enum role
    enum schoolLevel
    string avatarUrl
    int coins
    boolean isBanned
    string banReason
    datetime bannedAt
    datetime bannedUntil
    int vulgarWarningCount
    int vulgarStageWarnings
    int vulgarBanStage
    datetime lastVulgarWarningAt
    datetime createdAt
    datetime updatedAt
  }

  QUIZZES {
    string id PK
    string gameCode UK
    string title
    string subject
    enum schoolLevel
    enum mode
    enum visibility
    string banner
    string authorUsername FK
    string authorName
    enum authorRole
    json latihanSettings
    json ulanganSettings
    datetime createdAt
    datetime updatedAt
  }

  QUIZ_QUESTIONS {
    string id PK
    string quizId FK
    string type
    string prompt
    string imageUrl
    json options
    int correctOptionIndex
    json referenceKeywords
    enum keywordMatchMode
    string essaySampleAnswer
    int timeLimitSeconds
    int basePoints
    string miniGameId
    int orderIndex
  }

  CLASSES {
    string id PK
    string code UK
    string name
    string subject
    enum schoolLevel
    string teacherUsername FK
    string teacherName
    string bannerTheme
    datetime createdAt
    datetime updatedAt
  }

  CLASS_STUDENTS {
    string id PK
    string classId FK
    string studentUsername FK
    datetime joinedAt
  }

  CLASS_CONTENTS {
    string id PK
    string classId FK
    string type
    string title
    string description
    string linkUrl
    json teacherFiles
    datetime dueDate
    boolean allowLateSubmission
    string linkedQuizCode FK
    boolean publishGradeImmediately
    json classComments
    datetime createdAt
    datetime updatedAt
  }

  CLASS_SUBMISSIONS {
    string id PK
    string contentId FK
    string studentUsername FK
    string studentName
    json files
    string note
    datetime submittedAt
    string status
    json essayAnswers
    int grade
    string gradeComment
    string privateComment
    json privateComments
    string quizCode
    string quizTitle
    int correctCount
    int totalQuestions
  }

  ACHIEVEMENTS {
    string id PK
    string username UK_FK
    int extraXp
    json claimedChallengeIds
    json redeemedItems
    int dailyClaims
    string lastDailyClaimDate
    json readMaterialIds
    json joinedGameCodes
    json activeDates
    int quizzesCreated
    int gamesJoined
    json shopInventory
  }

  SHOP_TRANSACTIONS {
    string id PK
    string username FK
    string itemId
    string itemName
    int quantity
    int totalCost
    string transactionType
    datetime createdAt
  }

  PROGRESS_RECORDS {
    string id PK
    string username FK
    string quizId FK
    string gameCode
    string quizTitle
    string subject
    enum quizSchoolLevel
    enum mode
    int correctCount
    int totalQuestions
    int score
    int earnedPoints
    int durationSeconds
    string classId
    string contentId
    datetime createdAt
  }

  PASSWORD_RESET_TOKENS {
    string id PK
    string username
    string token UK
    datetime expiresAt
    datetime createdAt
  }

  DAILY_CHALLENGE_ATTEMPTS {
    string id PK
    string username FK
    string dateKey
    enum schoolLevel
    int correctCount
    int wrongCount
    int totalQuestions
    int rewardCoins
    json questionIds
    json review
    datetime completedAt
  }
```

---

### 3.2 Daftar Enum Basis Data

| Nama Enum | Nilai yang Didukung | Kegunaan |
|---|---|---|
| `Role` | `Teacher`, `Student`, `Admin` | Menentukan hak akses pembuatan ulangan, pengelolaan kelas, dan akses `/Admin`. |
| `SchoolLevel` | `SD`, `SMP`, `SMA`, `PERGURUAN_TINGGI`, `PUBLIC` | Kategorisasi jenjang pengguna, rekomendasi kuis, kelas, progres, dan bank soal Tantangan Harian. |
| `QuizMode` | `Latihan`, `Ulangan` | Membedakan arena gamifikasi interaktif (+ reaksi Bot Rushi) dari arena CBT Fullscreen terawasi. |
| `QuizVisibility` | `PUBLIC`, `PRIVATE` | Menentukan apakah kuis tampil di katalog publik Dashboard (`PUBLIC`) atau hanya dapat diakses lewat token 6 digit / kelas (`PRIVATE`). |
| `KeywordMatchMode` | `any`, `all`, `proportional` | Metode penilaian otomatis kata kunci acuan pada soal bertipe `Esai`. |

---

### 3.3 Kamus Data (Data Dictionary — 12 Tabel)

| No | Nama Tabel (`@@map`) | Primary Key & Unique | Foreign Key & Cascade | Kolom Utama & Fungsi Bisnis |
|---:|---|---|---|---|
| 1 | `users` | `id` (UUID PK), `username` (UNIQUE), `email` (UNIQUE?) | — | Identitas pengguna, hash `password`, `role`, `schoolLevel`, `avatarUrl`, saldo `coins`, serta kolom status moderasi & blokir (`isBanned`, `banReason`, `bannedUntil`, `vulgarWarningCount`, `vulgarStageWarnings`, `vulgarBanStage`). |
| 2 | `quizzes` | `id` (UUID PK), `gameCode` (UNIQUE 6 digit) | `authorUsername` → `users.username` | Metadata paket kuis (`title`, `subject`, `schoolLevel`, `mode`, `visibility`, `banner`, `authorName`, `authorRole`) serta konfigurasi JSON `latihanSettings` & `ulanganSettings`. |
| 3 | `quiz_questions` | `id` (UUID PK) | `quizId` → `quizzes.id` (`ON DELETE CASCADE`) | Butir soal `PG` atau `Esai`, `prompt`, `imageUrl` opsional, `options` (4 opsi), `correctOptionIndex`, `referenceKeywords`, `keywordMatchMode`, `timeLimitSeconds`, `basePoints`, `miniGameId`, `orderIndex`. |
| 4 | `classes` | `id` (UUID PK), `code` (UNIQUE 6 karakter) | `teacherUsername` → `users.username` | Ruang kelas digital milik guru (`name`, `subject`, `schoolLevel`, `teacherName`, `bannerTheme`). |
| 5 | `class_students` | `id` (UUID PK), `UNIQUE(classId, studentUsername)` | `classId` → `classes.id` (CASCADE), `studentUsername` → `users.username` (CASCADE) | Keanggotaan siswa yang bergabung ke ruang kelas beserta `joinedAt`. |
| 6 | `class_contents` | `id` (UUID PK) | `classId` → `classes.id` (CASCADE), `linkedQuizCode` → `quizzes.gameCode` | Postingan kelas (`Materi`, `Tugas`, `Ulangan`, `Pengumuman`), `teacherFiles` (JSON array path), `dueDate`, `allowLateSubmission`, `publishGradeImmediately`, `classComments`. |
| 7 | `class_submissions` | `id` (UUID PK), `UNIQUE(contentId, studentUsername)` | `contentId` → `class_contents.id` (CASCADE), `studentUsername` → `users.username` (CASCADE) | Pengumpulan tugas/ulangan siswa: `files`, `note`, `status` (`submitted` / `accepted` / `returned` / `unsubmitted`), `essayAnswers`, `grade` (`0–100`), `gradeComment`, `privateComments`, serta ringkasan skor ulangan. |
| 8 | `achievements` | `id` (UUID PK), `username` (UNIQUE) | `username` → `users.username` (CASCADE) | Progres gamifikasi pengguna: `extraXp`, `claimedChallengeIds`, `dailyClaims`, `lastDailyClaimDate`, `readMaterialIds`, `joinedGameCodes`, `activeDates`, `quizzesCreated`, `gamesJoined`, dan stok `shopInventory` (`{itemId: qty}`). |
| 9 | `shop_transactions` | `id` (UUID PK) | `username` → `users.username` & `achievements.username` (CASCADE) | Jurnal pembelian (`purchase`) dan pemakaian (`use`) 24 item Power-Up di Shop (`itemId`, `itemName`, `quantity`, `totalCost`, `createdAt`). |
| 10 | `progress_records` | `id` (UUID PK) | `username` → `users.username` (CASCADE), `quizId` → `quizzes.id` (CASCADE) | Riwayat setiap sesi pengerjaan kuis (`score`, `earnedPoints`, `correctCount`, `totalQuestions`, `durationSeconds`, `mode`, `classId?`, `contentId?`) untuk grafik `/Progress` dan *Leaderboard* Latihan. |
| 11 | `password_reset_tokens` | `id` (UUID PK), `token` (UNIQUE), `INDEX(username)` | — | Token pemulihan kata sandi sekali pakai dengan masa berlaku 30 menit (`expiresAt`). |
| 12 | `daily_challenge_attempts` | `id` (UUID PK), `UNIQUE(username, dateKey)` | `username` → `users.username` (CASCADE) | Bukti pengerjaan 1x sehari Tantangan Harian per tanggal `dateKey` (`YYYY-MM-DD`): `correctCount`, `wrongCount`, `rewardCoins`, `questionIds`, dan `review` pembahasan. |

> **Catatan State Bot Navigasi Rushi:** Bot Rushi tidak membutuhkan tabel database tambahan karena memanfaatkan sesi autentikasi aktif (`/auth/me` via `OwlBotContext`), penanda sesi sapaan `sessionStorage` (`quizrush_owl_welcomed`), serta *event stream* langsung dari state arena `Play/[code]/page.tsx` dan `DailyChallengeSection.tsx`.

---

### 3.4 Transaksi Atomik & Pemetaan Modul API

| Operasi Bisnis | Modul Backend | Jaminan Atomik (`prisma.$transaction`) |
|---|---|---|
| Klaim Bonus Harian (`+500 Koin`) | `ShopService` / `AchievementsService` | Memvalidasi `lastDailyClaimDate !== today`, menambah `users.coins`, dan memperbarui `achievements.dailyClaims` & `activeDates` secara atomik. |
| Pembelian & Pemakaian Power-Up | `ShopService` | Memvalidasi kecukupan `users.coins` / stok `shopInventory`, memotong koin/stok, dan mencatat baris `shop_transactions` dalam satu transaksi. |
| Klaim Hadiah Misi Tantangan | `AchievementsService` | Mencegah klaim ganda pada `claimedChallengeIds`, menambah `extraXp`, dan menambah `users.coins` sekaligus. |
| Submit Tantangan Harian | `DailyChallengeService` | Mengunci keunikan `(username, dateKey)` pada `daily_challenge_attempts` dan mengkreditkan `rewardCoins` ke `users.coins`. |
| Reset Password & Reset Website | `AuthService` / `AdminService` | Memperbarui hash password sekaligus menghapus token reset; menghapus data non-Admin secara terurut tanpa menyentuh akun `Admin`. |

---

## 4. UI Design (Sitemap, Spesifikasi Layar, Wireframe & Design System)

### 4.1 Arsitektur Informasi & Sitemap Aplikasi

```mermaid
graph TD
  Root["/ (Redirect Otomatis proxy.ts)"] --> Auth["/Login (Login & Sign Up)"]
  Auth --> FP["/Login/ForgotPassword"]
  Auth --> RP["/Login/ResetPassword"]

  Auth -->|Login Berhasil + Aktifkan Bot Rushi| Dash["/Dashboard (Beranda Utama)"]

  subgraph GlobalShell["Komponen Global Pasca-Login (RootLayout)"]
    Popup["QuizRushPopup (Dialog Maskot)"]
    OwlBot["QuizRushOwlBot — Rushi (Pojok Kiri Bawah, Sembunyi Saat Ulangan)"]
  end

  Dash --> Play["/Play/[code] (Lobby -> Arena Latihan / Ulangan -> Hasil & Leaderboard)"]
  Dash --> Create["/Createquiz (Quiz Studio PG/Esai, Mini-Game, Power-Up, Import/Export)"]
  Dash --> Cls["/Class (Daftar Kelas & Gabung Kode)"]
  Cls --> ClsDetail["/Class/[id] (Stream Materi, Tugas, Ulangan, Pengumuman)"]
  ClsDetail --> ClsItem["/Class/[id]/item/[contentId] (Detail Konten, Submisi & Komentar)"]
  ClsItem --> ClsSub["/Class/[id]/item/[contentId]/submissions (Penilaian Guru)"]
  Dash --> Shop["/Shop (24 Power-Up & Item Langka)"]
  Dash --> Ach["/Achievement (Level, 5 Misi & 16 Badge)"]
  Dash --> Prog["/Progress (Analitik Skor, Akurasi & Kalender)"]
  Dash --> Acc["/Account (Edit Profil, 12 Avatar/Foto & Kode Quizku)"]
  Dash --> Cred["/Credit (Tentang QuizRush & Tim Pengembang)"]
  Dash --> Adm["/Admin (Admin Developer Panel — Khusus Role Admin)"]
```

---

### 4.2 Spesifikasi Rute Halaman & Komponen Utama

| Rute App Router | Akses | Komponen Utama & Fungsi Antarmuka | Status Bot Rushi |
|---|---|---|---:|
| `/`, `/Login`, `/Login/ForgotPassword`, `/Login/ResetPassword` | Publik | `LoginForm`, `SignUpForm`, form pemulihan sandi, `Background` ikon edukasi melayang. | Disembunyikan |
| `/Dashboard` | Login | `DashboardNavbar` (pencarian global), `GameCodeInput`, Hero Carousel Promo 4 slide, tab eksplorasi `QuizCard` (eksklusif non-`Ulangan`), `DailyChallengeSection` (modal `AnimatedModal` 10 soal + transisi soal + Confetti), `UserProfileCard` (saldo koin + klaim `+500`), `QuickJoinClassCard` (`ClassActionModal` via `AnimatedModal`), `CreateQuizModal` (via `AnimatedModal`). | Tampil + Sapaan |
| `/Createquiz` | Login | Studio 2 kolom Dual-Theme: *Sticky Action Sub-Header*, kartu Identitas + Visibilitas (`PUBLIC`/`PRIVATE`) + `QuizBannerPicker` (10 SVG preset + upload maks. 3 MB), `QuizFileImportExportBar` collapsible (`.qrquiz v2.0` & `.csv`), `QuestionEditorCard`, *sticky* Live Preview `QuizCard`, panel tab `Waktu & Skor` / `MiniGameManager` (+ `MiniGameSandboxModal`) / `PowerUpManager` (+ `PowerUpSandboxModal`), serta modal sukses `AnimatedModal` (Salin Token 6 Digit). | Tampil |
| `/Play/[code]` (*Lobby*) | Login | `QuizLobbyView` Dual-Theme (header visual banner penuh/pola titik, `ThemeToggle`, kode 6 digit, 3 stat semantik `AppIcon`, sakelar 13 Mini-Game untuk Latihan, tata tertib anti-curang untuk Ulangan, tombol tactile 3D). | Tampil |
| `/Play/[code]` (*Playing — Latihan*) | Login | `LatihanArenaView` Dual-Theme lebar lega (`max-w-[1440px]`, `pb-40`, HUD semantik + `ThemeToggle` + modal keluar `AnimatedModal`, kartu soal adaptif gambar *landscape* atas vs kotak/vertikal 2 kolom kiri-kanan + zoom `AnimatedModal`, opsi A–D tactile, `LatihanMiniGameArena` → 13 modul `components/minigames/`), `ShopPowerUpBag` (`AnimatedModal`) + 3-Slot Inventory berikon `PowerUpSvgIcon` (kanan bawah), `SpinningWheelModal` Horizontal Arcade Roulette Spinner (`AnimatedModal` `max-w-4xl`, 4,3 dtk tersinkron SFX, `PowerUpSvgIcon`, `Confetti`, tombol Lewati Animasi). | **Tampil + Reaksi Jawaban Real-Time** |
| `/Play/[code]` (*Playing — Ulangan*) | Login | `UlanganArenaView` (workspace CBT layar penuh, navigasi grid soal, penanda ragu-ragu, modal peringatan pengawas 5 detik). | **Disembunyikan Otomatis** |
| `/Play/[code]` (*Finished*) | Login | `QuizFinishedView` Dual-Theme (badge Rank `D`–`S`, `NumberTicker` poin/nilai/koin, `Confetti`, diagram donat SVG akurasi adaptif, panel *Leaderboard* Latihan, tombol aksi tactile). | **Tampil + Evaluasi Nilai & Rank** |
| `/Class`, `/Class/[id]`, `.../item/[contentId]`, `.../submissions` | Login | `ClassCard`, `ClassActionModal`, `CreateClassContentModal`, `ClassContentCard`, panel unggah tugas multi-file, panel penilaian guru `0–100`, komentar kelas & pribadi. | Tampil |
| `/Shop` | Login | Filter kategori & `★ Langka`, 24 kartu Power-Up berikon neon (`ShopIcons`), indikator stok dimiliki, banner klaim `+500 Koin`. | Tampil |
| `/Achievement` | Login | `AchievementProfileCard` (XP, Level, Peringkat), `ChallengeListCard` (5 misi), `BadgeGridCard` & `BadgeMedallion` (16 badge). | Tampil |
| `/Progress` | Login | Bento KPI XP/Akurasi/Streak, `ScoreComparisonBarChart`, `SpeedAccuracyTrendCard`, `TargetMasteryCard`, `ActivityCalendarCard`. | Tampil |
| `/Account` | Login | Form ubah nama & 5 jenjang, `AvatarPickerModal` (12 avatar SVG + upload galeri), daftar kuis buatan sendiri + salin kode 6 digit. | Tampil |
| `/Credit` | Login | Kisah & Visi QuizRush, kartu profil live tim pengembang (`Muhammad Kausar` & `Samuel Georgiou`) dengan `DeveloperBadge`. | Tampil |
| `/Admin` | Khusus `Admin` | KPI global sistem, tabel pengguna + modal inspeksi (password tersamarkan) + *Ban/Unban*, manajemen semua kuis & kelas, serta modal *Reset Website*. | Tampil (+ Shortcut Admin) |

---

### 4.3 Spesifikasi Komponen Global & Bot Navigasi Burung Hantu (Rushi)

1. **Maskot & Widget Bot Navigasi (`QuizRushOwlMascot.tsx` & `QuizRushOwlBot.tsx`)**
   - **Posisi & Ukuran**: Melayang tetap di pojok kiri bawah (`fixed bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-45`), berbentuk karakter burung hantu QuizRush bertopi toga sarjana, berkacamata cyan neon, dan beremblem petir di dada **tanpa bingkai kotak** (*borderless*), berukuran **`80px × 80px` (`w-20 h-20`) di mobile** dan **`96px × 96px` (`sm:w-24 sm:h-24`) di desktop**.
   - **9 State Ekspresi & Glow (`OwlMood`)**:
     - `idle` / `greeting` / `excited`: Mata bulat berkedip halus, pendaran cahaya *cyan* kosmik, animasi mengapung lembut (`animate-owl-float`).
     - `correct` / `celebrate`: Mata melengkung bahagia (`^ ^`), pipi merona, sayap mengepak naik, partikel bintang/konfeti (+ mahkota emas saat kombo `≥3x` atau Rank `S`/`A`), pendaran *emerald* neon, animasi melompat (`animate-owl-happy-hop`).
     - `partial` / `alert` / `encourage`: Iris mata dan pendaran *amber* hangat untuk jawaban esai sebagian benar, penyelamatan *Second Chance* / *Nyawa Ekstra*, atau motivasi Rank `C`/`D`.
     - `wrong`: Mata empatik (`> <`), tetes keringat biru, sayap turun, pendaran *rose* kemerahan, dan animasi goyang halus (`animate-owl-sad-wobble`).
   - **Panel Shortcut Navigasi**: Terbuka di atas maskot saat burung hantu diklik, memuat kolom input cepat **Kode Kuis 6 Digit**, grid 2 kolom pintasan ke seluruh halaman aplikasi (otomatis menyorot halaman aktif dan menyesuaikan role `Student` / `Teacher` / `Admin`), serta tombol **Lipat ke Tepi** yang dapat meminimalkan bot ke sisi kiri layar (dan otomatis muncul kembali saat ada reaksi baru di Quiz Latihan).
   - **Kepatuhan Next.js 16 (`cacheComponents`)**: `OwlBotProvider` bebas dari hook URL sehingga tidak memblokir *prerendering*, sedangkan `QuizRushOwlBot` dibungkus `<Suspense fallback={null}>` di `app/layout.tsx`.

2. **Dialog Pop-up Terpusat (`PopupProvider.tsx` & `QuizRushPopup.tsx`)**
   - Menggantikan `window.alert` / `window.confirm` bawaan browser dengan modal bertema *Dark Cosmic Neon* (`z-100`) lengkap dengan ilustrasi maskot SVG untuk varian `success`, `warning`, `error`, dan `confirm`.

3. **Modal Fitur Reusable Beranimasi (`AnimatedModal.tsx`)**
   - Komponen pembungkus modal standar (`z-50`, React Portal ke `document.body`) berbasis `motion/react` (`AnimatePresence`) dengan animasi masuk *spring* (`stiffness: 360, damping: 28`), animasi keluar mulus (`0.2s`), pengunci scroll body (*ref-counted*), dukungan `Escape` & klik backdrop, gaya kartu adaptif Dark/Light Mode (`#151C2E` / `#FFFFFF`, `border-b-4`), serta strip aksen kategori di tepi atas. Diterapkan pada `ClassActionModal`, `CreateQuizModal`, dan `DailyChallengeSection`, serta menjadi pola baku di `MASTER.md` untuk seluruh halaman berikutnya.

---

### 4.4 Wireframe Tata Letak Antarmuka

#### A. Wireframe Global Halaman Aplikasi & Panel Shortcut Bot Burung Hantu Rushi

```svg
<svg viewBox="0 0 820 440" width="820" height="440" role="img" aria-label="Wireframe Dashboard QuizRush dengan Bot Navigasi Burung Hantu Rushi di pojok kiri bawah">
  <rect x="0" y="0" width="820" height="440" rx="14" fill="#0b1026" stroke="#22d3ee" stroke-opacity="0.4"/>
  <!-- Top Navbar -->
  <rect x="14" y="12" width="792" height="44" rx="10" fill="#111834" stroke="#22d3ee" stroke-opacity="0.35"/>
  <text x="28" y="39" font-family="sans-serif" font-size="13" font-weight="bold" fill="#22d3ee">QuizRush</text>
  <rect x="115" y="21" width="175" height="26" rx="13" fill="#1a2342" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="130" y="38" font-family="sans-serif" font-size="11" fill="#94a3b8">Temukan quiz...</text>
  <text x="315" y="38" font-family="sans-serif" font-size="11" fill="#e2e8f0">Beranda   Achievement   My Progress   Kelas   Kredit/Admin</text>
  <rect x="690" y="21" width="102" height="26" rx="13" fill="#06b6d4"/>
  <text x="712" y="38" font-family="sans-serif" font-size="11" font-weight="bold" fill="#071324">+ Buat Quiz</text>

  <!-- Main Content Left (8 Cols) -->
  <rect x="24" y="70" width="510" height="112" rx="16" fill="#162044" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="42" y="98" font-family="sans-serif" font-size="14" font-weight="bold" fill="#f8fafc">Hero Carousel Promo Otomatis (4 Slide)</text>
  <text x="42" y="120" font-family="sans-serif" font-size="11" fill="#94a3b8">13 Mini-Game Arena • Tantangan Harian • Power-Up Shop • Ruang Kelas</text>

  <rect x="24" y="196" width="510" height="110" rx="16" fill="#151c36" stroke="#6366f1" stroke-opacity="0.3"/>
  <text x="42" y="222" font-family="sans-serif" font-size="13" font-weight="bold" fill="#f8fafc">Kuis Pilihan (Rekomendasi / Quiz Guru / Public / Semua)</text>
  <rect x="42" y="236" width="150" height="56" rx="10" fill="#1d2852"/>
  <rect x="204" y="236" width="150" height="56" rx="10" fill="#1d2852"/>
  <rect x="366" y="236" width="150" height="56" rx="10" fill="#1d2852"/>

  <rect x="24" y="318" width="510" height="98" rx="16" fill="#1a1842" stroke="#fbbf24" stroke-opacity="0.4"/>
  <text x="42" y="346" font-family="sans-serif" font-size="13" font-weight="bold" fill="#fde047">Tantangan Harian • 10 Soal Acak Unik (+100 Koin)</text>
  <text x="42" y="368" font-family="sans-serif" font-size="11" fill="#cbd5e1">Reset otomatis 00:00 WIB • Terkunci 1x sehari • Pembahasan Fun Fact</text>

  <!-- Right Column (4 Cols) -->
  <rect x="548" y="70" width="248" height="196" rx="16" fill="#151c36" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="566" y="96" font-family="sans-serif" font-size="13" font-weight="bold" fill="#f8fafc">Statistik &amp; Profil Pengguna</text>
  <circle cx="672" cy="158" r="36" fill="#0e1430" stroke="#22d3ee" stroke-width="2"/>
  <text x="649" y="162" font-family="sans-serif" font-size="12" font-weight="bold" fill="#ffcf40">KOIN</text>
  <rect x="588" y="212" width="168" height="26" rx="13" fill="#f59e0b"/>
  <text x="608" y="229" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0b1026">Klaim +500 Koin Harian</text>

  <rect x="548" y="280" width="248" height="136" rx="16" fill="#151c36" stroke="#34d399" stroke-opacity="0.3"/>
  <text x="566" y="306" font-family="sans-serif" font-size="13" font-weight="bold" fill="#6ee7b7">Pintasan Ruang Kelas</text>
  <text x="566" y="328" font-family="sans-serif" font-size="11" fill="#94a3b8">Gabung Kode 6 Karakter / Daftar Kelas</text>

  <!-- Floating Owl Bot Overlay (Bottom Left, Borderless Mascot + Bubble/Shortcut) -->
  <rect x="20" y="232" width="235" height="106" rx="16" fill="#0e1430" stroke="#22d3ee" stroke-width="1.8"/>
  <text x="34" y="255" font-family="sans-serif" font-size="11" font-weight="bold" fill="#22d3ee">Rushi • Bot Navigasi &amp; Reaksi</text>
  <text x="34" y="274" font-family="sans-serif" font-size="10" fill="#e2e8f0">Balon Komentar / Panel Shortcut:</text>
  <text x="34" y="291" font-family="sans-serif" font-size="10" fill="#94a3b8">• Input Cepat Kode Kuis 6 Digit</text>
  <text x="34" y="307" font-family="sans-serif" font-size="10" fill="#94a3b8">• Grid 8-9 Menu Pintasan Aplikasi</text>
  <text x="34" y="323" font-family="sans-serif" font-size="10" fill="#34d399">• Reaksi Benar/Salah &amp; Nilai Latihan</text>

  <!-- Borderless Owl Mascot Silhouette (80-96px) -->
  <polygon points="62,346 88,354 62,362 36,354" fill="#0a132b" stroke="#38bdf8" stroke-width="1.2"/>
  <circle cx="62" cy="388" r="28" fill="#0f61e9" stroke="#38bdf8" stroke-width="1.5"/>
  <circle cx="52" cy="382" r="8" fill="#f8fafc"/>
  <circle cx="72" cy="382" r="8" fill="#f8fafc"/>
  <circle cx="52" cy="382" r="3.5" fill="#050a19"/>
  <circle cx="72" cy="382" r="3.5" fill="#050a19"/>
  <polygon points="58,390 66,390 62,397" fill="#fbbf24"/>
  <text x="100" y="393" font-family="sans-serif" font-size="11" font-weight="bold" fill="#67e8f9">Maskot Tanpa Kotak (80-96px)</text>
</svg>
```

#### B. Wireframe Perbandingan Arena Quiz Latihan vs Arena Quiz Ulangan

```svg
<svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="Perbandingan UI Arena Quiz Latihan dengan Bot Rushi aktif dan Arena Quiz Ulangan dengan Bot Rushi disembunyikan">
  <rect x="0" y="0" width="820" height="310" rx="14" fill="#0b1026"/>

  <!-- Left Panel: Quiz Latihan -->
  <rect x="14" y="14" width="388" height="282" rx="14" fill="#131033" stroke="#22d3ee" stroke-opacity="0.45"/>
  <text x="28" y="38" font-family="sans-serif" font-size="13" font-weight="bold" fill="#22d3ee">ARENA QUIZ LATIHAN (Gamifikasi Aktif)</text>
  <rect x="28" y="50" width="360" height="74" rx="12" fill="#191645" stroke="#818cf8" stroke-opacity="0.35"/>
  <text x="44" y="82" font-family="sans-serif" font-size="11" fill="#f8fafc">Soal PG / Esai + Gambar + 13 Mini-Game Interaktif</text>
  <text x="44" y="102" font-family="sans-serif" font-size="10" fill="#fbbf24">Streak • Poin • Nilai Dinamis • Timer Bar</text>
  <rect x="28" y="134" width="174" height="54" rx="10" fill="#1a1642" stroke="#22d3ee" stroke-opacity="0.5"/>
  <text x="88" y="165" font-family="sans-serif" font-size="11" fill="#e2e8f0">Opsi A / B</text>
  <rect x="214" y="134" width="174" height="54" rx="10" fill="#1a1642" stroke="#a855f7" stroke-opacity="0.5"/>
  <text x="274" y="165" font-family="sans-serif" font-size="11" fill="#e2e8f0">Opsi C / D</text>

  <!-- Bottom-Left Owl Reaction in Latihan -->
  <rect x="28" y="202" width="192" height="44" rx="10" fill="#0e2d2b" stroke="#34d399"/>
  <text x="38" y="221" font-family="sans-serif" font-size="10" font-weight="bold" fill="#6ee7b7">Rushi: Jawaban Benar! +145 Poin</text>
  <text x="38" y="236" font-family="sans-serif" font-size="9" fill="#cbd5e1">Hoot-hoot! Kombo 3x beruntun!</text>
  <circle cx="48" cy="268" r="16" fill="#0f61e9" stroke="#34d399" stroke-width="1.5"/>
  <text x="70" y="272" font-family="sans-serif" font-size="10" fill="#6ee7b7">Rushi Aktif (Kiri Bawah)</text>

  <!-- Bottom-Right PowerUp Dock in Latihan -->
  <rect x="242" y="236" width="146" height="46" rx="10" fill="#100d29" stroke="#818cf8" stroke-opacity="0.5"/>
  <text x="252" y="256" font-family="sans-serif" font-size="9" font-weight="bold" fill="#67e8f9">Tas Shop + 3-Slot Power-Up</text>
  <text x="252" y="271" font-family="sans-serif" font-size="9" fill="#94a3b8">(Pojok Kanan Bawah)</text>

  <!-- Right Panel: Quiz Ulangan -->
  <rect x="418" y="14" width="388" height="282" rx="14" fill="#131033" stroke="#a855f7" stroke-opacity="0.45"/>
  <text x="432" y="38" font-family="sans-serif" font-size="13" font-weight="bold" fill="#c084fc">ARENA QUIZ ULANGAN (Fullscreen CBT)</text>
  <rect x="432" y="50" width="242" height="178" rx="12" fill="#0e0b29" stroke="#6366f1" stroke-opacity="0.35"/>
  <text x="446" y="78" font-family="sans-serif" font-size="11" fill="#f8fafc">Lembar Soal Formal PG / Uraian</text>
  <text x="446" y="100" font-family="sans-serif" font-size="10" fill="#94a3b8">• Tanpa Power-Up &amp; Tanpa Mini-Game</text>
  <text x="446" y="118" font-family="sans-serif" font-size="10" fill="#fbbf24">• Tombol Tandai Ragu-ragu</text>
  <text x="446" y="136" font-family="sans-serif" font-size="10" fill="#fda4af">• Sensor Fullscreen, Tab &amp; Blur (Maks 3x)</text>

  <rect x="684" y="50" width="108" height="178" rx="12" fill="#0e0b29" stroke="#6366f1" stroke-opacity="0.35"/>
  <text x="696" y="74" font-family="sans-serif" font-size="10" font-weight="bold" fill="#93c5fd">Navigasi Soal</text>
  <text x="696" y="96" font-family="sans-serif" font-size="9" fill="#6ee7b7">[1] [2] [3]</text>
  <text x="696" y="114" font-family="sans-serif" font-size="9" fill="#fde047">[4] [5] [6]</text>
  <rect x="694" y="192" width="88" height="24" rx="6" fill="#10b981"/>
  <text x="706" y="208" font-family="sans-serif" font-size="9" font-weight="bold" fill="#071324">Kumpulkan</text>

  <rect x="432" y="242" width="360" height="40" rx="10" fill="#1e1538" stroke="#f43f5e" stroke-opacity="0.45"/>
  <text x="448" y="266" font-family="sans-serif" font-size="10" font-weight="bold" fill="#fda4af">Bot Navigasi Rushi Otomatis Disembunyikan Selama Mengerjakan Ulangan</text>
</svg>
```

---

### 4.5 Design System "Vibrant Tactile Arcade Dark"

| Aspek Desain | Spesifikasi Implementasi (`app/globals.css`, `app/layout.tsx`, & `design-system/quizrush/MASTER.md`) |
|---|---|
| **Palet Latar & Permukaan** | **Dual-Theme High-Separation**: Dark (`.dark`, default) Canvas `#0B101D`, Surface `#151C2E`, Elevated `#1E2740`, Inset `#0F1525`, tactile lip `#070B14`; Light (`:root`) Canvas `#E8EEF7`, Surface `#FFFFFF`, Elevated `#F8FAFC`, Inset `#EFF4FB`, border `1.5px solid #CBD5E1`, tactile `border-b-4` + `shadow-sm`, teks `#0F172A` & `#475569`. Saklar tema `ThemeToggle` di Navbar (`ThemeProvider` + `localStorage['quizrush_theme']`). |
| **Semantic Color Coding Solid** | **Biru `#3B82F6`** (CTA utama, navigasi aktif, focus ring) · **Amber `#F59E0B`** (Koin, Bonus Harian, Shop, Rank `S`) · **Emerald `#10B981`** (Progres, Selesai, Latihan, Kelas) · **Coral/Oranye `#F97316`** (Streak & Tantangan Harian) · **Violet `#8B5CF6`** (Power-Up, Wheel, Quiz Guru, XP) · **Rose `#F43F5E`** (Salah & peringatan). |
| **Tipografi & Angka** | `Outfit` (`--font-heading`) untuk judul/display, `Inter` (`--font-sans`) untuk UI/body, dan `JetBrains Mono` (`--font-mono`) untuk kode 6 digit & timer. Seluruh angka statistik, timer, skor, dan koin wajib menggunakan `tabular-nums` (`.num-tabular`). |
| **Hierarki Layer (`z-index`)** | `z-0` Latar (`Background` + `FloatingBackgroundIcons`) → `z-10`/`z-20` Konten halaman → `z-40` `DashboardNavbar` & Dock Power-Up (`bottom-right`) → **`z-45` Bot Navigasi Burung Hantu Rushi (`bottom-left`)** → `z-50` Modal fitur → `z-100` Dialog global `QuizRushPopup`. |
| **Animasi & Aksesibilitas** | **Sistem 3 Lapisan Ikon Offline** (`AppIcon.tsx` + `app-icon-data.ts`: Fluent Color untuk gamifikasi, Solar `bold-duotone` untuk navigasi & kontrol UI, Tabler tipis untuk `FloatingBackgroundIcons.tsx`), efek tekan fisik *tactile* (`border-b-4` + `active:translate-y-[2px]`), 4 ilustrasi vektor *bold-outline sticker* (`HeroIllustrations.tsx`), komponen Magic UI reusable (`NumberTicker`, `BorderBeam` 360°, `MagicCard`, `ShinyButton`, `fireConfettiBurst`), `focus-visible` solid `#3B82F6`, `@media (prefers-reduced-motion: reduce)`, serta keyframes `animate-quizrush-*` dan `animate-owl-*`. |

---

## 5. Protokol Pembaruan Living PRD Saat Penambahan Fitur

Dokumen ini dirancang sebagai **Living PRD** yang diikat oleh aturan workspace (`GEMINI.md` dan `my-app/AGENTS.md`). Setiap kali pengembang atau asisten AI menambahkan, mengubah, atau menghapus fitur pada QuizRush, pembaruan berikut **wajib dilakukan pada sesi pengerjaan yang sama**:

1. **Naikkan Versi & Catat di Tabel Riwayat Revisi**: Tambahkan baris versi baru beserta tanggal dan ringkasan fitur yang ditambahkan/diubah.
2. **Perbarui Bagian 1 (Business Process)**: Tambahkan atau sesuaikan *Functional Requirement (`FR-xx`)*, *Business Rule (`BR-xx`)*, matriks RBAC, atau fase proses *To-Be* jika aturan bisnis bertambah.
3. **Perbarui Bagian 2 (BPMN)**: Sesuaikan diagram Mermaid yang terdampak atau tambahkan subbab BPMN baru apabila fitur memperkenalkan alur kerja baru antar-pengguna dan sistem.
4. **Perbarui Bagian 3 (ERD)**: Setiap perubahan pada `my-app/my-Quiz-R/prisma/schema.prisma` (tabel baru, kolom baru, enum baru, relasi, atau transaksi atomik) wajib langsung tercermin pada diagram `erDiagram` dan tabel Kamus Data.
5. **Perbarui Bagian 4 (UI Design)**: Setiap penambahan halaman/rute Next.js, modal, komponen global, perubahan posisi/ukuran elemen utama, atau token desain wajib diperbarui pada Sitemap, tabel spesifikasi layar, dan wireframe.
