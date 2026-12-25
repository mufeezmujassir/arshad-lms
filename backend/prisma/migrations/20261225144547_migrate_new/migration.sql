-- DropForeignKey
ALTER TABLE "Assignment" DROP CONSTRAINT "Assignment_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Client" DROP CONSTRAINT "Client_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Employee" DROP CONSTRAINT "Employee_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Material" DROP CONSTRAINT "Material_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "OrganizationChecklist" DROP CONSTRAINT "OrganizationChecklist_checklistId_fkey";

-- DropForeignKey
ALTER TABLE "OrganizationChecklist" DROP CONSTRAINT "OrganizationChecklist_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Quiz" DROP CONSTRAINT "Quiz_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "TrainingSession" DROP CONSTRAINT "TrainingSession_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_organizationId_fkey";

-- DropIndex
DROP INDEX "Assignment_clientId_idx";

-- DropIndex
DROP INDEX "Assignment_organizationId_idx";

-- DropIndex
DROP INDEX "Client_organizationId_idx";

-- DropIndex
DROP INDEX "Employee_organizationId_idx";

-- DropIndex
DROP INDEX "Material_organizationId_idx";

-- DropIndex
DROP INDEX "Quiz_clientId_idx";

-- DropIndex
DROP INDEX "Quiz_organizationId_idx";

-- DropIndex
DROP INDEX "TrainingSession_organizationId_idx";

-- DropIndex
DROP INDEX "TrainingSession_programCoordinatorId_idx";

-- DropIndex
DROP INDEX "User_organizationId_idx";

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Material" ADD CONSTRAINT "Material_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingSession" ADD CONSTRAINT "TrainingSession_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
