CREATE TABLE "OrganizationChecklist" ("organizationId" TEXT NOT NULL,"checklistId" INTEGER NOT NULL,"name" TEXT NOT NULL,"moduleId" INTEGER NOT NULL,"passingThreshold" INTEGER NOT NULL,"criteria" JSONB NOT NULL,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "OrganizationChecklist_pkey" PRIMARY KEY ("organizationId","checklistId"));
ALTER TABLE "OrganizationChecklist" ADD CONSTRAINT "OrganizationChecklist_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id");
ALTER TABLE "OrganizationChecklist" ADD CONSTRAINT "OrganizationChecklist_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "Checklist"("id");
ALTER TABLE "OrganizationChecklist" ADD CONSTRAINT "OrganizationChecklist_moduleId_check" CHECK ("moduleId" BETWEEN 1 AND 5);
ALTER TABLE "OrganizationChecklist" ADD CONSTRAINT "OrganizationChecklist_threshold_check" CHECK ("passingThreshold" BETWEEN 0 AND 100);
