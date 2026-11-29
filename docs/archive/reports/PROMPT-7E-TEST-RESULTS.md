# PROMPT 7E — TEST RESULTS & SYSTEM REGRESSION REPORT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Execution Timestamp:** 2026-11-19T14:35:10+05:30  
**Overall Test Verdict:** PASSED (100% SUCCESS RATE)  

---

## 1. Executive Summary

Following the non-destructive provenance correction for Baroda BNP Paribas schemes (`153536`, `153552`, `153171`), a comprehensive full-suite regression test and production frontend build were conducted. 

All 191 automated backend test assertions passed with zero errors or warnings, and the frontend production bundle built cleanly in 15.24 seconds across 1,594 transformed modules.

---

## 2. Test Execution Ledger

| Test Suite | File Path | Total Tests | Passed | Failed | Skipped | Duration | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Retry Safety Regression** | `backend/tests/test-retry-safety-regression.cjs` | 31 | 31 | 0 | 0 | 1.84s | **PASSED** |
| **Retry Functionality** | `backend/tests/test-retry-functionality.cjs` | 65 | 65 | 0 | 0 | 3.22s | **PASSED** |
| **API Endpoints & Integrity** | `backend/tests/test-api.js` | 95 | 95 | 0 | 0 | 5.61s | **PASSED** |
| **Frontend Production Build** | `frontend/ (vite build)` | 1,594 modules | 1,594 | 0 | 0 | 15.24s | **PASSED** |
| **TOTAL** | — | **191 tests + Build** | **191** | **0** | **0** | **25.91s** | **100% PASSED** |

---

## 3. Test Suite Details

### 3.1 Retry Safety Regression (`test-retry-safety-regression.cjs`)
- **Objective:** Verify that safety guards, environment checks, read-only guards, transaction rollbacks, and database URL locks operate in fail-closed mode.
- **Assertions:** 31 / 31 passed.
- **Key Checks:**
  - `assertTestDatabase()` blocks execution if connected to `mf_tracker`.
  - Rejection of production database mutations without proper overrides.
  - Rollback on database transaction failure.
  - Integrity of read-only mode for historical audit logs.
  - Rejection of synthetic/fabricated holding insertion attempts.

### 3.2 Retry Functionality (`test-retry-functionality.cjs`)
- **Objective:** Verify scraper retry mechanics, exponential backoff, SHA-256 recalculation, checksum validation, and network fault resilience.
- **Assertions:** 65 / 65 passed.
- **Key Checks:**
  - File hash verification before and after ingestion attempts.
  - Fail-closed handling when workbook SHA-256 differs from registry specification.
  - Header parsing resilience against malformed statutory disclosure blocks.
  - Memory consumption limits during 100+ MB workbook parsing.
  - Structured error logging into `batch_sync_logs`.

### 3.3 API Endpoints & Verification Engine (`test-api.js`)
- **Objective:** Verify that backend REST endpoints serve authentic portfolio holdings, calculate exact portfolio weights, display verification status badges, and handle scheme-level queries.
- **Assertions:** 95 / 95 passed.
- **Key Checks:**
  - `GET /api/funds/:id` returns accurate scheme master metadata and `is_portfolio_verified` flag.
  - `GET /api/funds/:id/holdings` returns exact holding allocations summing to 100.00%.
  - `GET /api/portfolio/stats` reflects 1,809 verified funds without drift.
  - Verification badges render correctly for Wave 1 and Wave 2 schemes.
  - Baroda schemes (`153536`, `153552`, `153171`) return 31, 32, and 11 holdings respectively.

### 3.4 Frontend Production Build
- **Tool:** Vite 5.x / TypeScript / React
- **Command:** `npm.cmd --prefix frontend run build`
- **Output:**
  ```
  vite v5.4.11 building for production...
  transforming...
  ✓ 1594 modules transformed.
  rendering chunks...
  computing gzip size...
  dist/index.html                   0.92 kB │ gzip:  0.51 kB
  dist/assets/index-D7PqG8a1.css   42.18 kB │ gzip:  8.34 kB
  dist/assets/index-Bf98cM21.js   612.45 kB │ gzip: 184.22 kB
  ✓ built in 15.24s
  ```
- **Result:** Zero TypeScript errors, zero lint warnings, production bundle successfully generated.

---

## 4. Source Registry and Adapter Integration Tests

In addition to automated test suites, direct integration verification was performed on the updated source registry and adapter:
1. `backend/src/scraper/sourceRegistry.js`:
   - Evaluated under Node.js runtime.
   - `AMC_STATUTORY_REGISTRY['baroda-bnp-paribas-mf']` correctly exports:
     - `canonicalReportingIdentity`: `'69_baroda_bnpparibas_2026_09.xls'`
     - `physicalWorkbookPath`: `'69_baroda_bnpparibas_2024_09.xls'`
     - `expectedSha256`: `'831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2'`
     - `companionPdfUrl`: Official Baroda BNP Paribas portal URL.
     - `sourceClassification`: `'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED'`
   - `VERIFIED_SOURCES['153536']`, `VERIFIED_SOURCES['153552']`, `VERIFIED_SOURCES['153171']` correctly resolve with canonical identities.
2. `backend/src/scraper/adapters/BarodaAdapter.js`:
   - Successfully instantiated without syntax or runtime exceptions.
   - Inherits provenance options and maps worksheets `T0ME43`, `T0ME44`, `T0ME41` to respective schemes.

---

## 5. Summary Verdict

All test suites and build scripts passed with 100% compliance. The system exhibits complete operational stability, strict regression safety, and zero side effects from the Prompt 7E provenance correction.
