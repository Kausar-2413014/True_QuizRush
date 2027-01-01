# 04 — UI Design (Sitemap, Spesifikasi Layar, Wireframe & Design System) QuizRush

> **Bagian Terpisah dari Living PRD QuizRush (`Versi 2.10.0` · Terakhir Diperbarui: `2027-01-02`)**
> Dokumen induk: [PRD_QuizRush.md](./PRD_QuizRush.md) · Dokumen terkait: [01_Business_Process.md](./01_Business_Process.md) · [02_BPMN.md](./02_BPMN.md) · [03_ERD.md](./03_ERD.md)

---

## 1. Arsitektur Informasi & Sitemap Aplikasi (Next.js App Router)

```mermaid
graph TD
  Root["/ (Redirect Otomatis proxy.ts)"] --> Auth["/Login (Login & Sign Up)"]
  Auth --> FP["/Login/ForgotPassword"]
  Auth --> RP["/Login/ResetPassword"]

  Auth -->|Login Berhasil + Aktifkan Bot Rushi| Dash["/Dashboard (Beranda Utama)"]

  subgraph GlobalShell["Komponen Global Pasca-Login (RootLayout)"]
    Popup["QuizRushPopup (Dialog Maskot z-100)"]
    OwlBot["QuizRushOwlBot — Rushi (Pojok Kiri Bawah z-45, Sembunyi Saat Ulangan)"]
  end

  Dash --> Play["/Play/[code] (Lobby -> Arena Latihan / Ulangan -> Hasil & Leaderboard)"]
  Dash --> Create["/Createquiz (Quiz Studio PG/Esai, Mini-Game, Power-Up, Import/Export)"]
  Dash --> Cls["/Class (Daftar Kelas & Gabung Kode)"]
  Cls --> ClsDetail["/Class/[id] (Materi, Tugas, Ulangan, Pengumuman)"]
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

## 2. Spesifikasi Rute Halaman & Visibilitas Bot Rushi

| Rute App Router | Akses | Komponen Utama & Fungsi Antarmuka | Status Bot Rushi |
|---|---|---|---:|
| `/`, `/Login`, `/Login/ForgotPassword`, `/Login/ResetPassword` | Publik | `LoginForm`, `SignUpForm`, pemulihan sandi, `Background` ikon edukasi melayang. | Disembunyikan |
| `/Dashboard` | Login | `DashboardNavbar`, `GameCodeInput` (indikator fokus `focus-within` hanya pada container luar melengkung tanpa outline persegi di dalam `<input>`), Hero Carousel 4 slide, tab eksplorasi `QuizCard` (eksklusif `PUBLIC` non-`Ulangan`, mendukung tampilan penuh banner `object-cover` + scrim), `DailyChallengeSection` (modal `AnimatedModal` 10 soal + transisi soal + Confetti), `UserProfileCard`, `QuickJoinClassCard` (`ClassActionModal` via `AnimatedModal`), `CreateQuizModal` (via `AnimatedModal`). | Tampil + Sapaan |
| `/Createquiz` | Login | Studio 2 kolom Dual-Theme: *Sticky Action Sub-Header*, kartu Identitas + Visibilitas (`PUBLIC`/`PRIVATE`) + `QuizBannerPicker` (10 SVG preset + upload maks. 3 MB), `QuizFileImportExportBar` collapsible (`.qrquiz v2.0` & `.csv`), `QuestionEditorCard`, *sticky* Live Preview `QuizCard`, panel tab `Waktu & Skor` / `MiniGameManager` (+ `MiniGameSandboxModal`) / `PowerUpManager` (+ `PowerUpSandboxModal`), serta modal sukses `AnimatedModal` (Salin Token 6 Digit). | Tampil |
| `/Play/[code]` (*Lobby*) | Login | `QuizLobbyView` Dual-Theme (banner visual penuh/pola titik, `ThemeToggle`, kode 6 digit, 3 stat semantik `AppIcon`, sakelar 13 Mini-Game untuk Latihan, tata tertib anti-curang untuk Ulangan, tombol tactile 3D). | Tampil |
| `/Play/[code]` (*Playing — Latihan*) | Login | `LatihanArenaView` Dual-Theme lebar lega (`max-w-[1440px]`, `pb-40`, HUD semantik + `ThemeToggle` + modal keluar `AnimatedModal`, kartu soal adaptif gambar *landscape* atas vs kotak/vertikal 2 kolom kiri-kanan + zoom `AnimatedModal`, router `LatihanMiniGameArena` → 13 modul di `components/minigames/`), `ShopPowerUpBag` (`AnimatedModal`) + 3-Slot Inventory berikon `PowerUpSvgIcon` (kanan bawah), `SpinningWheelModal` Horizontal Arcade Roulette Spinner (`AnimatedModal` `max-w-4xl`, 4,3 dtk tersinkron SFX, 12 `PowerUpSvgIcon` unik, `Confetti`, tombol Lewati Animasi). | **Tampil + Reaksi Jawaban Real-Time** |
| `/Play/[code]` (*Playing — Ulangan*) | Login | `UlanganArenaView` (workspace CBT layar penuh, navigasi grid soal, ragu-ragu, modal pengawas 5 detik). | **Disembunyikan Otomatis** |
| `/Play/[code]` (*Finished*) | Login | `QuizFinishedView` Dual-Theme (badge Rank `D`–`S`, `NumberTicker`, `Confetti`, diagram donat akurasi adaptif, panel *Leaderboard* Latihan, tombol aksi tactile). | **Tampil + Evaluasi Nilai & Rank** |
| `/Class`, `/Class/[id]`, `.../item/[contentId]`, `.../submissions` | Login | `ClassCard`, `ClassActionModal`, `CreateClassContentModal`, `ClassContentCard`, submisi multi-file, penilaian guru, komentar kelas & pribadi. | Tampil |
| `/Shop` | Login | Filter kategori & `★ Langka`, 24 kartu Power-Up neon (`ShopIcons`), indikator stok, klaim `+500 Koin`. | Tampil |
| `/Achievement` | Login | `AchievementProfileCard`, `ChallengeListCard` (5 misi), `BadgeGridCard` & `BadgeMedallion` (16 badge). | Tampil |
| `/Progress` | Login | Bento KPI XP/Akurasi/Streak, `ScoreComparisonBarChart`, `SpeedAccuracyTrendCard`, `TargetMasteryCard`, `ActivityCalendarCard`. | Tampil |
| `/Account` | Login | Form edit nama & 5 jenjang, `AvatarPickerModal` (12 avatar SVG + upload galeri), daftar kuis buatan sendiri + salin kode 6 digit. | Tampil |
| `/Credit` | Login | Kisah & Visi QuizRush, kartu profil live tim pengembang (`Muhammad Kausar` & `Samuel Georgiou`) dengan `DeveloperBadge`. | Tampil |
| `/Admin` | Khusus `Admin` | KPI global, tabel pengguna + inspeksi (password tersamarkan) + *Ban/Unban*, moderasi kuis/kelas, *Reset Website*. | Tampil (+ Shortcut Admin) |

---

## 3. Spesifikasi Komponen Global & Bot Navigasi Burung Hantu (Rushi)

1. **Bot Navigasi Burung Hantu (`QuizRushOwlMascot.tsx` & `QuizRushOwlBot.tsx`)**
   - **Posisi & Bentuk**: Pojok kiri bawah layar (`fixed bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-45`), tampil bebas **tanpa kotak/bingkai** berukuran **`80px × 80px` (`w-20 h-20`) di mobile** dan **`96px × 96px` (`sm:w-24 sm:h-24`) di desktop**.
   - **9 Ekspresi & Glow Dinamis (`OwlMood`)**:
     - `idle` / `greeting` / `excited`: Mata berkedip lembut, pendaran *cyan*, animasi `animate-owl-float`.
     - `correct` / `celebrate`: Mata bahagia (`^ ^`), pipi merona, sayap mengepak, bintang/konfeti (+ mahkota emas pada kombo `≥3x` / Rank `S`–`A`), pendaran *emerald*, animasi `animate-owl-happy-hop`.
     - `partial` / `alert` / `encourage`: Pendaran *amber* hangat untuk jawaban esai sebagian benar, penyelamat Power-Up, atau motivasi Rank `C`–`D`.
     - `wrong`: Mata empatik (`> <`), tetes keringat biru, sayap turun, pendaran *rose*, animasi `animate-owl-sad-wobble`.
   - **Panel Shortcut Navigasi**: Terbuka di atas maskot saat diklik, berisi input cepat **Kode Kuis 6 Digit**, grid 2 kolom pintasan seluruh halaman sesuai peran (`Student`/`Teacher`/`Admin`), dan tombol **Lipat ke Tepi**.
   - **Kompatibilitas Next.js 16**: `OwlBotProvider` bebas hook URL; `QuizRushOwlBot` dibungkus `<Suspense fallback={null}>` di `app/layout.tsx`.

2. **Dialog Pop-up Maskot (`PopupProvider.tsx` & `QuizRushPopup.tsx`)**
   - Modal global (`z-100`) berilustrasi maskot SVG untuk varian `success`, `warning`, `error`, dan `confirm`.

3. **Modal Fitur Reusable Beranimasi (`AnimatedModal.tsx`)**
   - Pembungkus modal global (`z-50`, React Portal ke `document.body`) berbasis `motion/react` (`AnimatePresence`) dengan animasi masuk spring (`stiffness: 360, damping: 28`), animasi keluar mulus (`0.2s`), *ref-counted body scroll lock*, dukungan `Escape` & klik backdrop, ukuran fleksibel (`sm`–`5xl`, `wide`, `maxWidthClass`), adaptif Dark/Light Mode (`#151C2E` / `#FFFFFF`, `border-b-4`), dan strip aksen kategori di tepi atas. Digunakan pada seluruh modal Dashboard (`ClassActionModal`, `CreateQuizModal`, `DailyChallengeSection`) dan `/Createquiz` (`MiniGameSandboxModal`, `PowerUpSandboxModal`, modal sukses token).

