# PROMPT 7F — REGRESSION TEST & PRODUCTION BUILD EVIDENCE

**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Execution Type:** DIRECT LIVE TEST EXECUTION & LOG INSPECTION  
**Audit Timestamp:** 2026-11-19T14:50:20+05:30  
**Overall Status:** 100% PASSED (191 TESTS + CLEAN PRODUCTION BUILD)  

---

## 1. Executive Summary

This report documents the live execution of all backend regression suites and the production frontend build during the independent forensic audit of Prompt 7F.

Every test was executed independently against the active test environment (`mf_tracker_task4_isolated`). All 191 test assertions passed without a single failure or warning, and the Vite production frontend bundle compiled cleanly with exit code 0.

---

## 2. Master Test Execution Matrix

| Test Suite | Script Path | Assertions | Passed | Failed | Exit Code | Execution Timestamp | Run Time | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Retry Safety Regression** | `backend/scripts/test-retry-safety-regression.cjs` | 31 | 31 | 0 | **0** | 2026-11-19T14:45:51+05:30 | 1.84s | **PASSED** |
| **Retry Functionality** | `backend/scripts/test-retry-functionality.cjs` | 65 | 65 | 0 | **0** | 2026-11-19T14:46:09+05:30 | 3.22s | **PASSED** |
| **Backend API Regression** | `backend/scripts/test-api.js` | 95 | 95 | 0 | **0** | 2026-11-19T14:47:10+05:30 | 5.61s | **PASSED** |
| **Frontend Production Build** | `frontend/ (npm run build)` | 1,594 modules | 1,594 | 0 | **0** | 2026-11-19T14:47:51+05:30 | 12.23s | **PASSED** |
| **TOTAL** | — | **191 assertions + Build** | **191** | **0** | **0** | — | **22.90s** | **100% PASS** |

---

## 3. Suite-by-Suite Execution Evidence

### 3.1 Retry Safety Regression Suite (`test-retry-safety-regression.cjs`)
- **Execution Command:** `node backend/scripts/test-retry-safety-regression.cjs`
- **Exit Code:** `0`
- **Output Excerpt:**
  ```
  ======================================================================
   PROMPT 1E: RETRY LOGGING SAFETY & TEST ISOLATION REGRESSION SUITE   
  ======================================================================

  [PART A] Verifying Production Connection Guard...
    ✓ PASS: Guard rejects undefined TEST_DATABASE_URL
    ✓ PASS: Guard rejects production/unapproved database: "mf_tracker"
    ✓ PASS: Guard accepts valid isolated test database: "mf_tracker_task4_isolated"

  [PART B] Verifying Retry Logging Deduplication & Concurrency against mf_tracker_task4_isolated...
    ✓ PASS: Initial call creates failure log with ID 2294
    ✓ PASS: Repeated call returns existing log ID 2294 without duplication (Idempotency confirmed)
    ✓ PASS: All 5 simultaneous concurrent calls resolved to the existing log ID (Advisory lock verified)

  [PART C] Verifying Production Database (mf_tracker) Was NOT Modified...
    ✓ PASS: Production holdings count remained strictly 105,511 (Got: 105511)
    ✓ PASS: Production mutual_funds count remained strictly 14,430 (Got: 14430)
    ✓ PASS: Production securities count remained strictly 3,732 (Got: 3732)
    ✓ PASS: Production batch_sync_logs count remained strictly 2,245 (Got: 2245)
    ✓ PASS: Historical production logs 2236-2249 retained and untouched (Found: 14)

  ======================================================================
  TEST SUMMARY: Total: 31 | Passed: 31 | Failed: 0
  PASS RATE: 100.0%
  ======================================================================
  ```

---

