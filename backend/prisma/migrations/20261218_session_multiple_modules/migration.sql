ALTER TABLE "TrainingSession" ADD COLUMN "moduleIds" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];
UPDATE "TrainingSession" SET "moduleIds" = ARRAY["moduleId"] WHERE cardinality("moduleIds") = 0;
