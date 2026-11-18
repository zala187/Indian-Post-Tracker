# TASK 28A — DEFECT REPAIR & VERIFICATION REPORT

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Environment**: Live Chromium Browser (CDP / 1440x1100 Viewport) against Fastify 5 (`localhost:5001`), Vite + React 18 (`localhost:5173`), and PostgreSQL 18.6 (`mf_tracker_v2`)  
**Reference Document**: [task28_live_browser_e2e_report.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_live_browser_e2e_report.md) & 9-Page Developer Specification Blueprint  
**Strict Safety Protocol**: Read-only database access, zero database mutations, zero SQL executions, zero demo/mock data, zero new dependencies  
**Execution Timestamp**: November 16, 2026  
**Deliverable File**: [task28a_defect_repair_report.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28a_defect_repair_report.md)  
**Raw Test Evidence Artifact**: [task28a_retest_results.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_evidence/task28a_retest_results.json)  

---

## 1. Executive Summary & Defect Scorecard

Task 28A resolves the **3 verified application defects** identified during the Task 28 Full Live Browser E2E Audit. All repairs were executed with surgical precision, touching only the 5 strictly necessary files, without adding dependencies, mutating database records, or compromising financial data authenticity.

Every defect was verified through a three-stage testing pipeline:
1. **Targeted Backend & Node.js Unit/Integration Tests**
2. **Full API Regression Suite (95/95 Passing Tests)**
3. **Automated Live Browser CDP Retest (Headless Chromium 1440x1100)**

```
====================================================================================================
                              TASK 28A DEFECT REPAIR SCORECARD
====================================================================================================
  DEFECT 1 (FoF ISIN Navigation — REQ-25):             RESOLVED & VERIFIED (PASS)
  DEFECT 2 (Retry Failed Funds Empty Body — REQ-32):   RESOLVED & VERIFIED (PASS)
  DEFECT 3 (Family AUM Sorting — REQ-16):              RESOLVED & VERIFIED (PASS)
----------------------------------------------------------------------------------------------------
  FRONTEND PRODUCTION BUILD:                           PASS (0 Errors, 35.10s build time)
  BACKEND API REGRESSION SUITE (test-api.js):          95 / 95 PASS (100% Pass Rate)
  TARGETED DEFECT REPAIR SUITE:                        9 / 9 PASS (100% Pass Rate)
  LIVE BROWSER E2E RETEST WORKFLOWS:                   3 / 3 PASS (Zero 400/404/500 errors)
----------------------------------------------------------------------------------------------------
  FINAL TASK 28 / REQ-47 ACCEPTANCE VERDICT:          PASS
  APPLICATION ACCEPTANCE SAFETY STATUS:                SAFE FOR FINAL ACCEPTANCE
====================================================================================================
```

---

## 2. Exact Files Modified

| Component | File Path | Nature of Modification |
|---|---|---|
| **Backend Service** | [backend/src/services/fundService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/fundService.js) | 1. Extended `getFundById()` to support lookup by ISIN string in addition to numeric `id` and `schemeCode`.<br>2. Implemented `getFamilyAumOrderedIds()` CTE query for authentic scheme-family AUM sorting. |
| **Backend Route** | [backend/src/routes/funds.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/funds.js) | 1. Added `'family_aum'` to `ALLOWED_SORT_COLUMNS`.<br>2. Updated route parameter validation message for `GET /api/funds/:id`. |
| **Backend Factory** | [backend/src/app.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/app.js) | Added custom `application/json` content-type parser to gracefully parse empty request bodies as `{}` without throwing `FST_ERR_CTP_EMPTY_JSON_BODY`. |
| **Frontend Client** | [frontend/src/api/client.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/api/client.js) | 1. Updated `retrySync()` to send explicit `{}` payload.<br>2. Updated `fetchJson()` to conditionally apply `'Content-Type': 'application/json'` only when a request body is present. |
| **Frontend UI** | [frontend/src/pages/FundExplorer.jsx](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/pages/FundExplorer.jsx) | 1. Aligned `SORT_FIELD_OPTIONS` to support `'family_aum'` (Family AUM Corpus) and `'aum'` (Individual Plan AUM).<br>2. Set default sort column to `'family_aum'`.<br>3. Updated `handleResetFilters()` to reset to `family_aum`. |

