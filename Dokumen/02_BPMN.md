# 02 — BPMN (Business Process Model and Notation) QuizRush

> **Bagian Terpisah dari Living PRD QuizRush (`Versi 2.1.0` · Terakhir Diperbarui: `2026-12-28`)**
> Dokumen induk: [PRD_QuizRush.md](./PRD_QuizRush.md) · Dokumen terkait: [01_Business_Process.md](./01_Business_Process.md) · [03_ERD.md](./03_ERD.md) · [04_UI_Design.md](./04_UI_Design.md)

---

## Cara Membuka Diagram BPMN di Camunda Modeler

Seluruh 8 proses bisnis utama QuizRush telah disediakan dalam format standar **BPMN 2.0 XML (`.bpmn`)** lengkap dengan *Pool*, *Swimlane*, *Task*, *Exclusive Gateway*, *Start/End Event*, serta koordinat tata letak visual (`bpmndi:BPMNDiagram`) di dalam folder `./bpmn/`:

1. Buka aplikasi **Camunda Modeler** (Desktop atau `demo.bpmn.io`).
2. Pilih menu **File → Open File...** (atau *drag-and-drop*).
3. Arahkan ke folder `my-app/Dokumen/bpmn/` dan pilih salah satu file `.bpmn` pada daftar berikut.

### Daftar File BPMN 2.0 XML (Siap Buka di Camunda Modeler)

| No | Nama Proses BPMN | File Camunda (`.bpmn`) | Swimlanes / Aktor |
|---:|---|---|---|
| 2.1 | Autentikasi JWT, Proteksi Sesi Boot & Profil | [01_autentikasi_profil.bpmn](./bpmn/01_autentikasi_profil.bpmn) | Pengguna · Frontend (`proxy.ts` + OwlBot) · Backend (`AuthService`) |
| 2.2 | Penyusunan Quiz Studio & Pencarian Global | [02_quiz_studio_pencarian.bpmn](./bpmn/02_quiz_studio_pencarian.bpmn) | Pembuat Quiz · Backend (`Quizzes` & `Moderation`) |
| 2.3 | Arena Quiz Latihan, Power-Up, Leaderboard & Reaksi Bot Rushi | [03_arena_quiz_latihan_rushi.bpmn](./bpmn/03_arena_quiz_latihan_rushi.bpmn) | Pemain · Arena & Bot Rushi · Backend (`ProgressService`) |
| 2.4 | Arena Quiz Ulangan, Fullscreen Anti-Cheat & Penyembunyian Bot | [04_arena_quiz_ulangan_proctoring.bpmn](./bpmn/04_arena_quiz_ulangan_proctoring.bpmn) | Siswa · Proctor CBT & Kontrol Rushi · Backend (`Classes` & `Progress`) |
| 2.5 | Ruang Kelas Digital, Submisi Tugas & Penilaian Pengajar | [05_ruang_kelas_penilaian.bpmn](./bpmn/05_ruang_kelas_penilaian.bpmn) | Teacher · Student · Backend (`Classes` & `Moderation`) |
| 2.6 | Ekosistem Gamifikasi: Tantangan Harian, Shop, Achievement & Progress | [06_gamifikasi_shop_achievement.bpmn](./bpmn/06_gamifikasi_shop_achievement.bpmn) | Pengguna · Backend (`DailyChallenge`, `Shop`, `Achievement`, `Progress`) |
| 2.7 | Moderasi Konten Vulgar, Auto-Ban Bertingkat & Admin Panel | [07_moderasi_autoban_admin.bpmn](./bpmn/07_moderasi_autoban_admin.bpmn) | Pengguna · `ModerationService` & Guard · Admin Developer |
| 2.8 | Bot Navigasi Burung Hantu (Rushi) — Siklus Hidup, Shortcut & Reaksi | [08_bot_navigasi_rushi.bpmn](./bpmn/08_bot_navigasi_rushi.bpmn) | Pengguna Aplikasi · `OwlBotContext` & `QuizRushOwlBot` |

---

## Pratinjau Visual Mermaid & Narasi Alur Proses

### 2.1 Autentikasi JWT, Proteksi Sesi Boot & Profil
File Camunda: [01_autentikasi_profil.bpmn](./bpmn/01_autentikasi_profil.bpmn)

