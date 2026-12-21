# System architecture

The application is a TypeScript monorepo with a Next.js frontend and a NestJS REST API. Prisma manages the PostgreSQL schema. The backend stores private media under `LOCAL_MEDIA_DIR` and serves it through authenticated API endpoints.

```mermaid
flowchart LR
  Browser[Responsive role portal] -->|HTTPS and session cookie| API[NestJS REST API]
  API -->|Prisma| DB[(PostgreSQL)]
  API -->|Validated reads and writes| Store[(Private local media directory)]
  Browser -->|Authenticated uploads and downloads| API
  API --> Mail[Optional SMTP]
```

## Authorization and data boundaries

- A signed cookie identifies a database-backed session. Sessions expire after inactivity and can be revoked at logout, password reset, or role change.
- Guards enforce the eight platform and organization roles on API operations. Employee and client record queries also enforce ownership and current deployment scope in the database query or controller.
- Object keys are issued under an organization and uploader namespace. Metadata writes must reference a key issued to that account. Downloads are checked against the associated material, assignment, document, or certificate record.
- Important changes are written to the audit log. Every non-platform account is bound to one organization. Organization users cannot query another organization's staff, training records, clients, or media. Client users are further restricted to their own locations and deployed staff.

## Training completion

1. HR registers an employee. A transaction enrolls them in Modules 1–4 with inclusive Day 3 and Day 7 dates.
2. A manager schedules a module session and selects participants and a trainer.
3. The trainer records attendance, the training completion register, and an individual approved checklist assessment. An unsatisfactory assessment requires documented additional training before another attempt.
4. Verification compares all three registers for every participant. The manager can approve only when they match and every latest assessment is satisfactory.
5. Approval locks the official session records and updates onboarding module enrollment. Module 5 plans remain specific to the employee and client location.

Day deadlines are stored as calendar dates and become overdue the following day in `TRAINING_TIMEZONE`.

## Database constraints

The `TrainingModule` table is seeded with IDs 1–5 and guarded by a database check constraint. The `Checklist` table has ten fixed IDs; `OrganizationChecklist` stores each organization's approved definitions for those slots. Learning activities always reference one of the five modules. Completion, attendance, and assessment records have participant uniqueness rules where applicable, and verification reviews preserve a history of reconciliation attempts.