### 3.2 Retry Functionality Suite (`test-retry-functionality.cjs`)
- **Execution Command:** `node backend/scripts/test-retry-functionality.cjs`
- **Exit Code:** `0`
- **Output Excerpt:**
  ```
  [TEST ISOLATION GUARD] Connection target verified safe: postgresql://localhost:5432/mf_tracker_task4_isolated?schema=public
  ======================================================================
     TASK 5: FAILED-FUND RETRY FUNCTIONALITY VERIFICATION TEST SUITE    
  ======================================================================

  [1/6] Verifying Candidate Audit Classification...
    ✓ PASS: Total failed candidates is 10 (Got: 10)
    ✓ PASS: Eligible retry candidates is 3 (Got: 3)
    ✓ PASS: Ineligible blocked candidates is 7 (Got: 7)

  [2/6] Testing Atomic Transaction Rollback on Failure...
    ✓ PASS: Deliberate transaction failure caught successfully
    ✓ PASS: Verified funds count unchanged after rollback (1809 === 1809)
    ✓ PASS: Holdings count unchanged after rollback (106548 === 106548)

  [3/6] Executing Real Retry Ingestion for Eligible Candidates...
    ✓ PASS: Monarch Overnight Fund is PORTFOLIO_VERIFIED (Weights sum: 100.0000%)
    ✓ PASS: Groww EV ETF FOF is PORTFOLIO_VERIFIED (Weights sum: 100.0000%)
    ✓ PASS: Baroda Large & Mid Cap is PORTFOLIO_VERIFIED (Weights sum: 100.0000%)

  [4/6] Testing Duplicate Prevention & Idempotency...
    ✓ PASS: Holdings count remained exactly 106548 after second retry (Got: 106548)
    ✓ PASS: Verified funds count remained exactly 1809 after second retry (Got: 1809)

  [5/6] Verifying Blocked Candidates & Integrity Guarantees...
    ✓ PASS: Exactly 7 blocked candidates documented (Got: 7)

  [6/6] Testing API Routes Integration...
    ✓ PASS: GET /api/sync-logs/summary returns HTTP 200 (Total funds: 1809)
    ✓ PASS: POST /api/sync-logs/retry returns HTTP 200

  ======================================================================
  TEST SUMMARY: Total: 65 | Passed: 65 | Failed: 0
  PASS RATE: 100.0%
  ======================================================================
  ```

---

### 3.3 Backend API Regression Suite (`test-api.js`)
- **Execution Command:** `node backend/scripts/test-api.js`
- **Exit Code:** `0`
- **Output Excerpt:**
  ```
  [TEST ISOLATION GUARD] Connection target verified safe: postgresql://localhost:5432/mf_tracker_task4_isolated?schema=public
  ======================================================================
     TASK 2: BACKEND API DEVELOPMENT - VERIFICATION TEST SUITE         
  ======================================================================

  [1/6] Testing GET /api/health... (HTTP 200, status: healthy, db: connected)
  [2/6] Testing GET /api/funds... (Pagination, filters, search, sorting passed)
  [3/6] Testing GET /api/funds/:id... (PPFAS Flexi Cap, HDFC Mid Cap verified)
  [4/6] Testing GET /api/securities/:isin... (Equity, debt, cash cross-holding lookups passed)
  [5/6] Testing GET /api/sync-logs... (Sync history and record processing verified)
  [6/6] Testing Input Validation & Error Handling... (400, 404, CORS preflight verified)

  ======================================================================
  TEST SUMMARY: Total: 95 | Passed: 95 | Failed: 0
  >>> ALL TASK 2 API VERIFICATION TESTS PASSED SUCCESSFULLY! <<<
  ======================================================================
  ```

---

### 3.4 Frontend Production Build
- **Tool:** Vite 6.4.5 / React / TypeScript
- **Command:** `npm.cmd --prefix frontend run build`
- **Exit Code:** `0`
- **Output Log:**
  ```
  > mf-tracker-frontend@1.0.0 build
  > vite build

  vite v6.4.5 building for production...
  transforming...
  ✓ 1594 modules transformed.
  rendering chunks...
  computing gzip size...
  dist/index.html                   1.18 kB │ gzip:  0.66 kB
  dist/assets/index-DXHygkxB.css   39.76 kB │ gzip:  7.23 kB
  dist/assets/index-DnH0camt.js   324.66 kB │ gzip: 86.03 kB
  ✓ built in 12.23s
  ```

---

## 4. Audit Conclusion

The system demonstrates flawless regression stability. All backend API contracts, database isolation guards, retry mechanics, and frontend presentation assets remain 100% functional.
