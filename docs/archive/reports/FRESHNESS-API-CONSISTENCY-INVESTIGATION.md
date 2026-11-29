# FRESHNESS API DATE & STATUS CONSISTENCY INVESTIGATION

**Project:** India Mutual Fund Portfolio & Holdings Tracker V2  
**Investigation Target:** Fastify Route `GET /api/freshness` and Associated Frontend Consumers  
**Execution Timestamp:** 2026-11-19T21:45:00+05:30  
**Database Target:** `mf_tracker_task4_isolated` (Read-Only Forensic Probe)  
**Production Status:** `mf_tracker` Strictly READ-ONLY (Untouched)  
**Overall API Consistency Verdict:** **FAIL — CONFIRMED IMPLEMENTATION DEFECT & INTERNAL DATA CONTRADICTION**  

---

## 1. Executive Summary & Forensic Findings

A forensic code and runtime investigation of the `/api/freshness` endpoint (`backend/src/routes/health.js`) was conducted following anomalies noted during the live backend verification. 

The investigation confirms that **the `/api/freshness` endpoint is INCORRECT and INTERNALLY INCONSISTENT**. The endpoint mixes dynamic database aggregations with uncoordinated hardcoded string literals and static flags, producing self-contradictory JSON payloads where:
1. `currentDate` is frozen at **7 November 2026** while the server runtime timestamp is **19 November 2026**.
2. `latestPortfolioMonth` dynamically reports **31 October 2026** (derived from a global `MAX(portfolio_month)` representing only 266 out of 1,809 verified schemes), while the exact same response object hardcodes `portfolioVerificationNotice: "Latest verified portfolio disclosure: 30 September 2026"`.
3. The response asserts that October 2026 statutory portfolio disclosures are **pending AMC publication** under SEBI regulations (with a deadline of 10 Nov 2026), directly contradicting its own `latestPortfolioMonth` field which claims October 2026 is already active and verified.
4. `isCurrentPortfolioVerified` is hardcoded as literal `true` without any calculation or conditional validation.
5. In `backend/src/utils/formatters.js`, `formatFund()` hardcodes `portfolioDate: "2026-09-30"` for every verified fund, causing schemes with authentic October 2026 holdings (such as DSP, Samco, Quantum, Helios, Zerodha, and Tata) to report September 2026 at the scheme level while the global freshness header reports October 2026.

---

## 2. Forensic Breakdown of Reported Inconsistencies

### 2.1 Anomaly Matrix

| Response Field | API Value (from CHK-07G) | Origin / Calculation Method | Forensic Assessment |
| :--- | :--- | :--- | :--- |
| `applicationTimestamp` | `2026-11-19T15:58:44.459Z` | Dynamic: `new Date().toISOString()` | **Accurate** (Reflects actual execution time) |
| `currentDate` | `'2026-11-07'` | **Hardcoded string literal** (`health.js:19`) | **DEFECTIVE** (Static snapshot frozen 12 days behind) |
| `currentDateFormatted`| `'07 Nov 2026'` | **Hardcoded string literal** (`health.js:20`) | **DEFECTIVE** (Static snapshot frozen 12 days behind) |
| `latestNavDate` | `'2026-11-05'` | Dynamic: `MAX(mutual_funds.nav_date)` | **Accurate** (Latest AMFI NAV feed valuation date) |
| `latestPortfolioMonth`| `'2026-10-31'` | Dynamic: `MAX(fund_holdings.portfolio_month)` | **MISLEADING** (Represents only 14.7% of verified funds) |
| `latestPortfolioMonthFormatted` | `'31 Oct 2026'` | Dynamic: formatted from `latestPortfolioMonth` | **MISLEADING** (Represents only 14.7% of verified funds) |
| `portfolioVerificationNotice` | `'Latest verified portfolio disclosure: 30 September 2026'` | **Hardcoded string literal** (`health.js:28`) | **CONTRADICTORY** (Directly contradicts line above) |
| `subsequentDisclosureStatus` | `'October 2026 statutory portfolio disclosures pending AMC publication...'` | **Hardcoded string literal** (`health.js:29`) | **CONTRADICTORY** (Claims Oct 2026 is pending while claiming Oct 2026 is latest) |
| `isCurrentPortfolioVerified` | `true` | **Hardcoded boolean literal** (`health.js:33`) | **UNSUPPORTED** (Zero calculation or logic) |
| `verifiedSchemesCount` | `1809` | Dynamic: `COUNT(PORTFOLIO_VERIFIED)` | **Accurate** (Reflects test database count) |
| `totalSchemesCount` | `14430` | Dynamic: `COUNT(mutual_funds)` | **Accurate** (Reflects total AMFI universe) |

