# Security Training Management & Learning Portal

Monorepo for the 56-page SRS in [docs/SRS.pdf](docs/SRS.pdf). The frontend is Next.js with Tailwind and shadcn-style components. The backend is NestJS with Prisma and PostgreSQL.

See [architecture](docs/architecture.md) and [deployment notes](docs/deployment-notes.md) for system boundaries and operational requirements.
Use the [organization workflow guide](docs/organization-workflow.md) to verify each role and the data isolation rules.

## Local setup

1. Install Node.js 22+ and Docker Desktop, then run `npm install`.
2. Copy `backend/.env.example` to `backend/.env`. Replace `JWT_SECRET` and set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (at least 12 characters).
3. Run `docker compose up -d` to start PostgreSQL.
4. Run `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed`.
5. Run `npm run dev -w backend` and `npm run dev -w frontend` in separate terminals.
6. Open `http://localhost:3000`; API documentation is at `http://localhost:4000/docs`.

Set `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` in `frontend/.env.local` when using a different API host. The default is the local API.

## Implemented workflows

- Eight role types with backend authorization, organization, employee, and client resource scoping, hashed passwords, expiring sessions, and audit logs.
- Administrator feature permissions with server-side enforcement and matching sidebar visibility. Administrators can disable features within the fixed role boundaries.
- Employee registration with transactional automatic enrollment into Modules 1–4 and inclusive Day 3 and Day 7 deadlines.
- Five seeded official modules and ten checklist slots per organization. Organization administrators must enter approved checklist names, mappings, criteria, and passing thresholds.
- Training sessions, participants, attendance, training records, individual assessments, reassessment history, reconciliation, and approval.
- Configurable onboarding deadlines within the Day 3 and Day 7 limits, notification escalation timing, and optional assessment evidence uploads.
- Quiz creation, publication, timed attempts, objective grading, manual grading, and released results.
- Assignment creation, publication, versioned submissions, grading, and resubmission status.
- Clients, locations, deployments, Module 5 plans, location-scoped compliance, calendars, notifications, and PDF/Excel compliance exports.
- Responsive role-based dashboard and data management pages.
- Platform administrators create organizations; organization administrators manage their staff, employees, clients, training activities, and progress within their own organization.
- Authenticated local media upload and download with organization-aware access checks.

## Configuration required before operational use

- Enter each organization's ten approved checklist definitions. The SRS does not supply their names or criteria.
- Day 1 is the joining date; Day 3 and Day 7 use inclusive calendar days, as confirmed for this project.
- Overdue status begins on the calendar day after the deadline in `TRAINING_TIMEZONE` (default `Asia/Colombo`).
- Uploads are stored on the backend file system under `LOCAL_MEDIA_DIR` (default `backend/storage`). Back up this directory with PostgreSQL.
- Configure a mail provider for password reset delivery. In development the reset token is printed to the backend console.
- Set production TLS, database backups, and an approved backup retention policy.

## Security notes

API authorization, organization isolation, and client scoping are enforced server side. Do not place production secrets in Git. The seed creates an administrator only if credentials are supplied through environment variables.