```mermaid
flowchart LR
  subgraph U["Pengguna"]
    A1(["START: Buka Aplikasi"]) --> A2["Input Login / Sign Up di /Login"]
    A6["Masuk /Dashboard & Kelola Profil /Account"] --> A7(["END: Sesi Aktif"])
  end
  subgraph FE["Frontend Next.js (proxy.ts + OwlBotContext)"]
    B1{"Cookie Sesi Boot Valid?"}
    B2["Simpan JWT & Emit quizrush:auth-change"]
    B3["Aktifkan Bot Rushi di Pojok Kiri Bawah + Sapaan"]
  end
  subgraph BE["Backend NestJS (AuthService)"]
    C1["Cek Status Ban & Verifikasi bcrypt"]
    C2{"Valid & Tidak Banned?"}
    C3["Tolak 401 / 403"]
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

### 2.2 Penyusunan Quiz Studio & Pencarian Global
File Camunda: [02_quiz_studio_pencarian.bpmn](./bpmn/02_quiz_studio_pencarian.bpmn)

```mermaid
flowchart TD
  Q1(["START: Buka /Createquiz"]) --> Q2["Susun Soal PG/Esai, Gambar, Mini-Game & Power-Up atau Impor .qrquiz/.csv"]
  Q2 --> Q3["Klik Simpan Quiz"]
  Q3 --> Q4{"Lolos Moderasi & Validasi DTO?"}
  Q4 -- "Tidak" --> Q4a["Tolak 400 / 403 Warning"] --> Q2
  Q4 -- "Ya" --> Q5["Paksa Mode Latihan jika Student"] --> Q6["Generate GameCode 6 Digit & Simpan DB"]
  Q6 --> Q7["Cari di Navbar / Shortcut Rushi -> /Play/[code]"] --> Q8(["END: Quiz Siap"])
```

---

### 2.3 Arena Quiz Latihan, Power-Up, Leaderboard & Reaksi Bot Rushi
File Camunda: [03_arena_quiz_latihan_rushi.bpmn](./bpmn/03_arena_quiz_latihan_rushi.bpmn)

```mermaid
flowchart TD
  L1(["START: Lobby Latihan"]) --> L2["Jawab Soal / Mini-Game & Gunakan Power-Up"]
  L2 --> L5{"Jawaban Benar?"}
  L5 -- "Ya / Sebagian" --> L6["Rushi Melompat + Komentar Benar/Streak + Suara Benar"] --> L8{"Streak 3x / 5 Soal?"}
  L5 -- "Salah" --> L5a{"Ada Second Chance / Nyawa Ekstra?"}
  L5a -- "Ya" --> L5b["Rushi: Diselamatkan! Pilih Ulang"] --> L2
  L5a -- "Tidak" --> L7["Rushi Empatik + Motivasi + Suara Salah"] --> L8
  L8 -- "Ya" --> L8a["Spinning Wheel 5 Detik (12 Power-Up)"] --> L9{"Ada Soal Lagi?"}
  L8 -- "Tidak" --> L9
  L9 -- "Ya" --> L2
  L9 -- "Tidak" --> L10["POST /progress + Koin + Leaderboard Submit #1"] --> L11["Hasil Rank D-S + Evaluasi Nilai Akhir Rushi"] --> L12(["END"])
```

---

### 2.4 Arena Quiz Ulangan, Fullscreen Anti-Cheat & Penyembunyian Bot
File Camunda: [04_arena_quiz_ulangan_proctoring.bpmn](./bpmn/04_arena_quiz_ulangan_proctoring.bpmn)

```mermaid
flowchart TD
  U1(["START: Buka Ulangan"]) --> U1a{"Sudah Submit 1x?"}
  U1a -- "Ya" --> U1b(["END: Akses Terkunci"])
  U1a -- "Tidak" --> U3["Masuk Fullscreen + Sembunyikan Bot Rushi"] --> U4["Kerjakan Soal CBT & Tandai Ragu-ragu"]
  U4 --> U5{"Keluar FS / Pindah Tab / Blur?"}
  U5 -- "Ya" --> U6{">= 3x atau > 5 Detik?"}
  U6 -- "Belum" --> U6a["Peringatan 5 Detik"] --> U4
  U6 -- "Ya" --> U7["Diskualifikasi Nilai = 0"] --> U9["POST submit-quiz & POST /progress"]
  U5 -- "Aman / Kumpul" --> U9 --> U10["Keluar Fullscreen + Munculkan Kembali Bot Rushi"] --> U12(["END: Tercatat"])
