# FINAL 1 — Complete Regression Test Results & Evidence

**Project:** India Mutual Fund Portfolio Tracker V2  
**Task:** FINAL PROMPT 1 — Task 4 & 5: Regression Tests and Evidence  
**Execution Date:** 2026-11-19  
**Target Environments:** Isolated Test Database (`mf_tracker_task4_isolated`) & Disposable Target Database  
**Production DB Status:** Strictly READ-ONLY (0 writes, 0 mutations)  

---

## 1. Executive Summary

Following the finalization of database recovery ownership (PostgreSQL OID pinning), server-side RBAC role separation, and frontend volatile token hygiene, the full suite of automated regression tests was executed alongside the frontend production build.

A grand total of **372 automated test assertions** were evaluated across five backend test suites, alongside the complete production compilation of the React frontend application.

### 1.1 Complete Test Assertion Ledger

$$\sum \text{Test Assertions} = 169 + 12 + 31 + 65 + 95 = 372 \text{ assertions}$$

| # | Test Suite / Executable | Test Harness / Target | Total Assertions | Passed | Failed | Pass Rate | Exit Code | Verified Execution Time |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| 1 | `backend/scripts/test-admin-security-and-recovery.cjs` | Fastify Injection / Isolated Test DB | 169 | 169 | 0 | 100.0% | 0 | ~5.2s |
| 2 | `backend/scripts/verify-db-restore.cjs` (`npm run db:restore:verify`) | Dynamic Disposable Target DB | 12 | 12 | 0 | 100.0% | 0 | ~5.8s |
| 3 | `backend/scripts/test-retry-safety-regression.cjs` | Isolated Test DB + Prod Invariant | 31 | 31 | 0 | 100.0% | 0 | ~1.9s |
| 4 | `backend/scripts/test-retry-functionality.cjs` | Isolated Test DB / Ingestion Rollback | 65 | 65 | 0 | 100.0% | 0 | ~4.1s |
| 5 | `backend/scripts/test-api.js` | Fastify Injection / Isolated Test DB | 95 | 95 | 0 | 100.0% | 0 | ~3.2s |
| **Σ** | **Backend Automated Test Assertions** | **All Verification Suites** | **372** | **372** | **0** | **100.0%** | **0** | **~20.2s** |

### 1.2 Frontend Production Build

The production build was compiled independently:

- **Command Executed:** `npm.cmd --prefix frontend run build` (Vite v6.4.5)
- **Module Count:** 1,594 modules transformed
- **Output Artifacts:**
  - `dist/index.html` (1.18 kB │ gzip: 0.67 kB)
  - `dist/assets/index-BxpZ-Z44.css` (39.94 kB │ gzip: 7.26 kB)
  - `dist/assets/index-CfPLf-6Y.js` (329.49 kB │ gzip: 86.93 kB)
- **Build Errors / Warnings:** 0 errors
- **Build Duration:** 24.23s
- **Exit Code:** 0

---

## 2. Suite-by-Suite Test Execution Breakdown

