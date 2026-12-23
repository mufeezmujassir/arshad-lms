ALTER TABLE "Quiz" ADD COLUMN "clientId" TEXT;
ALTER TABLE "Assignment" ADD COLUMN "clientId" TEXT;

CREATE INDEX "Quiz_clientId_idx" ON "Quiz"("clientId");
CREATE INDEX "Assignment_clientId_idx" ON "Assignment"("clientId");

ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