---

## 4. Wireframe Antarmuka (SVG)

### A. Wireframe Dashboard + Bot Navigasi Rushi (Pojok Kiri Bawah, Tanpa Kotak)

```svg
<svg viewBox="0 0 820 440" width="820" height="440" role="img" aria-label="Wireframe Dashboard QuizRush dengan Bot Navigasi Burung Hantu Rushi di pojok kiri bawah">
  <rect x="0" y="0" width="820" height="440" rx="14" fill="#0b1026" stroke="#22d3ee" stroke-opacity="0.4"/>
  <rect x="14" y="12" width="792" height="44" rx="10" fill="#111834" stroke="#22d3ee" stroke-opacity="0.35"/>
  <text x="28" y="39" font-family="sans-serif" font-size="13" font-weight="bold" fill="#22d3ee">QuizRush</text>
  <rect x="115" y="21" width="175" height="26" rx="13" fill="#1a2342" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="130" y="38" font-family="sans-serif" font-size="11" fill="#94a3b8">Temukan quiz...</text>
  <text x="315" y="38" font-family="sans-serif" font-size="11" fill="#e2e8f0">Beranda   Achievement   My Progress   Kelas   Kredit/Admin</text>
  <rect x="690" y="21" width="102" height="26" rx="13" fill="#06b6d4"/>
  <text x="712" y="38" font-family="sans-serif" font-size="11" font-weight="bold" fill="#071324">+ Buat Quiz</text>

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

  <rect x="548" y="70" width="248" height="196" rx="16" fill="#151c36" stroke="#22d3ee" stroke-opacity="0.3"/>
  <text x="566" y="96" font-family="sans-serif" font-size="13" font-weight="bold" fill="#f8fafc">Statistik &amp; Profil Pengguna</text>
  <circle cx="672" cy="158" r="36" fill="#0e1430" stroke="#22d3ee" stroke-width="2"/>
  <text x="649" y="162" font-family="sans-serif" font-size="12" font-weight="bold" fill="#ffcf40">KOIN</text>
  <rect x="588" y="212" width="168" height="26" rx="13" fill="#f59e0b"/>
  <text x="608" y="229" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0b1026">Klaim +500 Koin Harian</text>

  <rect x="548" y="280" width="248" height="136" rx="16" fill="#151c36" stroke="#34d399" stroke-opacity="0.3"/>
  <text x="566" y="306" font-family="sans-serif" font-size="13" font-weight="bold" fill="#6ee7b7">Pintasan Ruang Kelas</text>
  <text x="566" y="328" font-family="sans-serif" font-size="11" fill="#94a3b8">Gabung Kode 6 Karakter / Daftar Kelas</text>

  <rect x="20" y="232" width="235" height="106" rx="16" fill="#0e1430" stroke="#22d3ee" stroke-width="1.8"/>
  <text x="34" y="255" font-family="sans-serif" font-size="11" font-weight="bold" fill="#22d3ee">Rushi • Bot Navigasi &amp; Reaksi</text>
  <text x="34" y="274" font-family="sans-serif" font-size="10" fill="#e2e8f0">Balon Komentar / Panel Shortcut:</text>
  <text x="34" y="291" font-family="sans-serif" font-size="10" fill="#94a3b8">• Input Cepat Kode Kuis 6 Digit</text>
  <text x="34" y="307" font-family="sans-serif" font-size="10" fill="#94a3b8">• Grid 8-9 Menu Pintasan Aplikasi</text>
  <text x="34" y="323" font-family="sans-serif" font-size="10" fill="#34d399">• Reaksi Benar/Salah &amp; Nilai Latihan</text>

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

### B. Wireframe Perbandingan Arena Quiz Latihan vs Arena Quiz Ulangan

```svg
<svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="Perbandingan UI Arena Quiz Latihan dengan Bot Rushi aktif dan Arena Quiz Ulangan dengan Bot Rushi disembunyikan">
  <rect x="0" y="0" width="820" height="310" rx="14" fill="#0b1026"/>
  <rect x="14" y="14" width="388" height="282" rx="14" fill="#131033" stroke="#22d3ee" stroke-opacity="0.45"/>
  <text x="28" y="38" font-family="sans-serif" font-size="13" font-weight="bold" fill="#22d3ee">ARENA QUIZ LATIHAN (Gamifikasi Aktif)</text>
  <rect x="28" y="50" width="360" height="74" rx="12" fill="#191645" stroke="#818cf8" stroke-opacity="0.35"/>
  <text x="44" y="82" font-family="sans-serif" font-size="11" fill="#f8fafc">Soal PG / Esai + Gambar + 13 Mini-Game Interaktif</text>
  <text x="44" y="102" font-family="sans-serif" font-size="10" fill="#fbbf24">Streak • Poin • Nilai Dinamis • Timer Bar</text>
  <rect x="28" y="134" width="174" height="54" rx="10" fill="#1a1642" stroke="#22d3ee" stroke-opacity="0.5"/>
  <text x="88" y="165" font-family="sans-serif" font-size="11" fill="#e2e8f0">Opsi A / B</text>
  <rect x="214" y="134" width="174" height="54" rx="10" fill="#1a1642" stroke="#a855f7" stroke-opacity="0.5"/>
  <text x="274" y="165" font-family="sans-serif" font-size="11" fill="#e2e8f0">Opsi C / D</text>
  <rect x="28" y="202" width="192" height="44" rx="10" fill="#0e2d2b" stroke="#34d399"/>
  <text x="38" y="221" font-family="sans-serif" font-size="10" font-weight="bold" fill="#6ee7b7">Rushi: Jawaban Benar! +145 Poin</text>
  <text x="38" y="236" font-family="sans-serif" font-size="9" fill="#cbd5e1">Hoot-hoot! Kombo 3x beruntun!</text>
  <circle cx="48" cy="268" r="16" fill="#0f61e9" stroke="#34d399" stroke-width="1.5"/>
  <text x="70" y="272" font-family="sans-serif" font-size="10" fill="#6ee7b7">Rushi Aktif (Kiri Bawah)</text>
  <rect x="242" y="236" width="146" height="46" rx="10" fill="#100d29" stroke="#818cf8" stroke-opacity="0.5"/>
  <text x="252" y="256" font-family="sans-serif" font-size="9" font-weight="bold" fill="#67e8f9">Tas Shop + 3-Slot Power-Up</text>
  <text x="252" y="271" font-family="sans-serif" font-size="9" fill="#94a3b8">(Pojok Kanan Bawah)</text>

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

