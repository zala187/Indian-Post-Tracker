# Task 6 — Organization Administrator Configuration Procedure

**Date:** `2026-12-20`  
**Status:** **`NO — DESIGNATED OFFICER DETAILS NOT YET SUPPLIED`**  
**Security Posture:** Fail-closed (`HTTP 403 SERVER_AUTH_NOT_CONFIGURED`) until `COMPLIANCE_OFFICER_ID` and `COMPLIANCE_OFFICER_NAME` are provisioned alongside the existing `COMPLIANCE_API_KEY`.

## Secure Provisioning Steps (Do NOT Overwrite Existing `COMPLIANCE_API_KEY`)
1. Confirm the organization's designated Compliance Officer (never substitute the developer or repository owner).
2. Set **only** the two missing identity variables in the runtime environment (leave existing `COMPLIANCE_API_KEY` untouched):
   ```powershell
   $env:COMPLIANCE_OFFICER_ID   = "<designated-officer-id>"
   $env:COMPLIANCE_OFFICER_NAME = "<designated-officer-full-name>"
   ```
3. Restart the backend process so the new environment variables take effect.
4. Verify non-secret presence (never prints values):
   ```powershell
   node -e "console.log({ apiKey: Boolean(process.env.COMPLIANCE_API_KEY?.trim()), officerId: Boolean(process.env.COMPLIANCE_OFFICER_ID?.trim()), officerName: Boolean(process.env.COMPLIANCE_OFFICER_NAME?.trim()) })"
   ```
   Expected when ready: `{ apiKey: true, officerId: true, officerName: true }`.
5. Confirm fail-closed behavior with an unauthenticated probe (expect `HTTP 401`).