```

---

### 2.5 Ruang Kelas Digital, Submisi Tugas & Penilaian Pengajar
File Camunda: [05_ruang_kelas_penilaian.bpmn](./bpmn/05_ruang_kelas_penilaian.bpmn)

```mermaid
flowchart LR
  K1(["START: Buat Kelas Kode 6"]) --> K2["Posting Materi/Tugas/Ulangan (Maks 10 File)"]
  K2 --> K3["Siswa Gabung & Unggah Tugas"] --> K5["Validasi File, Tenggat & Moderasi"]
  K5 --> K6["Guru Periksa di /submissions"] --> K7{"Keputusan Guru?"}
  K7 -- "Terima" --> K8["Nilai 0-100 (accepted)"] --> K11(["END: Terkunci"])
  K7 -- "Revisi" --> K9["Kembalikan (returned)"] --> K10["Siswa Perbaiki & Kirim Ulang"] --> K5
```

---

### 2.6 Ekosistem Gamifikasi: Tantangan Harian, Shop, Achievement & Progress
File Camunda: [06_gamifikasi_shop_achievement.bpmn](./bpmn/06_gamifikasi_shop_achievement.bpmn)

```mermaid
flowchart TD
  G1(["START"]) --> G2{"Aktivitas Harian"}
  G2 -- "Klaim Koin" --> G3["+500 Koin Harian (1x/hari)"] --> G6["Beli 24 Power-Up di /Shop"]
  G2 -- "Tantangan Harian" --> G4["10 Soal Acak (+100 Koin) + Reaksi Rushi"] --> G6
  G6 --> G7["Pakai di Arena Latihan + Klaim 5 Misi / 16 Badge + Pantau /Progress"] --> G8(["END"])
```

---

### 2.7 Moderasi Konten Vulgar, Auto-Ban Bertingkat & Admin Panel
File Camunda: [07_moderasi_autoban_admin.bpmn](./bpmn/07_moderasi_autoban_admin.bpmn)

```mermaid
flowchart TD
  M1(["START: Kirim Teks / File"]) --> M2["Inspeksi Teks, Nama File & Citra (sharp)"] --> M3{"Vulgar?"}
  M3 -- "Tidak" --> M4(["END: Normal"])
  M3 -- "Ya" --> M5["Hapus File & Catat Peringatan"] --> M6{"Capai Batas?"}
  M6 -- "Belum" --> M7(["END: 403 Warning"])
  M6 -- "Ya" --> M8["Auto-Ban: 1 Bln -> 1 Thn -> Permanen"] --> M9["Admin Tinjau / Unban di /Admin"] --> M10(["END"])
```

---

### 2.8 Bot Navigasi Burung Hantu (Rushi) — Siklus Hidup, Shortcut & Reaksi
File Camunda: [08_bot_navigasi_rushi.bpmn](./bpmn/08_bot_navigasi_rushi.bpmn)

```mermaid
flowchart TD
  O1(["START: Perubahan Rute / Event"]) --> O2{"Sudah Login?"}
  O2 -- "Tidak" --> O3(["END: Disembunyikan"])
  O2 -- "Ya" --> O4{"Sedang Mengerjakan Quiz Ulangan?"}
  O4 -- "Ya" --> O3
  O4 -- "Tidak" --> O6["Tampilkan Maskot Rushi Tanpa Kotak (80-96px) di Pojok Kiri Bawah"]
  O6 --> O7{"Interaksi"}
  O7 -- "Event Latihan / Harian" --> O8["Tampilkan Ekspresi & Komentar Benar/Salah/Nilai Akhir"]
  O7 -- "Klik Maskot" --> O9["Buka Panel Shortcut Navigasi + Input Kode 6 Digit -> router.push()"]
```