## 5. Design System "Vibrant Tactile Arcade Dark"

| Aspek Desain | Token & Implementasi (`app/globals.css`, `app/layout.tsx`, & `design-system/quizrush/MASTER.md`) |
|---|---|
| **Latar & Permukaan** | **Dual-Theme High-Separation**: Dark (`.dark`, default) Canvas `#0B101D`, Surface `#151C2E`, Elevated `#1E2740`, tactile lip `#070B14`; Light (`:root`) Canvas `#E8EEF7`, Surface `#FFFFFF`, border `1.5px solid #CBD5E1`, `border-b-4` + `shadow-sm`, teks `#0F172A`/`#475569`. Saklar `ThemeToggle` (`ThemeProvider`) di `DashboardNavbar`. |
| **Semantic Color Coding** | **Biru `#3B82F6`** (CTA & nav aktif) · **Amber `#F59E0B`** (Koin, Bonus Harian, Shop) · **Emerald `#10B981`** (Progres, Selesai, Latihan, Kelas) · **Coral `#F97316`** (Streak & Tantangan Harian) · **Violet `#8B5CF6`** (Power-Up, Wheel, Quiz Guru, XP) · **Rose `#F43F5E`** (Salah & peringatan). |
| **Tipografi** | `Outfit` (`--font-heading`), `Inter` (`--font-sans`), dan `JetBrains Mono` (`--font-mono`) + `tabular-nums` (`.num-tabular`) wajib untuk seluruh angka statistik, kode 6 digit, timer, poin, dan koin. |
| **Hierarki `z-index`** | `z-0` `Background` + `FloatingBackgroundIcons` → `z-10`/`z-20` Konten → `z-40` `DashboardNavbar` & Dock Power-Up (`bottom-right`) → **`z-45` Bot Rushi (`bottom-left`)** → `z-50` Modal Fitur → `z-100` `QuizRushPopup`. |
| **Animasi & Aksesibilitas** | **Sistem 3 Lapisan Ikon Offline** (`AppIcon.tsx`: Fluent Color gamifikasi, Solar `bold-duotone` UI, Tabler tipis background), tombol *tactile 3D press*, 4 ilustrasi vektor *bold-outline* (`HeroIllustrations.tsx`), Magic UI (`NumberTicker`, `BorderBeam`, `MagicCard`, `ShinyButton`, `Confetti`), `focus-visible` `#3B82F6`, `prefers-reduced-motion`, serta keyframes `animate-quizrush-*` dan `animate-owl-*`. |