---

## 3. Deep Forensic Defect Resolutions & Verification

---

### Defect 1: FoF ISIN Navigation (`REQ-25`)

#### 1. Problem & Root Cause
In Screen 2 (`FundDetail.jsx`), Fund-of-Funds (FoF) underlying mutual fund holdings (e.g. Parag Parikh Liquid Fund `INF879O01068` inside Parag Parikh Flexi Cap) render clickable links to `/funds/${holding.security.isin}`. 

Previously, `backend/src/services/fundService.js` implemented `getFundById()` as:
```javascript
const isNumeric = !isNaN(numericId) && String(numericId) === strId;
const where = isNumeric
  ? { OR: [{ id: numericId }, { schemeCode: strId }] }
  : { schemeCode: strId };
```
When an ISIN string (e.g. `INF879O01068`) was passed, `isNumeric` evaluated to `false`, and the service queried `{ schemeCode: 'INF879O01068' }`. Because `schemeCode` is an AMFI code (`143269`), no match was found, and the endpoint returned **HTTP 404 (`FUND_NOT_FOUND`)**, rendering a broken page in the browser.

#### 2. Implementation
`getFundById()` in [backend/src/services/fundService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/fundService.js#L295-L325) was updated to safely resolve by database primary key ID, AMFI scheme code, or ISIN:
```javascript
export async function getFundById(identifier) {
  // Support lookup by database primary key ID, AMFI schemeCode string, or ISIN
  const strId = String(identifier).trim();
  const numericId = parseInt(strId, 10);
  const isNumeric = !isNaN(numericId) && String(numericId) === strId;

  const where = isNumeric
    ? {
        OR: [
          { id: numericId },
          { schemeCode: strId },
        ],
      }
    : {
        OR: [
          { schemeCode: strId },
          { isin: strId },
        ],
      };

  const fund = await prisma.mutualFund.findFirst({
    where,
    include: {
      amc: true,
    },
    orderBy: { id: 'asc' },
  });
```

#### 3. Verification & Evidence
1. **API Integration Test**:
   - `GET /api/funds/INF879O01068` returned HTTP 200 with `{ id: 629, schemeCode: '143269', isin: 'INF879O01068', schemeName: 'Parag Parikh Liquid Fund' }`.
   - `GET /api/funds/1` returned HTTP 200 (`id: 1` primary key lookup preserved).
   - `GET /api/funds/122639` returned HTTP 200 (`schemeCode: '122639'` AMFI lookup preserved).
2. **Live Browser E2E Retest**:
   - Navigated to `http://127.0.0.1:5173/funds/122639`.
   - Clicked "Underlying Mutual Funds" holding link: `"Parag Parikh Liquid Fund- Direct Plan- Growth"`.
   - Browser seamlessly routed to `http://127.0.0.1:5173/funds/INF879O01068`.
   - Page loaded with HTTP 200; rendered header `"Parag Parikh Liquid Fund"`, AMFI code `"143269"`, ISIN badge `"INF879O01068"`, and 100% verified liquid holdings table.
3. **Evidence Artifact**: [t28a_fof_isin_nav_success.png](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_evidence/t28a_fof_isin_nav_success.png)

---

### Defect 2: Retry Failed Funds Empty JSON Body Handling (`REQ-32`)

#### 1. Problem & Root Cause
On Screen 4 (`/admin/sync-logs`), clicking the **"Retry Failed Funds Now"** button dispatched `POST /api/sync-logs/retry`. 

In `frontend/src/api/client.js`, `fetchJson` set default headers:
```javascript
headers: {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  ...options.headers,
}
```
And `retrySync` was called as `fetchJson('/sync-logs/retry', { method: 'POST' })` with no `body`. When `fetch` sent a request with header `Content-Type: application/json` and an empty payload (`Content-Length: 0`), Fastify 5 strictly rejected it with **HTTP 400 Bad Request**:
```
FST_ERR_CTP_EMPTY_JSON_BODY: Body cannot be empty when content-type is set to 'application/json'
```

#### 2. Implementation
Both client and server sides were made resilient:
1. **Client Header & Body Hygiene** in [frontend/src/api/client.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/api/client.js#L21-L32):
   ```javascript
   const headers = {
     Accept: 'application/json',
     ...(options.body ? { 'Content-Type': 'application/json' } : {}),
     ...options.headers,
   };
   ```
   And explicit empty JSON object payload for the retry action:
   ```javascript
   retrySync: () => fetchJson('/sync-logs/retry', { method: 'POST', body: JSON.stringify({}) }),
   ```
2. **Backend Graceful Parser** in [backend/src/app.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/app.js#L32-L46):
   ```javascript
   // Gracefully parse application/json empty bodies as {} to prevent FST_ERR_CTP_EMPTY_JSON_BODY
   app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, body, done) => {
     if (!body || body.trim() === '') {
       done(null, {});
       return;
     }
     try {
       const json = JSON.parse(body);
       done(null, json);
     } catch (err) {
       err.statusCode = 400;
       done(err, undefined);
     }
   });
   ```

#### 3. Verification & Evidence
1. **API Integration Test**:
   - `POST /api/sync-logs/retry` with `Content-Type: application/json` and `payload: ''` returned **HTTP 200** with evaluation summary (`RETRY_COMPLETED_WITH_EXCLUSIONS`).
   - `POST /api/sync-logs/retry` with `payload: '{}'` returned **HTTP 200**.
   - `POST /api/sync-logs/retry` with no headers and no body returned **HTTP 200**.
2. **Live Browser E2E Retest**:
   - Navigated to `http://127.0.0.1:5173/admin/sync-logs`.
   - Clicked blue `"Retry Failed Funds"` button.
   - Network listener recorded zero 400 errors (`status: 200`).
   - Evaluation modal rendered cleanly in the browser.
3. **Evidence Artifact**: [t28a_retry_failed_funds_success.png](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_evidence/t28a_retry_failed_funds_success.png)

---

### Defect 3: Family AUM Sorting (`REQ-16`)

#### 1. Problem & Root Cause
In Task 28, testing column sorting with `sort_by=family_aum` failed with **HTTP 400 Bad Request** (`Invalid sort_by column 'family_aum'. Allowed: aum, expense_ratio, name, nav, code`).

Furthermore, in Task 23A, 14 companion plans (e.g. Regular Growth, Regular IDCW, Direct IDCW across Baroda BNP Paribas, Groww, Nippon, and SBI) were set to `aum_crores = NULL` to prevent fabricating unverified option-level AUM breakups. 
When sorting by `aumCrores` in standard Prisma (`ORDER BY aum_crores DESC NULLS LAST`), these 14 companion plans were sorted to the very bottom of 14,430 schemes, separated from their primary family plan, despite having a shared scheme-family corpus of up to ₹1,762 Cr!

#### 2. Implementation
1. **API Whitelist & Route Parameter Alignment**:
   In [backend/src/routes/funds.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/funds.js#L6):
   ```javascript
   const ALLOWED_SORT_COLUMNS = ['family_aum', 'aum', 'expense_ratio', 'name', 'nav', 'code'];
   ```
2. **Frontend Sort Alignment & Dropdown Options**:
   In [frontend/src/pages/FundExplorer.jsx](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/pages/FundExplorer.jsx#L53-L60):
   ```javascript
   const SORT_FIELD_OPTIONS = [
     { value: 'family_aum', label: 'AUM (Family Scheme Corpus)' },
     { value: 'aum', label: 'Individual Plan AUM' },
     { value: 'expense_ratio', label: 'Expense Ratio (TER)' },
     { value: 'nav', label: 'Latest NAV' },
     { value: 'name', label: 'Scheme Name' },
   ];
   ```
   Set default sort parameter to `family_aum`:
   ```javascript
   const sortByParam = searchParams.get('sort_by') || 'family_aum';
   ```
3. **True Scheme-Family AUM Sorting Engine** in [backend/src/services/fundService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/fundService.js#L20-L105):
   Implemented a high-performance CTE query `getFamilyAumOrderedIds()` that evaluates the shared scheme-family corpus across all companion plans:
   ```javascript
   const rows = await prisma.$queryRaw`
     WITH fam AS (
       SELECT amc_id, scheme_name, MAX(aum_crores) AS family_aum
       FROM mutual_funds
       WHERE portfolio_status = 'PORTFOLIO_VERIFIED'
       GROUP BY amc_id, scheme_name
     )
     SELECT m.id
     FROM mutual_funds m
     LEFT JOIN amcs a ON a.id = m.amc_id
     LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
     ${whereClause}
     ORDER BY COALESCE(fam.family_aum, m.aum_crores) ${orderClause}, m.scheme_name ASC, m.id ASC
     LIMIT ${limit} OFFSET ${skip};
   `;
   ```

#### 3. Verification & Evidence
1. **API Integration Test**:
   - `GET /api/funds?sort_by=family_aum&sort_order=desc` returned HTTP 200 with #1 `SBI Nifty 50 ETF` (₹2,12,885.76 Cr) >= #2 `Parag Parikh Flexi Cap Fund Direct Growth` (₹1,45,070.50 Cr) >= #3 `Parag Parikh Flexi Cap Fund Direct IDCW` (₹1,45,070.50 Cr).
   - `GET /api/funds?sort_by=family_aum&sort_order=asc` returned HTTP 200 with #1 `Groww Nifty 500 Low Volatility 50 ETF` (₹3.81 Cr) <= #2 `Baroda BNP Paribas Nifty Bank ETF` (₹4.07 Cr) <= #3 `Groww Nifty PSU Bank Index Fund` (₹5.43 Cr).
   - Filter query on `Baroda BNP Paribas Large and Mid Cap fund` verified that **all 4 plans** (`148474` Direct Growth, `148475` Direct IDCW, `148471` Regular Growth, `148472` Regular IDCW) share `familyAumCrores = 1762.3672 Cr` and appear consecutively.
   - Backward compatibility: `sort_by=aum` still accepted and supported.
2. **Live Browser E2E Retest**:
   - Navigated to `http://127.0.0.1:5173/funds?sort_by=family_aum&sort_order=desc`.
   - Verified zero HTTP 400 errors (`descHas400: false`).
   - Verified top 3 visible schemes: SBI Nifty 50 ETF (₹2,12,885.76 Cr), PPFAS Flexi Cap Direct Growth (₹1,45,070.50 Cr), PPFAS Flexi Cap Direct IDCW (₹1,45,070.50 Cr).
   - Navigated to `http://127.0.0.1:5173/funds?sort_by=family_aum&sort_order=asc`.
   - Verified zero HTTP 400 errors (`ascHas400: false`).
   - Verified lowest non-null schemes sorted at top: Groww Low Volatility (₹3.81 Cr), Baroda Nifty Bank (₹4.07 Cr), Groww PSU Bank (₹5.43 Cr).
3. **Evidence Artifacts**:
   - DESC Sort Capture: [t28a_family_aum_sort_desc.png](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_evidence/t28a_family_aum_sort_desc.png)
   - ASC Sort Capture: [t28a_family_aum_sort_asc.png](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28_evidence/t28a_family_aum_sort_asc.png)

---

## 4. Test Suite Execution Logs

### 4.1 Frontend Production Build
```
> mf-tracker-frontend@1.0.0 build
> vite build

vite v6.4.5 building for production...
transforming...
✓ 1593 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   1.18 kB │ gzip:  0.67 kB
dist/assets/index-ebLKTjQ9.css   37.28 kB │ gzip:  6.89 kB
dist/assets/index-Hr5lxYjl.js   306.36 kB │ gzip: 82.39 kB
✓ built in 35.10s
```

### 4.2 Backend API Regression Suite (`test-api.js`)
```
======================================================================
   TASK 2: BACKEND API DEVELOPMENT - VERIFICATION TEST SUITE         
======================================================================
[1/6] Testing GET /api/health...                          ✓ ALL PASS
[2/6] Testing GET /api/funds (Search/Filters/Sort/Page).. ✓ ALL PASS
[3/6] Testing GET /api/funds/:id...                       ✓ ALL PASS
[4/6] Testing GET /api/securities/:isin...                ✓ ALL PASS
[5/6] Testing GET /api/sync-logs...                       ✓ ALL PASS
[6/6] Testing Input Validation & Error Handling...        ✓ ALL PASS
======================================================================
TEST SUMMARY: Total: 95 | Passed: 95 | Failed: 0
>>> ALL TASK 2 API VERIFICATION TESTS PASSED SUCCESSFULLY! <<<
======================================================================
```

### 4.3 Targeted Defect Repair Suite (`test_task28a_defects.cjs`)
```
======================================================================
       TASK 28A: DEFECT REPAIR VERIFICATION TEST SUITE               
======================================================================

[Defect 1] Testing /api/funds lookup by ISIN (INF879O01068)...
  ✓ PASS: GET /api/funds/INF879O01068 resolved to "Parag Parikh Liquid Fund" (AMFI: 143269)
  ✓ PASS: GET /api/funds/1 preserved primary key lookup
  ✓ PASS: GET /api/funds/122639 preserved AMFI schemeCode lookup

[Defect 2] Testing POST /api/sync-logs/retry empty body handling...
  ✓ PASS: Empty body with Content-Type: application/json returned 200 (RETRY_COMPLETED_WITH_EXCLUSIONS)
  ✓ PASS: Payload "{}" with Content-Type: application/json returned 200
  ✓ PASS: POST without headers or body returned 200

[Defect 3] Testing /api/funds sorting by family_aum...
  ✓ PASS: sort_by=family_aum&sort_order=desc verified (#1 SBI Nifty 50 ETF: ₹212885.7573 Cr >= #2 Parag Parikh Flexi Cap Fund: ₹145070.4975 Cr)
  ✓ PASS: sort_by=family_aum&sort_order=asc verified (#1 Groww Nifty 500 Low Volatility 50 ETF: ₹3.8138 Cr <= #2 Baroda BNP Paribas Nifty Bank ETF: ₹4.0658 Cr)
  ✓ PASS: All 4 Baroda companion plans share familyAumCrores = ₹1,762.3672 Cr and are grouped together
  ✓ PASS: Backward compatibility sort_by=aum accepted by whitelist

======================================================================
>>> ALL TASK 28A DEFECT REPAIR CHECKS PASSED SUCCESSFULLY! <<<
======================================================================
```

### 4.4 Live Browser Retest Summary (`task28a_retest_results.json`)
```json
{
  "defect1_fof_isin": {
    "status": "PASS",
    "currentUrl": "http://127.0.0.1:5173/funds/INF879O01068",
    "newTitle": "Parag Parikh Liquid Fund",
    "has404": false,
    "schemeDetails": {
      "hasLiquid": true,
      "hasSchemeCode": true,
      "hasIsin": true,
      "hasHoldings": true
    },
    "evidence": "t28a_fof_isin_nav_success.png"
  },
  "defect2_retry": {
    "status": "PASS",
    "clickResult": {
      "clicked": true,
      "text": "Retry Failed Funds"
    },
    "hasRetry400": false,
    "evidence": "t28a_retry_failed_funds_success.png"
  },
  "defect3_family_aum_sort": {
    "status": "PASS",
    "descHas400": false,
    "ascHas400": false,
    "evidence": {
      "desc": "t28a_family_aum_sort_desc.png",
      "asc": "t28a_family_aum_sort_asc.png"
    }
  },
  "networkFailures": [],
  "consoleErrors": []
}
```

---

## 5. Final Acceptance Safety & Status

### Remaining Defects: **0 (None)**
All 3 application defects identified in Task 28 have been completely resolved, rigorously tested across unit, API, and live browser layers, and validated with zero remaining errors.

### REQ-47 Specification Verdict: **PASS**
With the restoration of unbroken FoF navigation on Screen 2, resilient empty body handling on Screen 4, and authentic scheme-family AUM sorting on Screen 1, all user interactions across all 4 screens function strictly in compliance with the 9-Page Developer Specification Blueprint.

### Final Production Acceptance: **SAFE FOR FINAL ACCEPTANCE**

---
*End of Task 28A Defect Repair & Verification Report — India-Mutual-Fund-Tracker-V2*
