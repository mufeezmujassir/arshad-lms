ALTER TABLE "Assignment" ADD COLUMN "instructionsObjectKey" TEXT;
CREATE TABLE "AssignmentTarget" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    CONSTRAINT "AssignmentTarget_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AssignmentTarget_assignmentId_employeeId_key" ON "AssignmentTarget"("assignmentId", "employeeId");
ALTER TABLE "AssignmentTarget" ADD CONSTRAINT "AssignmentTarget_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssignmentTarget" ADD CONSTRAINT "AssignmentTarget_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
