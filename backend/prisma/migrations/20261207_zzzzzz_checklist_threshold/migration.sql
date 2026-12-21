ALTER TABLE "Checklist" ADD COLUMN "passingThreshold" INTEGER;
ALTER TABLE "Checklist" ADD CONSTRAINT "Checklist_passing_threshold_check" CHECK ("passingThreshold" IS NULL OR "passingThreshold" BETWEEN 0 AND 100);
