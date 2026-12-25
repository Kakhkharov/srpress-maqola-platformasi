-- AlterTable
ALTER TABLE "Decision" ADD COLUMN     "number" TEXT;

-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "previousDecisionId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Decision_number_key" ON "Decision"("number");

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_previousDecisionId_fkey" FOREIGN KEY ("previousDecisionId") REFERENCES "Decision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Numbers for decisions made before this migration.
UPDATE "Decision" d SET "number" = s."manuscriptNo" || '-Q' || d."round"
FROM "Submission" s WHERE s."id" = d."submissionId" AND s."manuscriptNo" IS NOT NULL;