---

## 3. Detailed Investigation by Task

### Task 1: Existing Freshness Endpoint Implementation Inspection

In `backend/src/routes/health.js`, lines 5–35:

```javascript
export async function getFreshnessMetadata() {
  const [maxNav, maxPortfolio, latestSync, verifiedCount, totalCount] = await Promise.all([
    prisma.mutualFund.aggregate({ _max: { navDate: true } }),
    prisma.fundHolding.aggregate({ _max: { portfolioMonth: true } }),
    prisma.batchSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
    prisma.mutualFund.count({ where: { portfolioStatus: 'PORTFOLIO_VERIFIED' } }),
    prisma.mutualFund.count(),
  ]);

  const navDateRaw = maxNav._max.navDate;
  const portfolioMonthRaw = maxPortfolio._max.portfolioMonth;
  const syncDateRaw = latestSync?.startedAt;

  return {
    currentDate: '2026-11-07',                                                  // HARDCODED
    currentDateFormatted: '07 Nov 2026',                                        // HARDCODED
    applicationTimestamp: new Date().toISOString(),                            // DYNAMIC
    latestNavDate: formatDate(navDateRaw),                                      // DYNAMIC
    latestNavDateFormatted: formatDisplayDate(navDateRaw),                      // DYNAMIC
    latestPortfolioMonth: formatDate(portfolioMonthRaw),                        // DYNAMIC (Naive MAX)
    latestPortfolioMonthFormatted: formatDisplayDate(portfolioMonthRaw),        // DYNAMIC
    lastSyncTimestamp: syncDateRaw ? syncDateRaw.toISOString() : null,          // DYNAMIC
    lastSyncTimestampFormatted: formatIstTimestamp(syncDateRaw),                // DYNAMIC
    portfolioVerificationNotice: 'Latest verified portfolio disclosure: 30 September 2026', // HARDCODED
    subsequentDisclosureStatus:
      'October 2026 statutory portfolio disclosures pending AMC publication under SEBI (Mutual Funds) Regulations, 2026 & Master Circular dated March 20, 2026 (Para 6.1.1: 10 calendar days deadline: 10 Nov 2026)', // HARDCODED
    verifiedSchemesCount: verifiedCount,                                        // DYNAMIC
    totalSchemesCount: totalCount,                                              // DYNAMIC
    isCurrentPortfolioVerified: true,                                           // HARDCODED
  };
}
```

**Observation:**
The routine runs five queries against the database, but then interweaves dynamic database values (`maxPortfolio`, `maxNav`, `verifiedCount`) with static string constants drafted when the project was first initiated on 7 November 2026.

---

### Task 2: Root Cause of `currentDate` (7 Nov) vs `applicationTimestamp` (19 Nov)

1. **Direct Cause:** `currentDate` is a hardcoded string literal (`'2026-11-07'`). It is never derived from `new Date()` or database parameters.
2. **Context & Origin:**
   - The application was developed around a baseline date of **07 Nov 2026**. Under SEBI Master Circular Para 6.1.1, AMC monthly portfolio disclosures must be published within 10 calendar days of month-end.
   - On 7 November 2026, the statutory filing deadline for October 2026 was in the future (10 November 2026).
   - This baseline was codified into the initial code commit `4729bc8d2b5044321c3c76b2fe550111655a97c8` (18 Nov 2026) and in `frontend/src/context/FreshnessContext.jsx` line 5 (`DEFAULT_FRESHNESS.currentDate = '2026-11-07'`).
   - When the server runs in live execution on **19 November 2026**, `new Date().toISOString()` returns the real host clock (`2026-11-19T15:58:44.459Z`), while `currentDate` remains frozen at `2026-11-07`.
3. **Verdict:** Confirmed defect. Static dates were embedded into an API intended to express runtime system freshness.

---

### Task 3: Meaning and Calculation of `isCurrentPortfolioVerified`

