-- CreateEnum
CREATE TYPE "Role" AS ENUM ('Teacher', 'Student');

-- CreateEnum
CREATE TYPE "SchoolLevel" AS ENUM ('SD', 'SMP', 'SMA');

-- CreateEnum
CREATE TYPE "QuizMode" AS ENUM ('Latihan', 'Ulangan');

-- CreateEnum
CREATE TYPE "KeywordMatchMode" AS ENUM ('any', 'all', 'proportional');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "role" "Role" NOT NULL,
    "schoolLevel" "SchoolLevel" NOT NULL,
    "coins" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quizzes" (
    "id" TEXT NOT NULL,
    "gameCode" VARCHAR(6) NOT NULL,
    "title" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "schoolLevel" "SchoolLevel" NOT NULL,
    "mode" "QuizMode" NOT NULL,
    "authorUsername" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "authorRole" "Role" NOT NULL,
    "latihanSettings" JSONB,
    "ulanganSettings" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quizzes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "id" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "options" TEXT[],
    "correctOptionIndex" INTEGER,
    "referenceKeywords" TEXT[],
    "keywordMatchMode" "KeywordMatchMode" NOT NULL DEFAULT 'any',
    "essaySampleAnswer" TEXT,
    "timeLimitSeconds" INTEGER NOT NULL,
    "basePoints" INTEGER,
    "miniGameId" TEXT,
    "orderIndex" INTEGER NOT NULL,

    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(6) NOT NULL,
    "name" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "schoolLevel" "SchoolLevel" NOT NULL,
    "teacherUsername" TEXT NOT NULL,
    "teacherName" TEXT NOT NULL,
    "bannerTheme" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "classes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_students" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "studentUsername" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "class_students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_contents" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "linkUrl" TEXT,
    "teacherFiles" TEXT[],
    "dueDate" TIMESTAMP(3),
    "allowLateSubmission" BOOLEAN NOT NULL DEFAULT false,
    "linkedQuizCode" TEXT,
    "publishGradeImmediately" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "class_contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "class_submissions" (
    "id" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "studentUsername" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "files" TEXT[],
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'submitted',
    "essayAnswers" JSONB,
    "grade" INTEGER,
    "gradeComment" TEXT,
    "privateComment" TEXT,
    "quizCode" TEXT,
    "quizTitle" TEXT,
    "correctCount" INTEGER,
    "totalQuestions" INTEGER,

    CONSTRAINT "class_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "extraXp" INTEGER NOT NULL DEFAULT 0,
    "claimedChallengeIds" TEXT[],
    "redeemedItems" TEXT[],
    "dailyClaims" INTEGER NOT NULL DEFAULT 0,
    "lastDailyClaimDate" TEXT,
    "readMaterialIds" TEXT[],
    "joinedGameCodes" TEXT[],
    "activeDates" TEXT[],
    "quizzesCreated" INTEGER NOT NULL DEFAULT 0,
    "gamesJoined" INTEGER NOT NULL DEFAULT 0,
    "shopInventory" JSONB,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shop_transactions" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalCost" INTEGER NOT NULL,
    "transactionType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shop_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progress_records" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "gameCode" TEXT NOT NULL,
    "quizTitle" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "quizSchoolLevel" "SchoolLevel" NOT NULL,
    "mode" "QuizMode" NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "earnedPoints" INTEGER NOT NULL,
    "durationSeconds" INTEGER,
    "classId" TEXT,
    "contentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "progress_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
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

-- AddForeignKey
ALTER TABLE "quizzes" ADD CONSTRAINT "quizzes_authorUsername_fkey" FOREIGN KEY ("authorUsername") REFERENCES "users"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classes" ADD CONSTRAINT "classes_teacherUsername_fkey" FOREIGN KEY ("teacherUsername") REFERENCES "users"("username") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_students" ADD CONSTRAINT "class_students_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_students" ADD CONSTRAINT "class_students_studentUsername_fkey" FOREIGN KEY ("studentUsername") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_contents" ADD CONSTRAINT "class_contents_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_contents" ADD CONSTRAINT "class_contents_linkedQuizCode_fkey" FOREIGN KEY ("linkedQuizCode") REFERENCES "quizzes"("gameCode") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_submissions" ADD CONSTRAINT "class_submissions_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "class_contents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_submissions" ADD CONSTRAINT "class_submissions_studentUsername_fkey" FOREIGN KEY ("studentUsername") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_username_fkey" FOREIGN KEY ("username") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shop_transactions" ADD CONSTRAINT "shop_transactions_username_fkey" FOREIGN KEY ("username") REFERENCES "achievements"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shop_transactions" ADD CONSTRAINT "shop_transactions_user_fkey" FOREIGN KEY ("username") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progress_records" ADD CONSTRAINT "progress_records_username_fkey" FOREIGN KEY ("username") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progress_records" ADD CONSTRAINT "progress_records_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "quizzes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
