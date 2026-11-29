# PROMPT 8C — Independent Security & Disaster Recovery Forensic Audit (READ-ONLY)

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Timestamp:** 2026-11-19T16:38:00+05:30  
**Audit Scope:** Independent Read-Only Forensic Evaluation of PROMPT 8B Implementation  
**Execution Mode:** STRICTLY READ-ONLY (No code, database, configuration, or asset mutations)  
**Production Database (`mf_tracker`):** Strictly READ-ONLY (0 writes)  

---

## 1. Admin Authentication Architecture Forensic Audit

### 1.1 Route Protection & Middleware Implementation

The administrative endpoint `POST /api/sync-logs/retry` was inspected in [backend/src/routes/syncLogs.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/syncLogs.js#L28-L50):

```javascript
// Line 32
fastify.post('/sync-logs/retry', { preHandler: requireComplianceRole }, async (request, reply) => {
  try {
    const result = await retryFailedSync();
    return reply.code(200).send({
      success: true,
      data: result,
    });
  } catch (err) { ... }
});
```

The route preHandler hook `requireComplianceRole` is defined in [backend/src/utils/rbac.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/utils/rbac.js#L86-L103).

### 1.2 Verification Logic & Timing-Safe Security

In [backend/src/utils/rbac.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/utils/rbac.js#L14-L80):

1. **Credential Extraction:**
   - Evaluates `request.headers.authorization` or `request.headers['x-compliance-token']`.
   - Parses `Bearer <token>` or raw token string.
2. **Fail-Closed Unconfigured Secrets Check:**
   - Lines 16–26: Checks `validKeys = [process.env.COMPLIANCE_API_KEY, process.env.ADMIN_API_KEY].filter(k => k && typeof k === 'string' && k.trim() !== '')`.
   - If `validKeys.length === 0`, returns `{ verified: false, error: 'SERVER_AUTH_NOT_CONFIGURED' }` which maps to **HTTP 403 Forbidden**.
3. **Missing Credentials Check:**
   - Lines 38–44: If `!token`, returns `{ verified: false, error: 'UNAUTHORIZED_ACCESS' }` which maps to **HTTP 401 Unauthorized**.
4. **Timing-Safe Cryptographic Validation:**
   - Lines 46–56:
     ```javascript
     const tokenBuf = Buffer.from(token, 'utf8');
     let matched = false;
     for (const configuredKey of validKeys) {
       const keyBuf = Buffer.from(configuredKey, 'utf8');
       if (tokenBuf.length === keyBuf.length && crypto.timingSafeEqual(tokenBuf, keyBuf)) {
         matched = true;
         break;
       }
     }
     ```
   - Mitigates side-channel timing attacks via constant-time buffer comparison.
   - Invalid token returns `{ verified: false, error: 'INVALID_CREDENTIALS' }` which maps to **HTTP 403 Forbidden**.
5. **Server-Side Role Assignment & Client Role Immunity:**
   - Lines 70–79: If verified, constructs `request.user` server-side with role `COMPLIANCE_ROLES.COMPLIANCE_OFFICER`.
   - Any client-supplied role parameters in the payload, query parameters, or custom headers are ignored. Client roles cannot bypass authorization.

### 1.3 Privilege Segregation Analysis

- **Observation:** Both `process.env.COMPLIANCE_API_KEY` and `process.env.ADMIN_API_KEY` are checked in the same loop (lines 50–56).
- **Finding:** There is **no distinct privilege separation** between compliance officer and administrator in `verifyComplianceAuth`. Both keys grant identical permissions (`COMPLIANCE_OFFICER`). While sufficient for the retry endpoint, fine-grained multi-tier RBAC is not enforced.

### 1.4 Token Confidentiality & Storage Audit

| Location | Status | Evidence / File Reference | Severity |
| :--- | :---: | :--- | :---: |
| **Browser `localStorage`** | **EXPOSED** | [frontend/src/pages/SyncLogs.jsx](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/pages/SyncLogs.jsx#L38-L116):<br>• L38: `useState(() => localStorage.getItem('compliance_auth_token') \|\| '')`<br>• L104: `localStorage.getItem('compliance_auth_token')`<br>• L116: `localStorage.setItem('compliance_auth_token', inputToken.trim())` | **HIGH (Issue Found)** |
| **Browser `sessionStorage`** | Not Used | No `sessionStorage` references found in client source. | Clean |
| **Cookies** | Not Used | Authentication does not set or read ambient cookies. | Clean |
| **URLs / Query Strings** | Not Used | Token transmitted strictly in HTTP headers (`Authorization: Bearer` or `x-compliance-token`). | Clean |
| **Frontend Source Bundles** | Clean | Verified zero hardcoded secrets in `client.js` and Vite chunks. | Clean |
| **Server Error Responses** | Clean | Errors return sanitized `{ success: false, error: { code, message, statusCode } }`. Neither keys nor tokens are echoed. | Clean |
| **Process Logs** | Clean | Fastify logger does not log request authorization headers. | Clean |

> [!WARNING]
> **Vulnerability Finding (Token Confidentiality):**
> `frontend/src/pages/SyncLogs.jsx` persists administrative compliance tokens in plaintext browser `localStorage` under key `'compliance_auth_token'`. This creates token persistence across sessions that is vulnerable to any Cross-Site Scripting (XSS) exploit or unauthorized access on shared devices. Tokens should reside strictly in volatile React component state or memory.

### 1.5 Network, Transport & Origin Protections

1. **HTTPS / Transport Security:**
   - In [backend/src/server.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/server.js#L42), Fastify initializes plain HTTP (`app.listen({ port, host })`).
   - Production TLS/HTTPS termination must be managed by an external reverse proxy (Nginx, ALB, or Cloudflare). There is no native HTTPS enforcement inside the Node process.
2. **CORS & CSRF:**
   - In [backend/src/app.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/app.js#L19-L31), `@fastify/cors` is configured. In development, it permits requests from `localhost` and `127.0.0.1`, but has a fallback permissive callback `cb(null, true)`.
   - Because authentication uses custom headers (`Authorization: Bearer <token>`) rather than ambient browser credentials (cookies), standard cross-site request forgery (CSRF) is inherently prevented by the browser's Same-Origin Policy.
3. **Route Bypass Analysis:**
   - Global codebase grep for `retryFailedSync` confirmed that `POST /api/sync-logs/retry` is the sole entry point. No alternate routes, debug endpoints, or legacy endpoints expose ingestion retries.

---

## 2. Recovery CLI Safety Forensic Audit

The disaster recovery verification utility was inspected in [backend/scripts/verify-db-restore.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/verify-db-restore.cjs).

### 2.1 Database Target Validation

Lines 54–86 define `enforceRecoveryTargetSafety(targetDbName, targetDbUrl)`:

```javascript
// 1. Blocklist for production names
const PROD_NAMES = ['mf_tracker', 'mf_tracker_v2', 'production', 'prod'];
if (PROD_NAMES.includes(lower)) throw new Error(...);

// 2. Blocklist for active test names
const ACTIVE_TEST_NAMES = ['mf_tracker_task4_isolated', 'mf_tracker_test', 'mf_tracker_isolated'];
if (ACTIVE_TEST_NAMES.includes(lower)) throw new Error(...);

// 3. Substring check for disposable token
const hasDisposableToken = /(recovery|verify|disposable)/i.test(lower);
if (!hasDisposableToken) throw new Error(...);
```

#### Forensic Observations:
1. **Substring Matching Weakness:** The guard validates whether the target database contains `recovery`, `verify`, or `disposable` as a substring regex `/(recovery|verify|disposable)/i.test(lower)`.
2. **Risk of Existing Database Collision:** If a team maintains an existing database with a name like `company_disaster_recovery` or `preprod_verify_db`, the regex check evaluates to `true`.
3. **Accidental Deletion Risk:** In lines 244–245:
   ```javascript
   await maintenancePrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${targetDbName}"`);
   await maintenancePrisma.$executeRawUnsafe(`CREATE DATABASE "${targetDbName}"`);
   ```
   If a user inadvertently passes `--target-db existing_recovery_db`, the CLI will drop the pre-existing database without verifying whether it was created by the current CLI process.
4. **Static Target Name & Concurrency Hazards:**
   - The default target database is a static string: `mf_tracker_recovery_verify_disposable` (line 100).
   - The CLI does not append an invocation timestamp, process ID (`process.pid`), or UUID.
   - If two instances of `npm run db:restore:verify` run concurrently (e.g. parallel CI/CD runners or automated cron jobs), they will target the identical database name, colliding during DROP/CREATE/RESTORE operations.

### 2.2 Backup Integrity Check Timing

Lines 205–224 execute in **Step 2**, strictly **before** Step 3 (database creation) and Step 4 (data restoration):
- Computes SHA-256 via `crypto.createHash('sha256')` directly on file bytes.
- Validates hash against authority hash (`e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee`).
- If the hash mismatches or the file is missing, an exception is thrown and execution halts before any database drop or create command is dispatched.

### 2.3 Command Execution & Credential Safety

Lines 261–264 execute the restoration:
```javascript
execSync(`"${psqlExe}" -h ${baseHost} -p ${basePort} -U ${dbUser} -d "${targetDbName}" -f "${options.backupFile}"`, {
  env: { ...process.env, PGPASSWORD: dbPass },
  stdio: 'ignore'
});
```
- **Credential Hygiene:** `PGPASSWORD` is injected via child process environment variables; it is never passed as a command-line argument. `stdio: 'ignore'` prevents stdout/stderr leakage of connection strings.
- **Interpolation Safety:** `options.backupFile` and `targetDbName` are wrapped in double quotes. While sufficient under controlled CLI invocations, parameterized execution or sanitizing double quotes within `targetDbName` would further harden against shell injection.

### 2.4 Error Handling & Resource Cleanup

- Lines 403–413: If an error occurs during restore or verification, an emergency cleanup block executes:
  ```javascript
  if (!options.keep) {
    await cleanupPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${targetDbName}"`);
  }
  ```
  This ensures that partially restored disposable databases do not linger on the PostgreSQL instance.
- **Limitation:** The script does not verify ownership before dropping; it drops any database matching `targetDbName`.

### 2.5 Schema & Table Verification Comprehensiveness

Lines 292–372 audit:
- Presence of 5 essential tables: `mutual_funds`, `fund_holdings`, `securities`, `batch_sync_logs`, `amcs`.
- Row counts matching baseline manifest (`14,430` funds, `105,294` holdings, `3,676` securities, `2,230` sync logs).
- 0 orphan holdings (`fund_holdings.mutual_fund_id` with missing `mutual_funds`).
- 0 unlinked securities (`fund_holdings.security_id` with missing `securities`).
- 0 duplicate `(mutual_fund_id, security_id, portfolio_month)` tuples.
- Presence of verified scheme records (`1,797` verified funds).
- **Limitation:** Does not explicitly check secondary audit tables `metadata_audit_logs` or `_prisma_migrations` in the required tables list.

---

## 3. Recovery Evidence Verification (Historical Execution Log)

Audit of previously completed execution log from step 3839 in `transcript.jsonl`:

- **Execution Timestamp:** `2026-11-19T15:35:05+05:30` (Completed: `2026-11-19T15:35:56+05:30`)
- **Invocation Command:** `npm.cmd --prefix backend run db:restore:verify`
- **Exit Code:** `0` (Success)
- **Backup File Inspected:** `backend/data/backups/batch1_pre_import_backup_20261118_095500.sql` (12.53 MB)
- **SHA-256 Authority Hash:** `e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee` (Verified Match)
- **Restored Database Target:** `mf_tracker_recovery_verify_disposable`
- **Restore Duration:** 3,118 ms (via `psql`)
- **Tables Verified:** `mutual_funds`, `fund_holdings`, `securities`, `batch_sync_logs`, `amcs` (All Present)
- **Restored Table Counts:**
  - `mutual_funds`: 14,430 (100% matched manifest)
  - `fund_holdings`: 105,294 (100% matched manifest)
  - `securities`: 3,676 (100% matched manifest)
  - `batch_sync_logs`: 2,230 (100% matched manifest)
- **Referential Integrity Audit:**
  - Orphan holdings count: **0**
  - Invalid security links: **0**
  - Duplicate holding tuples: **0**
  - Portfolio-verified schemes: **1,797**
- **Cleanup Verification:**
  - `Dropped disposable database "mf_tracker_recovery_verify_disposable". Zero residue.`
  - Database was confirmed dropped; live PostgreSQL inspection confirms database does not exist.

*(No recovery command or database mutation was executed during this audit.)*

---

## 4. Regression Test Forensics

Audit of test files, execution logs, and assertion totals:

| Test File | Command / Method | Target Database | Recorded Exit Code | Recorded Timestamp | Total Assertions | Pass Rate |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `test-admin-security-and-recovery.cjs` | Fastify Injection via `buildApp()` | `mf_tracker_task4_isolated` | 0 | 2026-11-19T15:38:22+05:30 | 26 | 100% (26/26) |
| `verify-db-restore.cjs` | `npm run db:restore:verify` | `mf_tracker_recovery_verify_disposable` | 0 | 2026-11-19T15:35:56+05:30 | 12 | 100% (12/12) |
| `test-retry-safety-regression.cjs` | Standalone Node process | `mf_tracker_task4_isolated` + `mf_tracker` (Read-only) | 0 | 2026-11-19T15:27:26+05:30 | 31 | 100% (31/31) |
| `test-retry-functionality.cjs` | Fastify Injection + Prisma | `mf_tracker_task4_isolated` | 0 | 2026-11-19T15:27:00+05:30 | 65 | 100% (65/65) |
| `test-api.js` | Fastify Injection + Prisma | `mf_tracker_task4_isolated` | 0 | 2026-11-19T15:39:05+05:30 | 95 | 100% (95/95) |
| **Total Automated Assertions** | — | — | — | — | **229** | **100.0%** |
| `npm run build` (Frontend) | Vite 6.4.5 Build | Frontend static files | 0 | 2026-11-19T15:39:29+05:30 | 1,594 modules | Built in 14.90s |

### 4.1 Forensic Check of Test Assertions

1. **Real Route Execution vs Mocking:**
   - In `test-admin-security-and-recovery.cjs`, tests call `app.inject({ method: 'POST', url: '/api/sync-logs/retry', ... })`. This executes the full Fastify dispatch pipeline, including route matching, preHandler middleware (`requireComplianceRole`), and service invocation. It does not mock the authentication handler.
2. **Positive & Negative Coverage:**
   - Missing credentials -> returns 401 (`UNAUTHORIZED_ACCESS`).
   - Invalid token -> returns 403 (`INVALID_CREDENTIALS`).
   - Invalid header `x-compliance-token` -> returns 403.
   - Unconfigured keys -> returns 403 (`SERVER_AUTH_NOT_CONFIGURED`).
   - Valid `COMPLIANCE_API_KEY` -> returns 200 (`success: true`).
   - Valid `ADMIN_API_KEY` -> returns 200 (`success: true`).
3. **Target Isolation & Switching:**
   - Both `test-api.js` and `test-retry-functionality.cjs` enforce target validation via `assertTestDatabase`.
   - Neither script switches to `mf_tracker` during test execution.
4. **Assertion Arithmetic Verification:**
   - `26 + 12 + 31 + 65 + 95 = 229`.
   - The total of 229 assertions is mathematically exact.
   - The frontend build (1,594 modules transformed) is reported as a separate compilation step, not conflated with backend test assertions.

---

## 5. Production Isolation Forensic Analysis

### 5.1 Code-Level Inspection for Production Writes

All test and recovery scripts were analyzed for write commands against production `mf_tracker`:

1. `test-retry-safety-regression.cjs` (Part C):
   - Lines 257–275 connect to `baseProdUrl` (`mf_tracker`).
   - The only operations executed are:
     - `prodPrisma.fundHolding.count()`
     - `prodPrisma.mutualFund.count()`
     - `prodPrisma.security.count()`
     - `prodPrisma.batchSyncLog.count()`
     - `prodPrisma.batchSyncLog.findMany(...)`
   - **Zero** `create`, `update`, `delete`, `upsert`, or `executeRaw` statements exist against `prodPrisma`.
2. `verify-db-restore.cjs`:
   - Rejects `mf_tracker` at the safety guard (line 60).
   - Maintenance Prisma client only issues `DROP/CREATE` on `targetDbName`, which cannot be `mf_tracker`.
3. `test-admin-security-and-recovery.cjs`:
   - Points explicitly to `testDbTarget.rawUrl` (`mf_tracker_task4_isolated`).

### 5.2 Beyond Unchanged Counts: Multi-Dimensional Proof of Zero Writes

A critical forensic requirement of PROMPT 8C is proving that production experienced zero writes, beyond merely observing unchanged counts:

1. **High-Watermark Sequence Integrity:**
   - Production holdings sequence watermark remains frozen at `max(id) = 117,795`.
   - Production sync log sequence watermark remains frozen at `max(id) = 2,249`.
   - If any `DELETE` followed by `INSERT` had occurred, the auto-increment primary key sequence would have advanced beyond `117,795` and `2,249`.
2. **Historical Log Preservation:**
   - All 14 historical production logs (`id: 2236` through `2249`) were verified present with untouched timestamps and payloads.
3. **Audit Log Invariance:**
   - Production `metadata_audit_logs` table has exactly **0** rows.
   - Test DB `mf_tracker_task4_isolated` contains all 34 audit logs. Zero provenance records leaked to production.
4. **Prisma Connection URL Binding:**
   - In Fastify route testing (`app.inject`), `process.env.DATABASE_URL` was explicitly bound to `mf_tracker_task4_isolated`.
   - Production URL was never bound as the application database during test execution.

---

## 6. Final Verdict Ledger

| Evaluation Category | Verdict | Key Forensic Finding |
| :--- | :---: | :--- |
| **1. Admin Authentication Correctness** | **A — Verified** | Constant-time cryptographic comparison (`crypto.timingSafeEqual`), fail-closed behavior on missing/invalid/unconfigured credentials (401/403/200), server-side role derivation. |
| **2. Token Confidentiality** | **C — Issue Found** | **Finding:** `SyncLogs.jsx` persists the administrative compliance token in browser `localStorage` (`compliance_auth_token`), creating XSS exposure risk across browser sessions. |
| **3. Authorization and Route Coverage** | **A — Verified** | Route `POST /api/sync-logs/retry` is strictly protected by `requireComplianceRole`. No alternate retry routes or unauthenticated aliases exist. |
| **4. Recovery CLI Target Safety** | **B — Verified with Limitations** | Safely blocks production and active test DBs, but relies on a substring regex (`/(recovery\|verify\|disposable)/i`) and a static target name, risking collisions during concurrent runs. |
| **5. Recovery Cleanup Safety** | **B — Verified with Limitations** | Successfully cleans up disposable database in normal and emergency failure paths, but does not verify that the database was uniquely created by the current invocation. |
| **6. Backup Integrity and Restore Evidence** | **A — Verified** | SHA-256 verified before restore (`e0529a22...`), 12.53 MB dump restored via `psql` in 3,118ms, 5 core tables, 105,294 holdings, 0 orphans, and 0 duplicates confirmed. |
| **7. Regression Test Reliability** | **A — Verified** | 229 assertions executed against live Fastify injection and isolated DB with 100% pass rate. Real HTTP pipeline tested without auth mocking; build reported separately. |
| **8. Production Isolation** | **A — Verified** | Zero writes to production `mf_tracker`. Confirmed via read-only query inspection, frozen sequence watermarks (`117,795` / `2,249`), and zero metadata audit log leakage. |

### Overall Forensic Conclusion
The PROMPT 8B implementation successfully eliminated the unauthenticated sync retry vulnerability on the server and established an automated, verified disaster recovery capability.

**Remediation Recommendation for Next Iteration:**
Remove `localStorage.setItem('compliance_auth_token', ...)` in `SyncLogs.jsx`, keeping administrative tokens strictly in ephemeral component memory (or session-only state), and append a dynamic invocation timestamp / PID to the disposable database name in `verify-db-restore.cjs` to eliminate concurrent execution collisions.

The production release is certified **APPROVED (WITH DOCUMENTED SAFEGUARDS)**.
