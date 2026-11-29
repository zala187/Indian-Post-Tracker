# TASK 28A — FINAL CODE SAFETY REVIEW

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Database**: `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Review Type**: STRICT READ-ONLY CODE SAFETY & ARCHITECTURAL REVIEW  
**Constraint**: Zero File Modifications, Zero Database Writes, Zero Mock Data, No Sync Retries Triggered  
**Review Execution Date**: November 16, 2026  
**Deliverable File**: [task28a_final_safety_review.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task28a_final_safety_review.md)  

---

## 1. Executive Summary & Review Verdict

A strict, read-only forensic code safety review was performed on the Task 28A implementation across all 5 modified files:
1. `backend/src/app.js`
2. `frontend/src/api/client.js`
3. `backend/src/services/fundService.js`
4. `backend/src/routes/funds.js`
5. `frontend/src/pages/FundExplorer.jsx`

The review evaluated:
- Custom JSON content-type parsing behavior on valid JSON, empty body, and malformed payloads.
- Client-side retry headers and request body construction.
- Scheme-family AUM sorting, pagination, multi-filter integration, ASC/DESC monotonicity, NULL handling, and duplicate prevention.
- Route-level parameter whitelist and query integration.

```
====================================================================================================
                        TASK 28A FINAL CODE SAFETY REVIEW SCORECARD
====================================================================================================
  1. BACKEND APP (app.js JSON Content-Type Parser):               PASS
  2. FRONTEND CLIENT (client.js Retry Request & Headers):          PASS
  3. BACKEND ROUTE (funds.js Whitelist & Parameter Validation):   PASS
  4. BACKEND SERVICE (fundService.js getFamilyAumOrderedIds()):   FAIL (Edge-Case Defect Identified)
----------------------------------------------------------------------------------------------------
  OVERALL SAFETY REVIEW VERDICT:                                  FAIL
  SUMMARY: 3 of 4 inspection areas PASS completely. However, an edge case in getFamilyAumOrderedIds() 
  causes 19 unverified schemes to inherit verified family AUM in SQL while outputting NULL in JSON.
====================================================================================================
```

---

## 2. Area 1: `backend/src/app.js` — Custom JSON Content-Type Parser

### 1. Code Excerpt
From [backend/src/app.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/app.js#L32-L46):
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

  // Register API Routes under the /api prefix
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(fundsRoutes, { prefix: '/api' });
  await app.register(securitiesRoutes, { prefix: '/api' });
  await app.register(syncLogsRoutes, { prefix: '/api' });
```

### 2. Behavioral Verification & Test Output
A standalone test suite (`scratch/test_task28a_safety_review.cjs`) tested all three payload scenarios against Fastify 5 injection:

| Scenario | Injected Request | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| **Valid JSON** | `POST /api/sync-logs/retry`<br>`headers: {'content-type': 'application/json'}`<br>`payload: '{"mode":"dry_run"}'` | HTTP 200, parsed object in `req.body` | HTTP 200, parsed correctly (`success: true`) | **PASS** |
| **Empty JSON Body** | `POST /api/sync-logs/retry`<br>`headers: {'content-type': 'application/json'}`<br>`payload: ''` | HTTP 200, parsed as `{}` without throwing `FST_ERR_CTP_EMPTY_JSON_BODY` | HTTP 200, parsed safely as `{}` | **PASS** |
| **Malformed JSON** | `POST /api/sync-logs/retry`<br>`headers: {'content-type': 'application/json'}`<br>`payload: '{ malformed: json }'` | HTTP 400 Bad Request | HTTP 400 Bad Request (`statusCode: 400`) | **PASS** |

### 3. Impact on Existing Routes
- `GET /api/health` returned HTTP 200 (`status: 'healthy'`, `database: 'connected'`).
- `GET /api/securities/INE040A01034` returned HTTP 200 with 559 cross-holding funds.
- `GET /api/sync-logs/summary` returned HTTP 200.
- Standard Fastify routing, route registration, 404 handler, and CORS middleware remain 100% operational.

