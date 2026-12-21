# Organization workflow and verification guide

## Setup

1. Start PostgreSQL, migrate, and seed using the commands in the [README](../README.md).
2. Sign in as the platform `ADMIN`. Create an organization in **Organizations**. Organization selectors will show it by name in subsequent forms.
3. In **Users**, create an `ORG_ADMIN` account with that organization ID.
4. Repeat for a second organization when testing isolation.

## Organization administrator

1. Sign in as the organization administrator. **Organizations** shows only the current organization.
2. Add HR, training managers, trainers, operations managers, employee accounts, and client accounts in **Users**. Employee accounts need an employee ID; client accounts need a client ID. The account's organization is assigned automatically.
3. Register employees in **Employees**. Each employee is enrolled in official Modules 1–4. Day 3 and Day 7 deadlines count the joining date as Day 1.
4. Enter the organization's approved definitions in the ten **Assessments** checklist slots. Enter the supplied name, module, criteria, and passing threshold. An unconfigured slot cannot be used for an assessment.
5. Create clients and their locations, then deploy employees to those locations. Create a separate Module 5 plan for each employee and location that requires it.
6. Create materials, quizzes, assignments, and sessions inside one of the five official modules. Select the organization and trainer; the session participant selector is pre-populated with that organization's employees so staff do not need to be entered one by one. Publish learning activities when ready.
7. Review employee progress in **Employees**, **Compliance**, **Calendar**, **Reports**, and **Audit logs**. These views are scoped to the signed-in organization.

All relationship fields use a searchable selector. Search by organization name, employee name/number, client name, location name, or trainer name; users do not need to copy database IDs into forms.

## Trainer and employee

1. The trainer records attendance and the training completion register for session participants.
2. The trainer assesses each participant against an approved checklist. Optional evidence is uploaded to private local storage. Unsatisfactory results require documented remedial training and reassessment.
3. The training manager checks reconciliation and approves the session only after attendance, training completion, and satisfactory assessment match for every participant.
4. The employee can read published materials, attempt quizzes, submit assignments, view results and upcoming sessions, and see personal progress. A quiz pass or assignment grade does not complete an official module.

## Client view

1. A client account is linked to a client in the same organization.
2. The client sees only employees deployed to its locations, along with permitted compliance status, sessions, certificates, and reports.
3. The client can submit a Module 5 training request. Organization training management can approve and schedule it.

## Isolation checks

- Sign in as administrators of two organizations. Employees, staff, clients, locations, checklists, sessions, quizzes, assignments, reports, audit logs, and uploaded files from one organization must be unavailable to the other.
- Try a direct API or media URL from the other organization. The API must reject it; hiding the sidebar item alone is insufficient.
- Employee numbers, identity numbers, and client names can be reused by different organizations but remain unique within one organization.

## Local media and backups

Files are stored under `LOCAL_MEDIA_DIR` (default `backend/storage`), grouped by organization and uploader. Upload and download requests require an authenticated account and authorization for the linked record. Back up this directory together with PostgreSQL; neither backup alone contains a complete training record.
