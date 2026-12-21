DROP INDEX IF EXISTS "Employee_number_key";
DROP INDEX IF EXISTS "Employee_identityNumber_key";
DROP INDEX IF EXISTS "Client_name_key";
CREATE UNIQUE INDEX "Employee_organizationId_number_key" ON "Employee"("organizationId", "number");
CREATE UNIQUE INDEX "Employee_organizationId_identityNumber_key" ON "Employee"("organizationId", "identityNumber");
CREATE UNIQUE INDEX "Client_organizationId_name_key" ON "Client"("organizationId", "name");