### 2.1 Hardened Admin Security, RBAC & Recovery Ownership Suite
- **Script:** [test-admin-security-and-recovery.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/test-admin-security-and-recovery.cjs)
- **Command:** `node backend/scripts/test-admin-security-and-recovery.cjs`
- **Total Assertions:** 169 / 169 Passed (100.0%)
- **Exit Code:** 0
- **Detailed Scope:**
  - **Part 1 (RBAC & Role Separation):**
    - Missing credentials $\rightarrow$ HTTP 401 (`UNAUTHORIZED_ACCESS`)
    - Invalid Bearer token $\rightarrow$ HTTP 403 (`INVALID_CREDENTIALS`)
    - Invalid header token $\rightarrow$ HTTP 403 (`INVALID_CREDENTIALS`)
    - Valid `COMPLIANCE_API_KEY` on retry $\rightarrow$ HTTP 200 (`success: true`)
    - Valid `ADMIN_API_KEY` on retry $\rightarrow$ HTTP 200 (`success: true`)
    - Unconfigured server keys $\rightarrow$ HTTP 403 (`SERVER_AUTH_NOT_CONFIGURED`)
    - Key-to-role binding: `COMPLIANCE_API_KEY` $\rightarrow$ `COMPLIANCE_OFFICER`
    - Key-to-role binding: `ADMIN_API_KEY` $\rightarrow$ `ADMIN`
    - Client role tampering immunity: Discards client `{ role: 'COMPLIANCE_OFFICER' }` when using Admin key
    - Client role tampering immunity: Discards client `{ role: 'ADMIN' }` when using Compliance key
    - `requireComplianceRole` allows Compliance Officer, rejects Admin with HTTP 403 (`FORBIDDEN_INSUFFICIENT_ROLE`)
    - `requireAdminRole` allows Admin, rejects Compliance Officer with HTTP 403 (`FORBIDDEN_INSUFFICIENT_ROLE`)
    - `requirePrivilegedRole` allows both Compliance Officer and Admin
  - **Part 2 (Token Confidentiality Static Audit):**
    - Confirmed zero functional `localStorage` / `sessionStorage` in `SyncLogs.jsx`
    - Confirmed volatile in-memory token state reset on 401/403 failure
    - Confirmed explicit `handleClearAuthToken` action
    - Confirmed `handleCloseAuthModal` clears input on cancel
    - Confirmed `useEffect` unmount cleanup hook in `SyncLogs.jsx`
    - Confirmed zero `localStorage` / `sessionStorage` in `MetadataApproval.jsx`
    - Confirmed volatile state reset on error/logout in `MetadataApproval.jsx`
    - Confirmed `useEffect` unmount cleanup hook in `MetadataApproval.jsx`
    - Confirmed zero hardcoded secrets or database credentials in frontend files
  - **Part 3 (Hardened Target Safety):**
    - Strict guard rejects production targets: `mf_tracker`, `mf_tracker_v2`
    - Strict guard rejects active test target: `mf_tracker_task4_isolated`
    - Strict regex rejects substring targets: `production_disaster_recovery`, `prod_recovery_db`, etc.
    - Strict regex accepts compliant target: `mf_tracker_recovery_test_disposable_01`
    - Credential sanitization strips passwords and usernames from connection strings
  - **Part 4 (Concurrency Safety):**
    - 100 consecutive target generations with dynamic timestamp, PID, and cryptographically random bytes
    - All 100 targets match `STRICT_RECOVERY_TARGET_REGEX`
    - Set cardinality confirms exactly 100 unique targets (0 collisions)
  - **Part 5 (PostgreSQL OID Ownership & Lifecycle):**
    - Pre-existing database detection on `pg_database` halts before creation
    - SHA-256 backup verification matches authority hash (`e0529a22...`)
    - Corrupted hash detected as mismatch before DB creation
    - Safety guard blocks dropping unverified databases
    - Live disposable DB creation & PostgreSQL catalog OID recorded
    - `verifyDatabaseOwnership` verifies ownership when OID matches
    - Simulated database deletion and recreation under the same name receives distinct PostgreSQL OID
    - `verifyDatabaseOwnership` strictly fails when OID does not match initial creation OID (`reason: 'OID_MISMATCH'`)
    - Cleanup verifies current OID before final drop, leaving zero residue.

### 2.2 Hardened Recovery Verification CLI
- **Script:** [verify-db-restore.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs)
- **Command:** `node backend/scripts/verify-db-restore.cjs`
- **Total Step Checks:** 12 / 12 Passed (100.0%)
- **Exit Code:** 0
- **Summary:** Provisioned dynamic target `mf_tracker_recovery_1795088814014_24008_1b9b8e` with PostgreSQL OID `26917`. Restored 12.53 MB dump via `psql` in 4,443ms. Verified 14,430 funds, 105,294 holdings, 3,676 securities, 2,230 sync logs, 0 orphan holdings, 0 unlinked securities, 0 duplicate holding tuples, and 1,797 verified schemes. Dropped disposable target under OID `26917` with zero residue.

