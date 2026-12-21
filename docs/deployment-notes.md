# Deployment and operational setup

## Required configuration

1. Set strong values in `backend/.env` based on `backend/.env.example`.
2. Provision PostgreSQL and a private writable directory for `LOCAL_MEDIA_DIR`. Configure TLS at the reverse proxy so browser and API traffic use HTTPS.
3. Run `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed` before starting the API.
4. Configure SMTP before using password reset in production.
5. Enter each organization's ten approved checklist names, module mappings, criteria, and pass thresholds through the administrator screen. The supplied SRS does not include those definitions; operational assessments remain blocked until they are entered.

## Backups

Schedule a daily PostgreSQL custom-format dump and a separate backup of `LOCAL_MEDIA_DIR` in the deployment environment. Keep both outside the application host, encrypt them, and test restoration periodically. A typical database command is `pg_dump -Fc -f training-YYYY-MM-DD.dump security_training`; restore to an isolated database with `pg_restore --clean --if-exists -d security_training training-YYYY-MM-DD.dump`. Retention and recovery targets must be agreed with the organization before production deployment.

## Current scope limits

The included Docker Compose file is for local development. Production TLS, backup scheduling, SMTP credentials, and retention policy require the target deployment environment. Administrators can disable feature access within the fixed role boundaries, and can shorten the Day 3 and Day 7 deadlines. Changes apply to new enrollments; existing due dates remain auditable. The supplied SRS does not define the ten approved checklist contents, so those cannot be preloaded without organization approval.