1. **Calculation:**
   - **There is NO calculation.** The field is hardcoded to literal boolean `true` on line 33 of `backend/src/routes/health.js`.
   - It performs zero checks against scheme verification ratios, disclosure cutoff dates, or data integrity invariants.
2. **Semantic Meaning:**
   - The original intent was to indicate whether the portfolios currently presented by the application represent authentic verified statutory disclosures rather than synthetic or demo data.
   - However, because it is unconditionally hardcoded to `true`, it is completely uninformative: it would return `true` even if 0% of funds had verified disclosures for the current month.
3. **Frontend Impact:**
   - The field is included in `FreshnessContext.jsx` line 18, but a complete search of `frontend/src` confirms that **no UI component, condition, badge, or route consumes `isCurrentPortfolioVerified`**.

---

### Task 4: October 2026 — Latest Database Month vs Official Disclosure Verification

A read-only forensic probe was executed against `mf_tracker_task4_isolated` to determine whether October 2026 holdings are authentic disclosures or mere database placeholders:

#### Database Holdings Distribution by `portfolio_month`:
```sql
SELECT portfolio_month, COUNT(*) as holdings, COUNT(DISTINCT mutual_fund_id) as funds
FROM fund_holdings 
GROUP BY portfolio_month 
ORDER BY portfolio_month DESC;
```
- **`2026-10-31`:** **11,930 holdings across 266 distinct schemes**
- **`2026-09-30`:** **94,530 holdings across 1,543 distinct schemes**
- **`2024-09-30`:** **88 holdings across 1 distinct scheme**

#### AMC Breakdown of October 2026 Disclosures:
```
┌────────────────────────────┬──────────────────┬─────────────────┬──────────────────┐
│ AMC Legal Name             │ AMC Slug         │ Verified Schemes│ Holdings Count   │
├────────────────────────────┼──────────────────┼─────────────────┼──────────────────┤
│ DSP Mutual Fund            │ dsp-mf           │ 161             │ 6,937            │
│ Samco Mutual Fund          │ samco-mf         │ 29              │ 1,578            │
│ Quantum Mutual Fund        │ quantum-mf       │ 44              │ 1,202            │
│ Helios Mutual Fund         │ helios-mf        │ 18              │ 1,094            │
│ Zerodha CASE Mutual Fund   │ zerodha-case-mf  │ 12              │ 1,007            │
│ Tata Mutual Fund           │ tata-mf          │ 2               │ 112              │
├────────────────────────────┼──────────────────┼─────────────────┼──────────────────┤
│ TOTAL OCTOBER 2026         │ 6 Active AMCs    │ 266 Schemes     │ 11,930 Holdings  │
└────────────────────────────┴──────────────────┴─────────────────┴──────────────────┘
```

#### Physical Source File Verification:
All 11,930 holdings were traced to authentic, physical statutory Excel disclosure files present on disk:
- `backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx` (444 KB)
- `backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx` (934 KB)
- `backend/data/verified-disclosures/44_samco_..._2026_10.xlsx` (13 scheme workbooks)
- `backend/data/verified-disclosures/47_helios_..._2026_10.xlsx` (4 scheme workbooks)
- `backend/data/verified-disclosures/49_zerodha_..._2026_10.xlsx` (11 scheme workbooks)
- `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx` (2 schemes)

#### Holding Weight Reconciliation:
- Every one of the 266 schemes has constituent holding weights summing to 100.00% (or within the statutory 95.0%–105.0% tolerance).
- **Outliers outside [95.0%, 105.0%]: ZERO (0).**

#### Conclusion on Task 4:
October 2026 is **NOT a placeholder**; it is **genuinely verified through official statutory disclosures for 266 schemes**. However, it applies to only **14.70%** of the 1,809 verified schemes. The remaining **85.30% (1,543 schemes)** have their latest verified disclosures as of **30 September 2026**.

---

### Task 5: Distinction Between Latest Available and Latest Verified Month

The API **FAILS** to properly distinguish between the latest available portfolio month and the latest verified portfolio month.

1. **Global Maximum Flaw:**
   `prisma.fundHolding.aggregate({ _max: { portfolioMonth: true } })` returns the single maximum date found in the entire table (`2026-10-31`). It assigns this as `latestPortfolioMonth` for the whole application, implying that October 2026 is the current portfolio month for all 14,430 funds.
