CREATE TABLE "VerificationReview" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "issues" JSONB NOT NULL,
    "reviewedById" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VerificationReview_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "VerificationReview_sessionId_reviewedAt_idx" ON "VerificationReview"("sessionId", "reviewedAt");
ALTER TABLE "VerificationReview" ADD CONSTRAINT "VerificationReview_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrainingSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
