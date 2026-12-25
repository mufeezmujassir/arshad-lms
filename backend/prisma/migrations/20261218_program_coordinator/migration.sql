ALTER TABLE "TrainingSession" ADD COLUMN "programCoordinatorId" TEXT;
CREATE INDEX "TrainingSession_programCoordinatorId_idx" ON "TrainingSession"("programCoordinatorId");
