# BATCH 2D — SBI LARGE CAP METADATA CORRECTION READINESS
**Mutual Fund Tracker — Forensic Source Audit & Correction Readiness**  
**Audit Date:** November 20, 2026  
**Target Environment:** `mf_tracker_task4_isolated` (PostgreSQL 18 on `localhost:5432`)  
**Production Status:** STRICT READ-ONLY — `mf_tracker` untouched  
**Audit Mode:** Forensic Read-Only Trace & Correction Specification  

---

## 1. Executive Summary

This report establishes the **correction readiness** for the SBI Large Cap Fund metadata discrepancy identified in Batch 2B and investigated in Batch 2C.

All four (4) relevant scheme codes under the umbrella of **SBI Large Cap Fund** (formerly **SBI Bluechip Fund**) were audited:
- Primary Anchor: **`119598`** (Direct Plan - Growth) — `PORTFOLIO_VERIFIED`
- Companion 1: **`119585`** (Direct Plan - IDCW) — `PORTFOLIO_UNAVAILABLE`
- Companion 2: **`103504`** (Regular Plan - Growth) — `PORTFOLIO_UNAVAILABLE`
- Companion 3: **`103616`** (Regular Plan - IDCW) — `PORTFOLIO_UNAVAILABLE`

### Core Investigation Findings:
1. **Fund Manager:** The current database value across all 4 schemes is **`Dinesh Balachandran`**. Official SBI Mutual Fund factsheets and regulatory disclosures prove that **Mr. Saurabh Pant** is the authentic Fund Manager of SBI Large Cap Fund (managing since **April 1, 2024**; previously managed by Ms. Sohini Andani from September 2010 to March 2024). Dinesh Balachandran is the Head of Investments (Equity) at SBI MF and manages other funds (SBI Contra, SBI Flexi Cap, SBI Balanced Advantage), but never managed the Large Cap scheme.
2. **Exit Load:** The current database value (`0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days`) is **100% accurate and verified** against current official SBI Mutual Fund disclosures on `sbimf.com`. No exit load modification is needed.
3. **Blast Radius:** Database-wide inspection confirmed that **no other schemes** in `mf_tracker_task4_isolated` have received the incorrect manager value `Dinesh Balachandran`. The scope is strictly contained to these 4 schemes.
4. **Readiness Verdict:** **`READY FOR EXPLICIT CORRECTION APPROVAL`**.

---

## 2. Verification of All Four Database Records

Direct read-only inspection of `mf_tracker_task4_isolated` yielded the following baseline records:

| Record Attribute | Primary Anchor (`119598`) | Companion 1 (`119585`) | Companion 2 (`103504`) | Companion 3 (`103616`) |
| :--- | :--- | :--- | :--- | :--- |
| **Database ID** | `7` | `1855` | `1857` | `1856` |
| **AMFI Scheme Code**| `119598` | `119585` | `103504` | `103616` |
| **Growth ISIN** | `INF200K01QX4` | `INF200K01QV8` | `INF200K01180` | `INF200K01164` |
| **Exact Scheme Name**| `SBI Large Cap Fund` | `SBI Large Cap Fund` | `SBI Large Cap Fund` | `SBI Large Cap Fund` |
| **Category** | Equity Scheme - Large Cap | Equity Scheme - Large Cap | Equity Scheme - Large Cap | Equity Scheme - Large Cap |
| **Plan Type** | Direct | Direct | Regular | Regular |
| **Option Type** | Growth | IDCW | Growth | IDCW |
| **Portfolio Status**| `PORTFOLIO_VERIFIED` | `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` |
| **Current Manager** | `Dinesh Balachandran` | `Dinesh Balachandran` | `Dinesh Balachandran` | `Dinesh Balachandran` |
| **Current Exit Load**| `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` |
| **Current Benchmark**| `BSE 100 TRI` | `BSE 100 TRI` | `BSE 100 TRI` | `BSE 100 TRI` |
| **Created At** | `2026-11-05 12:13:33.972` | `2026-11-05 15:33:43.734` | `2026-11-05 15:33:43.734` | `2026-11-05 15:33:43.734` |
| **Updated At** | `2026-11-17 04:45:25.055` | `2026-11-14 16:39:45.632` | `2026-11-14 16:39:45.632` | `2026-11-14 16:39:45.632` |

