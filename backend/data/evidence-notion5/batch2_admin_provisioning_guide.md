# Batch 2 — Administrator Provisioning Guide & REQ-20 Decision Sheet

**Date:** `2026-12-20`  
**Security Posture:** Server fails closed (`403 SERVER_AUTH_NOT_CONFIGURED`) until authorized credentials are provisioned. **No secrets are stored in git or generated here.**

---

## 1. Administrator Environment Provisioning Template

Provision these variables via your approved secret manager or runtime PowerShell session before starting the backend:

```powershell
# Generate a high-entropy secret offline in your secret vault (never commit to git):
$env:COMPLIANCE_API_KEY = "<authorized-high-entropy-secret>"
$env:COMPLIANCE_OFFICER_ID = "<verified-officer-id>"
$env:COMPLIANCE_OFFICER_NAME = "<verified-officer-full-name>"
```

**Verification (without printing secret value):**
```powershell
node -e "console.log({ keySet: Boolean(process.env.COMPLIANCE_API_KEY?.trim()), officerIdSet: Boolean(process.env.COMPLIANCE_OFFICER_ID?.trim()), officerNameSet: Boolean(process.env.COMPLIANCE_OFFICER_NAME?.trim()) })"
```

---

## 2. REQ-20 Compliance Officer Decision Sheet (`19` Pending Records)

Source package: [`batch2_req20_reviewer_package.json`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/batch2_req20_reviewer_package.json) (`19/19` have verified `sourceUrl`, `sourceSha256`, `schemeCode`, and `stagingId`).

### Queue A — `VERIFIED_AWAITING_HUMAN_APPROVAL` (`18` Records)
All `18` records below carry verified primary statutory SID/KIM evidence and are ready for individual human review via `/admin/metadata`:
- Prior cohort (`7`): `STG-119421-1`, `STG-148475-5`, `STG-103491-13`, `STG-151753-15`, `STG-152327-17`, `STG-153739-19`, `STG-154705-21`
- Nippon Corporate Bond (`1`): `STG-109472-23` (`effectiveDate: 2026-11-30`, `fundManager: Vivek Sharma`, `benchmark: NIFTY Corporate Bond Index A-II`, `exitLoad: NIL`)
- Nippon Batch 10 (`10`): `STG-118741-24`, `STG-148721-25`, `STG-118736-26`, `STG-118769-27`, `STG-118759-28`, `STG-118784-29`, `STG-118650-30`, `STG-118632-31`, `STG-118585-32`, `STG-118668-33`

| Decision | Signature / Officer ID | Timestamp (IST) | Notes |
|---|---|---|---|
| `[ ] APPROVE  [ ] REJECT  [ ] HOLD` | _____________________ | _______________ | Per-record adjudication required in `/admin/metadata` |

### Queue B — `HOLD_SOURCE_CONFLICT` (`1` Separate Case)
- **`STG-152137-7`** (`Helios Flexi Cap Fund`, AMFI `152137`) — Blocked from accidental approval by backend guard (`CANNOT_APPROVE_CONFLICT_OR_MISMATCH`) and disabled Approve button in UI. Requires explicit Compliance Officer resolution of statutory SID revision/date before approval or rejection (`POST /api/admin/metadata/reject/STG-152137-7` with mandatory `reason`).