### 2.3 Retry Safety Regression Suite
- **Script:** [test-retry-safety-regression.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/test-retry-safety-regression.cjs)
- **Command:** `node backend/scripts/test-retry-safety-regression.cjs`
- **Total Assertions:** 31 / 31 Passed (100.0%)
- **Exit Code:** 0
- **Summary:** Verified production connection guards, retry failure log deduplication (idempotency), concurrency handling under PostgreSQL advisory locking, and immutable production database counts (105,511 holdings, 14,430 funds, 3,732 securities, 2,245 logs).

### 2.4 Retry Functionality Suite
- **Script:** [test-retry-functionality.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/test-retry-functionality.cjs)
- **Command:** `node backend/scripts/test-retry-functionality.cjs`
- **Total Assertions:** 65 / 65 Passed (100.0%)
- **Exit Code:** 0
- **Summary:** Verified atomic transaction rollback on ingestion failure, authentic retry ingestion for 3 eligible candidates (Monarch, Groww EV, Baroda Large & Mid Cap), strict exclusion of 7 ineligible blocked candidates, and API integration.

### 2.5 Comprehensive API Test Suite
- **Script:** [test-api.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/test-api.js)
- **Command:** `node backend/scripts/test-api.js`
- **Total Assertions:** 95 / 95 Passed (100.0%)
- **Exit Code:** 0
- **Summary:** Verified health probes, fund search, filtering, pagination, holdings breakdown, cross-holding lookups by ISIN, sync logs, input validation, 400/404 handling, and CORS preflight headers.

---

## 3. Positive vs. Negative Path Verification Matrix

| Area Under Test | Positive Paths Exercised | Negative Paths Exercised | Forensic Status |
| :--- | :--- | :--- | :-: |
| **Recovery Target Safety** | Compliant target name accepted; dynamic unique target generation (100 samples). | Production target rejected; active test rejected; substring tricks rejected. | **VERIFIED** |
| **Backup Integrity** | Authentic SHA-256 matches authority hash; companion manifest validated. | Corrupted SHA-256 detected and triggers pre-creation abort. | **VERIFIED** |
| **Pre-Existence Overwrite** | Non-existent target creates fresh database cleanly. | Pre-existing database (`postgres`, `mf_tracker`) triggers fatal block; 0 overwrite. | **VERIFIED** |
| **Catalog OID Identity** | Matching OID permits verified ownership cleanup. | Recreated DB with different OID triggers `OID_MISMATCH` block; refuses drop. | **VERIFIED** |
| **Ownership Tracking** | Invocation-created DB with verified PID and OID drops cleanly. | Unverified DB flags safety warning and skips drop; manual cleanup reported. | **VERIFIED** |
| **Authentication & RBAC** | Valid `COMPLIANCE_API_KEY` (200); valid `ADMIN_API_KEY` (200). | Missing credentials (401); invalid token (403); unconfigured keys (403). | **VERIFIED** |
| **Role Separation** | Compliance Officer accesses compliance & retry routes; Admin accesses retry routes. | Admin accessing compliance-only route rejected with 403 (`FORBIDDEN_INSUFFICIENT_ROLE`). | **VERIFIED** |
| **Role Tampering** | Server derives role strictly from matched server key. | Client-supplied role in headers/body discarded; privilege escalation blocked. | **VERIFIED** |
| **Token Lifecycle** | In-memory token used for authorized calls. | State wiped on 401/403, modal cancel, manual logout, and component unmount. | **VERIFIED** |

---

## 4. Regression Verdict

All **372 automated test assertions** and the production frontend build passed without a single failure or warning.