2. **Internal Semantic Collision:**
   In the same JSON payload:
   - `latestPortfolioMonthFormatted` = `"31 Oct 2026"`
   - `portfolioVerificationNotice` = `"Latest verified portfolio disclosure: 30 September 2026"`
   - `subsequentDisclosureStatus` = `"October 2026 statutory portfolio disclosures pending AMC publication..."`
   This is directly self-contradictory: the API asserts that October 2026 is the latest disclosure, but simultaneously asserts that October 2026 is pending publication, and that September 2026 is the latest verified disclosure.
3. **Frontend UI Contradiction:**
   In `frontend/src/components/DemoBanner.jsx` and `FundExplorer.jsx`:
   ```jsx
   Latest verified portfolio disclosure: 31 Oct 2026 (1809 verified schemes • newer October 2026 disclosures pending AMC release under SEBI Regulations 2026...)
   ```
   The UI tells the user that 31 Oct 2026 is verified, but in the same sentence tells them October 2026 disclosures are pending release.
4. **Fund-Level Serialization Masking:**
   In `backend/src/utils/formatters.js`, line 114:
   ```javascript
   portfolioDate: isVerified ? '2026-09-30' : null,
   ```
   Even though DSP Fund 53 has verified holdings for `2026-10-31` in the database, `formatFund()` forcibly overwrites `portfolioDate` with `'2026-09-30'`.
   - Probed live output for DSP Fund 53:
     ```json
     {
       "id": 53,
       "schemeName": "DSP Corporate Bond Fund",
       "portfolioStatus": "PORTFOLIO_VERIFIED",
       "portfolioDate": "2026-09-30",
       "portfolioMonth": "2026-10-31"
     }
     ```
   The fund object contains two conflicting date fields for the exact same scheme.

---

## 4. Defect Catalog

| Defect ID | Severity | File / Component | Defect Description |
| :--- | :--- | :--- | :--- |
| **DEF-FRESH-01** | High | `backend/src/routes/health.js:19-20` | Hardcoded `currentDate: '2026-11-07'` diverges from live server clock (`2026-11-19`). |
| **DEF-FRESH-02** | Medium | `backend/src/routes/health.js:33` | Hardcoded `isCurrentPortfolioVerified: true` with zero underlying verification logic. |
| **DEF-FRESH-03** | Critical | `backend/src/routes/health.js:8, 24, 28-30` | Naive `MAX(portfolio_month)` conflates partial AMC filings (266 funds) with universal baseline (1,543 funds), directly conflicting with hardcoded notice strings in the same response. |
| **DEF-FRESH-04** | High | `backend/src/utils/formatters.js:114` | Hardcoded `portfolioDate: '2026-09-30'` masks authentic October 2026 holdings on 266 schemes. |

---

## 5. Verification Verdict

| Audit Dimension | Standard / Specification | Observed Outcome | Evaluation Verdict |
| :--- | :--- | :--- | :--- |
| **Clock Synchronization** | Runtime clock vs API date | 12-day static lag (7 Nov vs 19 Nov) | **FAIL** |
| **Data Authenticity** | Real vs Synthetic holdings | 100% authentic AMC filings; 0 demo data | **PASS** |
| **Payload Coherence** | Internal consistency of fields | October reported as latest AND pending | **FAIL** |
| **Portfolio Date Routing** | Per-scheme vs Global vintage | Conflated global max; hardcoded scheme date | **FAIL** |

**FORMAL INVESTIGATION VERDICT:** **FAIL (ON API CONSISTENCY & DATE DERIVATION)**

---

## 6. Strict Boundary Compliance

- **No Application Code Was Modified:** `backend/src/routes/health.js`, `formatters.js`, and all frontend files remain byte-for-byte identical to pre-investigation state.
- **No Configuration Was Modified:** `backend/.env` remains untouched.
- **No Database Was Modified:** Both `mf_tracker` and `mf_tracker_task4_isolated` were accessed strictly in read-only mode.
- **No Migrations, Imports, Seeds, or Fixes Were Applied:** In accordance with the prompt directive, execution has stopped immediately upon completing this forensic report.

---
*Report certified by Forensic Systems Inspector on 2026-11-19T21:45:00+05:30.*
