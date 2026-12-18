-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "role" TEXT NOT NULL,
    "schoolLevel" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "coins" INTEGER NOT NULL DEFAULT 0,
    "isBanned" BOOLEAN NOT NULL DEFAULT false,
    "banReason" TEXT,
    "bannedAt" DATETIME,
    "bannedUntil" DATETIME,
    "vulgarWarningCount" INTEGER NOT NULL DEFAULT 0,
    "vulgarStageWarnings" INTEGER NOT NULL DEFAULT 0,
    "vulgarBanStage" INTEGER NOT NULL DEFAULT 0,
    "lastVulgarWarningAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "quizzes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gameCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "schoolLevel" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "authorUsername" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "authorRole" TEXT NOT NULL,
    "latihanSettings" JSONB,
    "ulanganSettings" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "quizzes_authorUsername_fkey" FOREIGN KEY ("authorUsername") REFERENCES "users" ("username") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quizId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "imageUrl" TEXT,
    "options" JSONB NOT NULL DEFAULT [],
    "correctOptionIndex" INTEGER,
    "referenceKeywords" JSONB NOT NULL DEFAULT [],
    "keywordMatchMode" TEXT NOT NULL DEFAULT 'any',
    "essaySampleAnswer" TEXT,
    "timeLimitSeconds" INTEGER NOT NULL,
    "basePoints" INTEGER,
    "miniGameId" TEXT,
    "orderIndex" INTEGER NOT NULL,
    CONSTRAINT "quiz_questions_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "quizzes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "schoolLevel" TEXT NOT NULL,
    "teacherUsername" TEXT NOT NULL,
    "teacherName" TEXT NOT NULL,
    "bannerTheme" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "classes_teacherUsername_fkey" FOREIGN KEY ("teacherUsername") REFERENCES "users" ("username") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "class_students" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "classId" TEXT NOT NULL,
    "studentUsername" TEXT NOT NULL,
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "class_students_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "class_students_studentUsername_fkey" FOREIGN KEY ("studentUsername") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "class_contents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "classId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "linkUrl" TEXT,
    "teacherFiles" JSONB NOT NULL DEFAULT [],
    "dueDate" DATETIME,
    "allowLateSubmission" BOOLEAN NOT NULL DEFAULT false,
    "linkedQuizCode" TEXT,
    "publishGradeImmediately" BOOLEAN NOT NULL DEFAULT false,
    "classComments" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "class_contents_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "class_contents_linkedQuizCode_fkey" FOREIGN KEY ("linkedQuizCode") REFERENCES "quizzes" ("gameCode") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "class_submissions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contentId" TEXT NOT NULL,
    "studentUsername" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "files" JSONB NOT NULL DEFAULT [],
    "note" TEXT,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'submitted',
    "essayAnswers" JSONB,
    "grade" INTEGER,
    "gradeComment" TEXT,
    "privateComment" TEXT,
    "privateComments" JSONB,
    "quizCode" TEXT,
    "quizTitle" TEXT,
    "correctCount" INTEGER,
    "totalQuestions" INTEGER,
    CONSTRAINT "class_submissions_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "class_contents" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "class_submissions_studentUsername_fkey" FOREIGN KEY ("studentUsername") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "extraXp" INTEGER NOT NULL DEFAULT 0,
    "claimedChallengeIds" JSONB NOT NULL DEFAULT [],
    "redeemedItems" JSONB NOT NULL DEFAULT [],
    "dailyClaims" INTEGER NOT NULL DEFAULT 0,
    "lastDailyClaimDate" TEXT,
    "readMaterialIds" JSONB NOT NULL DEFAULT [],
    "joinedGameCodes" JSONB NOT NULL DEFAULT [],
    "activeDates" JSONB NOT NULL DEFAULT [],
    "quizzesCreated" INTEGER NOT NULL DEFAULT 0,
    "gamesJoined" INTEGER NOT NULL DEFAULT 0,
    "shopInventory" JSONB,
    CONSTRAINT "achievements_username_fkey" FOREIGN KEY ("username") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shop_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalCost" INTEGER NOT NULL,
    "transactionType" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "shop_transactions_username_fkey" FOREIGN KEY ("username") REFERENCES "achievements" ("username") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shop_transactions_username_fkey" FOREIGN KEY ("username") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "progress_records" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "gameCode" TEXT NOT NULL,
    "quizTitle" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "quizSchoolLevel" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "earnedPoints" INTEGER NOT NULL,
    "durationSeconds" INTEGER,
    "classId" TEXT,
    "contentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "progress_records_username_fkey" FOREIGN KEY ("username") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "progress_records_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "quizzes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "daily_challenge_attempts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "schoolLevel" TEXT NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "wrongCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "rewardCoins" INTEGER NOT NULL,
    "questionIds" JSONB NOT NULL DEFAULT [],
    "review" JSONB,
    "completedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "daily_challenge_attempts_username_fkey" FOREIGN KEY ("username") REFERENCES "users" ("username") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "quizzes_gameCode_key" ON "quizzes"("gameCode");

-- CreateIndex
CREATE UNIQUE INDEX "classes_code_key" ON "classes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "class_students_classId_studentUsername_key" ON "class_students"("classId", "studentUsername");

-- CreateIndex
CREATE UNIQUE INDEX "class_submissions_contentId_studentUsername_key" ON "class_submissions"("contentId", "studentUsername");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_username_key" ON "achievements"("username");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_key" ON "password_reset_tokens"("token");

-- CreateIndex
CREATE INDEX "password_reset_tokens_username_idx" ON "password_reset_tokens"("username");

-- CreateIndex
CREATE UNIQUE INDEX "daily_challenge_attempts_username_dateKey_key" ON "daily_challenge_attempts"("username", "dateKey");
