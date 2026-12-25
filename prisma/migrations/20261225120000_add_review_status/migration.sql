-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('NEEDS_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'SHIPPED');

-- AlterTable
ALTER TABLE "Post" ADD COLUMN "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'NEEDS_REVIEW';

-- CreateIndex
CREATE INDEX "Post_reviewStatus_idx" ON "Post"("reviewStatus");
