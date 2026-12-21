ALTER TABLE "Attendance" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'PRESENT';
UPDATE "Attendance" SET "status" = 'ABSENT' WHERE "present" = false;
