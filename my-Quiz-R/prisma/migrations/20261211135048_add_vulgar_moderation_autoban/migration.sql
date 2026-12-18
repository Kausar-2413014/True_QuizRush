-- AlterTable
ALTER TABLE "users" ADD COLUMN     "bannedUntil" TIMESTAMP(3),
ADD COLUMN     "lastVulgarWarningAt" TIMESTAMP(3),
ADD COLUMN     "vulgarBanStage" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "vulgarStageWarnings" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "vulgarWarningCount" INTEGER NOT NULL DEFAULT 0;
