-- CreateTable
CREATE TABLE "daily_challenge_attempts" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "dateKey" TEXT NOT NULL,
    "schoolLevel" "SchoolLevel" NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "wrongCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "rewardCoins" INTEGER NOT NULL,
    "questionIds" TEXT[],
    "review" JSONB,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_challenge_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "daily_challenge_attempts_username_dateKey_key" ON "daily_challenge_attempts"("username", "dateKey");

-- AddForeignKey
ALTER TABLE "daily_challenge_attempts" ADD CONSTRAINT "daily_challenge_attempts_username_fkey" FOREIGN KEY ("username") REFERENCES "users"("username") ON DELETE CASCADE ON UPDATE CASCADE;
