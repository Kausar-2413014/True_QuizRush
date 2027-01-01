# 03 — ERD (Entity Relationship Diagram) & Kamus Data QuizRush

> **Bagian Terpisah dari Living PRD QuizRush (`Versi 2.6.0` · Terakhir Diperbarui: `2027-01-01`)**
> Dokumen induk: [PRD_QuizRush.md](./PRD_QuizRush.md) · Sumber skema otoritatif: `my-app/my-Quiz-R/prisma/schema.prisma` · Ekspor DBML (*dbdiagram.io*): [quizrush_erd.dbml](./erd/quizrush_erd.dbml)

---

## 1. Diagram ERD Lengkap (12 Tabel Relasional Prisma)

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

## 2. Daftar Enum Basis Data

| Nama Enum | Nilai | Kegunaan |
|---|---|---|
| `Role` | `Teacher`, `Student`, `Admin` | Menentukan hak akses pembuatan ulangan, kelas, dan akses `/Admin`. |
| `SchoolLevel` | `SD`, `SMP`, `SMA`, `PERGURUAN_TINGGI`, `PUBLIC` | Kategorisasi jenjang akun, rekomendasi kuis, kelas, progres, dan bank soal Tantangan Harian. |
| `QuizMode` | `Latihan`, `Ulangan` | Membedakan arena gamifikasi interaktif (+ reaksi Bot Rushi) vs CBT Fullscreen terawasi. |
| `QuizVisibility` | `PUBLIC`, `PRIVATE` | Mengatur visibilitas kuis di katalog Dashboard (`PUBLIC`) vs eksklusif via token 6 digit / kelas (`PRIVATE`). |
| `KeywordMatchMode` | `any`, `all`, `proportional` | Aturan pencocokan kata kunci otomatis pada soal Esai. |

---

## 3. Kamus Data (Data Dictionary — 12 Tabel)

| No | Tabel (`@@map`) | Primary Key & Unique | Foreign Key & Cascade | Fungsi & Kolom Kunci |
|---:|---|---|---|---|
| 1 | `users` | `id` (UUID PK), `username` (UK), `email` (UK?) | — | Akun pengguna, hash `password`, `role`, `schoolLevel`, `avatarUrl`, `coins`, serta kolom moderasi & ban (`isBanned`, `banReason`, `bannedUntil`, `vulgarWarningCount`, `vulgarStageWarnings`, `vulgarBanStage`). |
| 2 | `quizzes` | `id` (UUID PK), `gameCode` (UK 6 digit) | `authorUsername` → `users.username` | Paket kuis (`title`, `subject`, `schoolLevel`, `mode`, `visibility`, `banner`, `authorName`, `authorRole`) serta JSON `latihanSettings` & `ulanganSettings`. |
| 3 | `quiz_questions` | `id` (UUID PK) | `quizId` → `quizzes.id` (CASCADE) | Butir soal `PG`/`Esai`, `prompt`, `imageUrl`, `options`, `correctOptionIndex`, `referenceKeywords`, `keywordMatchMode`, `timeLimitSeconds`, `basePoints`, `miniGameId`, `orderIndex`. |
| 4 | `classes` | `id` (UUID PK), `code` (UK 6 karakter) | `teacherUsername` → `users.username` | Ruang kelas milik guru (`name`, `subject`, `schoolLevel`, `teacherName`, `bannerTheme`). |
| 5 | `class_students` | `id` (UUID PK), `UNIQUE(classId, studentUsername)` | `classId` → `classes.id` (CASCADE), `studentUsername` → `users.username` (CASCADE) | Relasi many-to-many keanggotaan siswa dalam kelas. |
| 6 | `class_contents` | `id` (UUID PK) | `classId` → `classes.id` (CASCADE), `linkedQuizCode` → `quizzes.gameCode` | Konten kelas (`Materi`, `Tugas`, `Ulangan`, `Pengumuman`), `teacherFiles`, `dueDate`, `allowLateSubmission`, `publishGradeImmediately`, `classComments`. |
| 7 | `class_submissions` | `id` (UUID PK), `UNIQUE(contentId, studentUsername)` | `contentId` → `class_contents.id` (CASCADE), `studentUsername` → `users.username` (CASCADE) | Pengumpulan tugas/ulangan siswa: `files`, `note`, `status` (`submitted`/`accepted`/`returned`/`unsubmitted`), `essayAnswers`, `grade`, `gradeComment`, `privateComments`. |
| 8 | `achievements` | `id` (UUID PK), `username` (UK) | `username` → `users.username` (CASCADE) | Status gamifikasi: `extraXp`, `claimedChallengeIds`, `dailyClaims`, `lastDailyClaimDate`, `readMaterialIds`, `joinedGameCodes`, `activeDates`, `quizzesCreated`, `gamesJoined`, `shopInventory`. |
| 9 | `shop_transactions` | `id` (UUID PK) | `username` → `users.username` & `achievements.username` (CASCADE) | Riwayat transaksi `purchase` dan `use` item Power-Up Shop. |
| 10 | `progress_records` | `id` (UUID PK) | `username` → `users.username` (CASCADE), `quizId` → `quizzes.id` (CASCADE) | Catatan hasil pengerjaan kuis untuk analitik `/Progress` dan **Leaderboard Submit #1**. |
| 11 | `password_reset_tokens` | `id` (UUID PK), `token` (UK), `INDEX(username)` | — | Token pemulihan kata sandi sekali pakai (masa berlaku 30 menit). |
| 12 | `daily_challenge_attempts` | `id` (UUID PK), `UNIQUE(username, dateKey)` | `username` → `users.username` (CASCADE) | Catatan 1x pengerjaan harian Tantangan Harian (`correctCount`, `wrongCount`, `rewardCoins`, `questionIds`, `review`). |

---

## 4. Operasi Transaksi Atomik (`prisma.$transaction`)

| Operasi Bisnis | Modul Backend | Langkah Atomik |
|---|---|---|
| Klaim Bonus Harian (`+500 Koin`) | `ShopService` / `AchievementsService` | Cek `lastDailyClaimDate !== today`, tambah `users.coins`, perbarui `dailyClaims` & `activeDates`. |
| Beli & Pakai Power-Up | `ShopService` | Cek saldo/stok, mutasi `users.coins` & `shopInventory`, tulis `shop_transactions`. |
| Klaim Misi Tantangan | `AchievementsService` | Cek duplikasi `claimedChallengeIds`, tambah `extraXp` & `users.coins`. |
| Submit Tantangan Harian | `DailyChallengeService` | Simpan `daily_challenge_attempts` unik `(username, dateKey)` & tambah `users.coins`. |
| Reset Password & Reset Website | `AuthService` / `AdminService` | Update password + hapus token; bersihkan tabel non-Admin tanpa menyentuh akun `Admin`. |
