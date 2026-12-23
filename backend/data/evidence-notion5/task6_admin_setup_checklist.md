# Task 6 — Administrator Setup Guide & Confirmation Checklist

**Date:** `2026-12-20`  
**Current Status:** Technical Readiness **`YES`** | External Officer Configuration **`NO`**  
**Fail-Closed Posture:** Backend returns `HTTP 403 SERVER_AUTH_NOT_CONFIGURED` until both identity variables are set alongside the existing `COMPLIANCE_API_KEY`.

---

## 1. Setup Steps (Preserve Existing `COMPLIANCE_API_KEY`)
1. Obtain official designation of the Compliance Officer (do **not** assign developer/repository owner).
2. Set **only** the two missing runtime variables (do **not** overwrite `COMPLIANCE_API_KEY` and do **not** commit `.env` files):
   ```powershell
   $env:COMPLIANCE_OFFICER_ID   = "<designated-officer-id>"
   $env:COMPLIANCE_OFFICER_NAME = "<designated-officer-full-name>"
   ```
3. Restart the backend service to load updated runtime variables.
4. Run non-secret verification:
   ```powershell
   node -e "console.log({ apiKey: Boolean(process.env.COMPLIANCE_API_KEY?.trim()), officerId: Boolean(process.env.COMPLIANCE_OFFICER_ID?.trim()), officerName: Boolean(process.env.COMPLIANCE_OFFICER_NAME?.trim()) })"
   ```
   Expected: `{ apiKey: true, officerId: true, officerName: true }`.
5. Confirm fail-closed behavior: unauthenticated request to `GET /api/admin/metadata/pending` must return `HTTP 401`.

---

## 2. Administrator Confirmation Checklist (Blank)
| Field | Value |
|---|---|
| Designated Compliance Officer ID | `__________________________` |
| Designated Compliance Officer Full Name | `__________________________` |
| Approving Administrator Name & Role | `__________________________` |
| Existing `COMPLIANCE_API_KEY` Preserved | `[ ] YES   [ ] NO` |
| Backend Restarted & Non-Secret Check Passed | `[ ] YES   [ ] NO` |
| Approval Date (IST) | `__________________________` |