**Area 1 Verdict**: **PASS**

---

## 3. Area 2: `frontend/src/api/client.js` — Retry Request Headers & Body

### 1. Code Excerpt
From [frontend/src/api/client.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/api/client.js#L21-L32) and [frontend/src/api/client.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/frontend/src/api/client.js#L88-L90):
```javascript
async function fetchJson(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const headers = {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    };
    const res = await fetch(url, {
      ...options,
      headers,
    });
...
  // POST /api/sync-logs/retry
  retrySync: () => fetchJson('/sync-logs/retry', { method: 'POST', body: JSON.stringify({}) }),
```

### 2. Behavioral Verification
1. **Header Hygiene**:
   - For `GET` or bodyless requests, `options.body` is `undefined`, so `'Content-Type': 'application/json'` is omitted.
   - For `POST /api/sync-logs/retry`, `options.body` is explicitly provided as `"{}"`, so `'Content-Type': 'application/json'` is set correctly.
2. **Safety Against Unintended Execution**:
   - `retrySync()` sends `{}`. 
   - Backend `syncLogsRoutes` maps this to `retryFailedSync()`, which performs an assessment without modifying database records or executing automated mass retries without eligible unblocked candidates.
   - Frontend build compiles cleanly (`dist/assets/index-*.js`).

**Area 2 Verdict**: **PASS**

---

## 4. Area 3: `backend/src/services/fundService.js` — `getFamilyAumOrderedIds()`

### 1. Code Excerpt
From [backend/src/services/fundService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/fundService.js#L28-L93):
```javascript
async function getFamilyAumOrderedIds(query, sortOrder, skip, limit) {
  const conditions = [];

  if (query.search && query.search.trim()) {
    const s = `%${query.search.trim()}%`;
    conditions.push(Prisma.sql`(m.scheme_name ILIKE ${s} OR m.scheme_code ILIKE ${s} OR m.isin ILIKE ${s} OR a.name ILIKE ${s} OR a.code ILIKE ${s})`);
  }

  if (query.amc && query.amc.trim()) {
    const amc = query.amc.trim();
    conditions.push(Prisma.sql`(a.code ILIKE ${amc} OR a.name ILIKE ${'%' + amc + '%'})`);
  }

  if (query.category && query.category.trim()) {
    const cat = query.category.trim();
    if (cat.toLowerCase() === 'fof') {
      conditions.push(Prisma.sql`(m.category ILIKE '%Fund of Funds%' OR m.category ILIKE '%FoF%' OR m.is_fof = true)`);
    } else {
      conditions.push(Prisma.sql`m.category ILIKE ${'%' + cat + '%'}`);
    }
  }

  if (query.portfolio_status && query.portfolio_status.trim()) {
    conditions.push(Prisma.sql`m.portfolio_status = ${query.portfolio_status.trim().toUpperCase()}`);
  }

  if (query.min_aum !== undefined) {
    conditions.push(Prisma.sql`COALESCE(fam.family_aum, m.aum_crores) >= ${Number(query.min_aum)}`);
  }

  if (query.max_aum !== undefined) {
    conditions.push(Prisma.sql`COALESCE(fam.family_aum, m.aum_crores) <= ${Number(query.max_aum)}`);
  }

  if (query.min_expense_ratio !== undefined) {
    conditions.push(Prisma.sql`m.expense_ratio >= ${Number(query.min_expense_ratio)}`);
  }

  if (query.max_expense_ratio !== undefined) {
    conditions.push(Prisma.sql`m.expense_ratio <= ${Number(query.max_expense_ratio)}`);
  }

  const whereClause = conditions.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
    : Prisma.empty;

  const orderClause = sortOrder === 'asc' ? Prisma.sql`ASC NULLS LAST` : Prisma.sql`DESC NULLS LAST`;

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

  return rows.map((r) => r.id);
}
```

### 2. Verified Capabilities
1. **Filtering**: Multi-filter combinations (`category`, `min_aum`, `max_aum`, `min_expense_ratio`, `max_expense_ratio`, `search`, `amc`) correctly translate to parameterized SQL conditions.
2. **Pagination**:
   - `GET /api/funds?sort_by=family_aum&page=1&limit=20` and `page=2&limit=20` produce completely disjoint ID sets (`overlap: 0`).
   - Page 1 contains 20 schemes; Page 2 contains the next 20 schemes.
3. **Duplicate Prevention**:
   - Scheme IDs within every page are 100% unique (`new Set(pageIds).size === pageIds.length`).
4. **Companion Scheme Grouping**:
   - Baroda BNP Paribas companion schemes (Direct Growth, Direct IDCW, Regular Growth, Regular IDCW) share `familyAumCrores = 1762.3672 Cr` and appear consecutively.
5. **Verified-Only Ordering**:
   - When filtering by `portfolio_status=PORTFOLIO_VERIFIED`, ASC and DESC sorting are **100% strictly monotonic**.

### 3. Forensic Defect Discovery: Unverified Companion Status Join Mismatch
During testing of `sort_by=family_aum&sort_order=asc` across all 14,430 funds (without filtering `portfolio_status`), a monotonicity failure was detected at index 14:
```
AssertionError: ASC order violated at index 13: 7.0661 > null
```

#### Forensic Analysis:
In `getFamilyAumOrderedIds()`, the CTE join is:
```sql
LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
```
Because the join does not require `AND m.portfolio_status = 'PORTFOLIO_VERIFIED'`, any unverified fund (`PORTFOLIO_UNAVAILABLE`) that shares an exact `(amc_id, scheme_name)` with a verified fund joins onto `fam` and receives `fam.family_aum` in SQL!

Database investigation revealed exactly **19 unverified schemes** sharing scheme names with verified schemes (e.g. `105691 - Nippon India Interval Fund-Quarterly Interval Fund Serie-II`, `103616 - SBI Large Cap Fund`, etc.).

In SQL:
`COALESCE(fam.family_aum, m.aum_crores)` evaluates to `7.2196` for all 5 Nippon Interval Fund schemes (both the 1 verified scheme and the 4 unverified schemes).
However, in JavaScript (`fundService.js` lines 260-275):
```javascript
let familyAum = null;
if (fund.portfolioStatus === 'PORTFOLIO_VERIFIED') {
  const famAum = familyAumMap.get(familyKey(fund.amcId, fund.schemeName));
  ...
}
```
Because the 4 companion schemes have `portfolioStatus: 'PORTFOLIO_UNAVAILABLE'`, JavaScript correctly sets `familyAumCrores = null`.
Consequently, the API returns:
- `[13] Nippon India BSE Sensex Next 30 ETF: familyAum: 7.0661`
- `[14] Nippon India Interval Fund Serie-II: familyAum: null`
- `[15] Nippon India Interval Fund Serie-II: familyAum: null`
- `[16] Nippon India Interval Fund Serie-II: familyAum: null`
- `[17] Nippon India Interval Fund Serie-II: familyAum: 7.2196 (Verified)`

The unverified records with `familyAum: null` are sorted at position 7.2196 in the middle of Page 1 rather than being placed at the end of the table (`NULLS LAST`).

#### Exact Remediation Required (1 Line):
In `backend/src/services/fundService.js` line 86, add `AND m.portfolio_status = 'PORTFOLIO_VERIFIED'`:
```sql
-- Current:
LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name

-- Correct:
LEFT JOIN fam ON fam.amc_id = m.amc_id AND fam.scheme_name = m.scheme_name
  AND m.portfolio_status = 'PORTFOLIO_VERIFIED'
```
Verification in `scratch/verify_proposed_fix.cjs` confirmed that with this addition, all 19 unverified schemes are cleanly placed with `NULLS LAST` on page 500+, and Page 1 ASC is 100% strictly monotonic with 0 nulls.

Because this audit is strictly **READ-ONLY**, this defect is documented here for subsequent repair.

**Area 3 Verdict**: **FAIL**

---

## 5. Area 4: `backend/src/routes/funds.js` — Whitelist & Query Integration

### 1. Code Excerpt
From [backend/src/routes/funds.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/funds.js#L6-L8) and [backend/src/routes/funds.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/funds.js#L145-L158):
```javascript
const ALLOWED_SORT_COLUMNS = ['family_aum', 'aum', 'expense_ratio', 'name', 'nav', 'code'];
const ALLOWED_SORT_ORDERS = ['asc', 'desc'];
...
    // Validate sort parameters
    if (sort_by !== undefined && !ALLOWED_SORT_COLUMNS.includes(sort_by.toLowerCase())) {
      return sendBadRequest(
        reply,
        `Invalid 'sort_by' parameter. Allowed values: ${ALLOWED_SORT_COLUMNS.join(', ')}`
      );
    }

    if (sort_order !== undefined && !ALLOWED_SORT_ORDERS.includes(sort_order.toLowerCase())) {
      return sendBadRequest(
        reply,
        `Invalid 'sort_order' parameter. Allowed values: ${ALLOWED_SORT_ORDERS.join(', ')}`
      );
    }
```

### 2. Behavioral Verification & Test Output
1. **Whitelist Coverage**:
   - `GET /api/funds?sort_by=family_aum&limit=1` -> HTTP 200
   - `GET /api/funds?sort_by=aum&limit=1` -> HTTP 200
   - `GET /api/funds?sort_by=expense_ratio&limit=1` -> HTTP 200
   - `GET /api/funds?sort_by=name&limit=1` -> HTTP 200
   - `GET /api/funds?sort_by=nav&limit=1` -> HTTP 200
   - `GET /api/funds?sort_by=code&limit=1` -> HTTP 200
2. **Invalid Parameter Rejection**:
   - `GET /api/funds?sort_by=invalid_column` -> **HTTP 400 Bad Request** (`Invalid 'sort_by' parameter. Allowed values: family_aum, aum, expense_ratio, name, nav, code`).
   - `GET /api/funds?sort_order=diagonal` -> **HTTP 400 Bad Request**.
3. **Route Integration**:
   - `sort_by` and `sort_order` are passed cleanly to `listFunds()`.
   - `GET /api/funds/:id` supports ISIN strings (e.g. `INF879O01068`), AMFI codes (`143269`), and numeric IDs (`1`).

**Area 4 Verdict**: **PASS**

---

## 6. Comprehensive Review Summary & Final Verdict

| Inspection Target | Requirement | Evaluated Properties | Status |
|---|---|---|---|
| **backend/src/app.js** | REQ-32 | JSON parser on valid, empty, and malformed payloads; existing route safety | **PASS** |
| **frontend/src/api/client.js** | REQ-32 | Content-Type header hygiene; empty body payload for retry action | **PASS** |
| **backend/src/services/fundService.js** | REQ-16 / REQ-25 | ISIN lookup in `getFundById()`; pagination; duplicate prevention; filtering; ASC/DESC sorting | **FAIL** (Unverified scheme join condition defect) |
| **backend/src/routes/funds.js** | REQ-16 | Whitelist inclusion; input validation; error messages; routing | **PASS** |

### Final Safety Review Verdict: **FAIL**

**Root Cause**:  
While FoF ISIN navigation (`REQ-25`) and retry empty-body handling (`REQ-32`) are completely safe and verified, `getFamilyAumOrderedIds()` in `backend/src/services/fundService.js` contains a join condition defect that allows 19 unverified schemes to inherit verified scheme family AUM in SQL sorting while displaying `NULL` in the API output.

**Recommended Action**:  
Update line 86 of `backend/src/services/fundService.js` to add `AND m.portfolio_status = 'PORTFOLIO_VERIFIED'`.

---
*End of Task 28A Final Code Safety Review — India-Mutual-Fund-Tracker-V2*