### Provenance and BatchSyncLog References:
- **BatchSyncLog ID 62:**
  - `sync_type`: `TASK25A_METADATA_RECONCILIATION_FIX`
  - `status`: `SUCCESS`
  - `records_processed`: 28
  - `source`: `OFFICIAL_AMC_DISCLOSURES_RECONCILIATION`
  - `started_at`: `2026-11-08 11:39:57.151`
  - Committed `fundManager: 'Dinesh Balachandran'` to Scheme ID 7 (`119598`).
- **Enrichment Propagation (Task 25):**
  - Timestamp: `2026-11-14 16:39:45.632`
  - Source tag in `task25_dry_run_results.json`: `"source": "Verified Umbrella Family Primary [119598]"`
  - Propagated `Dinesh Balachandran` to companion IDs `1855`, `1856`, `1857`.

---

## 3. Official Current Evidence Verification

Official primary documents from SBI Funds Management Limited (`sbimf.com`) and AMFI were examined:

### 3.1. Official Fund Manager Evidence
- **Document 1: SBI Large Cap Fund Factsheet (June 2026 / April 2026):**
  - Official Portal: [SBI Mutual Fund Scheme Details](https://www.sbimf.com/en-us/portfolios)
  - Fund Manager declared: **Mr. Saurabh Pant**
  - Tenure: Managing since **April 2024** (Over 18 years of investment experience).
  - First Tier Benchmark: **S&P BSE 100 TRI**
- **Document 2: SBI Mutual Fund Notice-cum-Addendum (March/April 2024):**
  - Formal transition notice: Ms. Sohini Andani stepped down; Mr. Saurabh Pant was designated Scheme Fund Manager effective **April 1, 2024**.
- **Historical SID on Disk (`sbi_largecap_sid.pdf`, April 28, 2023):**
  - Pages 4 & 30 list **Ms. Sohini Andani** (managing since September 2010).
  - Status: **Superseded** on April 1, 2024 by official Notice-cum-Addendum appointing Saurabh Pant.

### 3.2. Official Exit-Load Schedule Evidence
- **Official SBI Notice-cum-Addendum & Current Factsheet:**
  - **Within 30 days:** 0.25% of applicable NAV
  - **After 30 days and on or before 90 days:** 0.10% of applicable NAV
  - **After 90 days:** Nil (Zero exit load)
- **Applicability across Schemes:**
  - Common across all four scheme codes (`119598`, `119585`, `103504`, `103616`) for standard redemptions.
- **Plan Switch Exception:**
  - SIDs explicitly distinguish:
    - *Direct Plan $\rightarrow$ Regular Plan:* **Nil** exit load.
    - *Regular Plan $\rightarrow$ Direct Plan:* Subject to applicable exit load (0.25% $\le$ 30d, 0.10% 31–90d, Nil $>$ 90d).

---

## 4. Source of Error and Blast Radius Analysis

### 4.1. Root Cause Identification
1. **Hardcoded Ingestion Config:**
   In `backend/src/scraper/sourceRegistry.js`, lines 702–720:
   ```javascript
   // 15. SBI Large Cap Fund
   '119598': {
     schemeCode: '119598',
     schemeName: 'SBI Large Cap Fund',
     // ...
     fundManager: 'Dinesh Balachandran', // <-- INCORRECT ENTRY
     exitLoad: '0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days', // <-- ACCURATE
   }
   ```
2. **Transaction Fix Script Execution:**
   In `backend/scripts/task25a-execute-fix-transaction.cjs`, lines 12–20:
   `fundManager: 'Dinesh Balachandran'` was executed against Scheme ID 7 (`119598`).
3. **Companion Inheritance Script:**
   The Task 25 propagation script copied the value from `119598` to `119585`, `103504`, and `103616`.

### 4.2. Database Blast Radius Audit
An exhaustive SQL query was executed against `mf_tracker_task4_isolated`:
```sql
SELECT id, scheme_code, scheme_name, plan_type, option_type, portfolio_status, fund_manager
FROM mutual_funds
WHERE fund_manager ILIKE '%Dinesh%' OR fund_manager ILIKE '%Balachandran%'
ORDER BY scheme_code;
```
**Results:** Exactly four (4) records were returned:
1. `103504` (ID 1857) — SBI Large Cap Fund (Regular Growth)
2. `103616` (ID 1856) — SBI Large Cap Fund (Regular IDCW)
3. `119585` (ID 1855) — SBI Large Cap Fund (Direct IDCW)
4. `119598` (ID 7) — SBI Large Cap Fund (Direct Growth)

**Blast Radius Conclusion:** **Zero other schemes** in the database are contaminated with this error. The scope is strictly limited to the four SBI Large Cap scheme codes.

---

## 5. Metadata Correction Plan (For Future Explicit Approval)

> [!IMPORTANT]
> In accordance with safety rules, **no corrections were applied during this audit**. The plan below is prepared for future explicit user instruction.

### 5.1. Exact Current vs. Evidence-Supported Values

| Scheme Code | ISIN | Plan / Option | Field | Current DB Value | Evidence-Supported Value | Delta / Action |
| :---: | :---: | :---: | :--- | :--- | :--- | :---: |
| `119598` | `INF200K01QX4` | Direct / Growth | `fund_manager` | `Dinesh Balachandran` | **`Saurabh Pant`** | **CORRECT** |
| `119598` | `INF200K01QX4` | Direct / Growth | `exit_load` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | **NO CHANGE** |
| `119585` | `INF200K01QV8` | Direct / IDCW | `fund_manager` | `Dinesh Balachandran` | **`Saurabh Pant`** | **CORRECT** |
| `119585` | `INF200K01QV8` | Direct / IDCW | `exit_load` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | **NO CHANGE** |
| `103504` | `INF200K01180` | Regular / Growth | `fund_manager` | `Dinesh Balachandran` | **`Saurabh Pant`** | **CORRECT** |
| `103504` | `INF200K01180` | Regular / Growth | `exit_load` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | **NO CHANGE** |
| `103616` | `INF200K01164` | Regular / IDCW | `fund_manager` | `Dinesh Balachandran` | **`Saurabh Pant`** | **CORRECT** |
| `103616` | `INF200K01164` | Regular / IDCW | `exit_load` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | `0.25% <=30d; 0.10% 31-90d; Nil >90d` | **NO CHANGE** |

### 5.2. Proposed Isolated Execution Steps (When Approved)

1. **Update Code Registry:**
   - In `backend/src/scraper/sourceRegistry.js` line 716:
     ```diff
     -    fundManager: 'Dinesh Balachandran',
     +    fundManager: 'Saurabh Pant',
     ```

2. **Execute Scoped Database Transaction on `mf_tracker_task4_isolated`:**
   ```sql
   BEGIN;

   UPDATE mutual_funds 
   SET fund_manager = 'Saurabh Pant',
       updated_at = NOW()
   WHERE scheme_code IN ('119598', '119585', '103504', '103616')
     AND amc_id = 4;

   INSERT INTO batch_sync_logs (
     sync_type, 
     status, 
     records_processed, 
     source, 
     started_at, 
     completed_at
   ) VALUES (
     'SBI_LARGECAP_METADATA_CORRECTION',
     'SUCCESS',
     4,
     'OFFICIAL_SBI_FACTSHEET_AND_ADDENDUM_APRIL_2024 [https://www.sbimf.com/en-us/portfolios]',
     NOW(),
     NOW()
   );

   COMMIT;
   ```

3. **Verification of Safety Controls:**
   - Pre- and post-correction row counts on `mutual_funds` (must remain exactly 14,430).
   - Pre- and post-correction MAX ID on `mutual_funds` (must remain unchanged).
   - Production database `mf_tracker` remains 100% disconnected and untouched.

---

## 6. Safety Compliance Summary

- **Database Audited:** `mf_tracker_task4_isolated` (Strictly READ-ONLY).
- **Production Database:** `mf_tracker` was **never accessed or modified**.
- **Mutations:** Zero (0) INSERTs, UPDATEs, DELETEs, migrations, or code modifications.
- **Data Integrity:** All existing records, NULL values, and populated metadata remain completely preserved.

---

## 7. Final Readiness Verdict

# **`READY FOR EXPLICIT CORRECTION APPROVAL`**

All primary evidence from official SBI Mutual Fund disclosures, AMFI master records, and database provenance trails is fully reconciled, and the isolated correction plan is completely specified.
