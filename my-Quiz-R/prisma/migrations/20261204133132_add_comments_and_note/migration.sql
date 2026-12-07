-- AlterTable
ALTER TABLE "class_contents" ADD COLUMN     "classComments" JSONB;

-- AlterTable
ALTER TABLE "class_submissions" ADD COLUMN     "note" TEXT,
ADD COLUMN     "privateComments" JSONB;
