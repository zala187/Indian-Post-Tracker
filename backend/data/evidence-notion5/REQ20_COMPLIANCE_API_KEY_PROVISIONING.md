# REQ-20 Compliance API Key Provisioning Guide

## Runtime Configuration Mechanism
- `backend/src/server.js` loads environment variables via `dotenv.config()` from `backend/.env` (untracked in Git) or host secret-manager injection into `process.env`.
- `backend/src/utils/rbac.js` (`verifyComplianceAuth`) reads `process.env.COMPLIANCE_API_KEY` (with optional `ADMIN_API_KEY` fallback), `process.env.COMPLIANCE_OFFICER_ID`, and `process.env.COMPLIANCE_OFFICER_NAME`.
- Startup validation (`getComplianceConfigStatus()`) logs a non-secret warning at server boot if `COMPLIANCE_API_KEY` is missing. All `/api/admin/metadata/*` routes fail closed (`HTTP 403 SERVER_AUTH_NOT_CONFIGURED`).

## Approved Administrator Provisioning Steps
1. Generate a high-entropy random secret (at least 32 bytes / 64 hex chars) in your approved secret manager (e.g., Azure Key Vault, AWS Secrets Manager, HashiCorp Vault, or Windows DPAPI/Credential Manager).
2. Inject the secret into the runtime environment or untracked `backend/.env` (never commit `.env` or secrets to Git):
   - `COMPLIANCE_API_KEY=<provisioned-secret>`
   - `COMPLIANCE_OFFICER_ID=<verified-officer-id>`
   - `COMPLIANCE_OFFICER_NAME=<verified-officer-display-name>`
3. Restart the backend API server and verify `/api/admin/metadata/pending` rejects anonymous requests (`401 UNAUTHORIZED_ACCESS`) and invalid keys (`403 INVALID_CREDENTIALS`), while accepting the authorized `Authorization: Bearer <key>` header.
4. Never print, log, or embed `COMPLIANCE_API_KEY` in reports, frontend bundles, or test fixtures.
