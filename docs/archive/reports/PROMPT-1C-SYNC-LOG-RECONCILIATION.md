# PROMPT 1C: BATCH SYNC LOG RECONCILIATION REPORT
**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Audit Timestamp:** 2026-11-18T20:57:00+05:30  
**Classification:** PASS  

---

## 1. Executive Summary & Verdict

| Audit Dimension | Target / Expected | Actual Live State | Verdict |
| :--- | :--- | :--- | :--- |
| **Total `batch_sync_logs` Count** | Reconcile 2,230 vs 2,231 vs 2,245 | Exactly 2,245 records | **PASS** |
| **Historical Baseline (Pre-Nov 18)** | 2,230 baseline logs | 2,230 logs (IDs 1 through 2234, created $\le$ 2026-11-17) | **PASS** |
| **New Nov 18 Records** | 15 additional records | Exactly 15 logs (IDs 2235 through 2249) | **PASS** |
| **Batch 1 Pilot Log Attribution** | Exactly 1 SUCCESS log (Scheme 120377) | ID 2235 (`PILOT`, `SUCCESS`, 217 records) | **PASS** |
| **Automated Retry Run 1 Attribution** | 7 FAILED retry audit logs | IDs 2236–2242 (`RETRY`, `FAILED`, 0 records) | **PASS** |
| **Automated Retry Run 2 Attribution** | 7 FAILED retry audit logs (idempotency test) | IDs 2243–2249 (`RETRY`, `FAILED`, 0 records) | **PASS** |
| **Foreign Key & Schema Integrity** | Zero orphaned or corrupted records | All foreign keys valid or correctly `NULL` | **PASS** |
| **Data Safety & Mutation Check** | Zero production data modified | Read-only audit; zero mutations | **PASS** |

### Mathematical Reconciliation:
$$\text{Baseline Count} = 2,230$$
$$\text{Nov 18 Batch 1 Pilot (ID 2235)} = +1 \implies 2,231$$
$$\text{Nov 18 Retry Verification Run 1 (IDs 2236–2242)} = +7 \implies 2,238$$
$$\text{Nov 18 Retry Verification Run 2 (IDs 2243–2249)} = +7 \implies 2,245$$
$$\mathbf{\text{Total Live Count}} = \mathbf{2,245}$$

---

## 2. Complete Inventory of All 15 Additional Records (IDs 2235–2249)

| Log ID | Started At (UTC) | Sync Type | Fund ID / Scheme Code | Scheme / Source Name | Status | Records | Error / Diagnostic Details |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **2235** | 2026-11-18 13:23:53.043 | `PILOT` | Fund ID: 4456<br>Code: 120377 | ICICI Prudential Balanced Advantage Fund<br>(Source: `ICICI Prudential Balanced Advantage Fund.xlsx`) | `SUCCESS` | 217 | *None (Atomic Pilot Ingestion Succeeded)* |
| **2236** | 2026-11-18 14:54:59.818 | `RETRY` | Fund ID: 5155<br>Code: 152378 | HSBC Multi Asset Allocation Fund<br>(Source: `78_groww_monthly_portfolio_2024_09.xlsx (IB18)`) | `FAILED` | 0 | Weight variance discrepancy: Sum of percentage weights equals 99.9230% (variance of 0.0770% exceeds strict 0.05% tolerance threshold due to micro-rounding truncation across 755 constituent holdings). |
| **2237** | 2026-11-18 14:54:59.842 | `RETRY` | *NULL* | Candidate: Nippon JE<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (JE)`) | `FAILED` | 0 | Cross-border multi-currency asset reconciliation failure: Underlying Japanese equity holdings lack disclosed JPY/INR statutory exchange rate and market values deviate from NAV master balance. |
| **2238** | 2026-11-18 14:54:59.844 | `RETRY` | *NULL* | Candidate: Tata TSLVFOF<br>(Source: `71_tata_all_schemes_2024_09.xlsx (TSLVFOF)`) | `FAILED` | 0 | Stale disclosure period: Source file reports portfolio as of September 30, 2024. Does not meet the statutory September 30, 2026 reporting date benchmark. |
| **2239** | 2026-11-18 14:54:59.847 | `RETRY` | *NULL* | Candidate: SBI SMEEF<br>(Source: `6_sbi_all_schemes_2024_09.xlsx (SMEEF)`) | `FAILED` | 0 | Stale disclosure period: Excel serial date 45565 in preamble corresponds to calendar year 2024. September 2026 statutory workbook filing not verified. |
| **2240** | 2026-11-18 14:54:59.851 | `RETRY` | *NULL* | Candidate: Nippon W5<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (W5)`) | `FAILED` | 0 | AMFI Scheme Code Misalignment & Source Cell Formatting: Candidate code 144414 does not match active AMFI master (active Direct Growth code is 150627). Sheet W5 cell G35 contains non-numeric weight string "$0.00%" for Cash Margin CCIL. |
| **2241** | 2026-11-18 14:54:59.854 | `RETRY` | *NULL* | Candidate: Nippon K5<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (K5)`) | `FAILED` | 0 | AMFI Scheme Code Misalignment: Candidate code 118671 does not exist in the active 14,430 AMFI master database (active Direct Growth scheme code is 118691, ID 9737). |
| **2242** | 2026-11-18 14:54:59.857 | `RETRY` | *NULL* | Candidate: Tata TAF<br>(Source: `71_tata_all_schemes_2024_09.xlsx (TAF)`) | `FAILED` | 0 | Stale disclosure period: Disclosure workbook reports portfolio as of September 30, 2024. September 2026 monthly filing pending AMC portal sync. |
| **2243** | 2026-11-18 14:55:06.622 | `RETRY` | Fund ID: 5155<br>Code: 152378 | HSBC Multi Asset Allocation Fund<br>(Source: `78_groww_monthly_portfolio_2024_09.xlsx (IB18)`) | `FAILED` | 0 | Weight variance discrepancy: Sum of percentage weights equals 99.9230% (variance of 0.0770% exceeds strict 0.05% tolerance threshold due to micro-rounding truncation across 755 constituent holdings). |
| **2244** | 2026-11-18 14:55:06.625 | `RETRY` | *NULL* | Candidate: Nippon JE<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (JE)`) | `FAILED` | 0 | Cross-border multi-currency asset reconciliation failure: Underlying Japanese equity holdings lack disclosed JPY/INR statutory exchange rate and market values deviate from NAV master balance. |
| **2245** | 2026-11-18 14:55:06.629 | `RETRY` | *NULL* | Candidate: Tata TSLVFOF<br>(Source: `71_tata_all_schemes_2024_09.xlsx (TSLVFOF)`) | `FAILED` | 0 | Stale disclosure period: Source file reports portfolio as of September 30, 2024. Does not meet the statutory September 30, 2026 reporting date benchmark. |
| **2246** | 2026-11-18 14:55:06.632 | `RETRY` | *NULL* | Candidate: SBI SMEEF<br>(Source: `6_sbi_all_schemes_2024_09.xlsx (SMEEF)`) | `FAILED` | 0 | Stale disclosure period: Excel serial date 45565 in preamble corresponds to calendar year 2024. September 2026 statutory workbook filing not verified. |
| **2247** | 2026-11-18 14:55:06.634 | `RETRY` | *NULL* | Candidate: Nippon W5<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (W5)`) | `FAILED` | 0 | AMFI Scheme Code Misalignment & Source Cell Formatting: Candidate code 144414 does not match active AMFI master (active Direct Growth code is 150627). Sheet W5 cell G35 contains non-numeric weight string "$0.00%" for Cash Margin CCIL. |
| **2248** | 2026-11-18 14:55:06.636 | `RETRY` | *NULL* | Candidate: Nippon K5<br>(Source: `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls (K5)`) | `FAILED` | 0 | AMFI Scheme Code Misalignment: Candidate code 118671 does not exist in the active 14,430 AMFI master database (active Direct Growth scheme code is 118691, ID 9737). |
| **2249** | 2026-11-18 14:55:06.638 | `RETRY` | *NULL* | Candidate: Tata TAF<br>(Source: `71_tata_all_schemes_2024_09.xlsx (TAF)`) | `FAILED` | 0 | Stale disclosure period: Disclosure workbook reports portfolio as of September 30, 2024. September 2026 monthly filing pending AMC portal sync. |

---

## 3. Operational Attribution & Trigger Identification

### A. ICICI Batch 1 Controlled Pilot (Log ID 2235)
- **Script Executed:** `backend/scripts/executeBatch1ControlledPilot.cjs`
- **Execution Timestamp:** 2026-11-18 13:23:53 UTC
- **Trigger:** Prompt 1 execution of the controlled pilot for ICICI Prudential Balanced Advantage Fund (Scheme 120377, Fund ID 4456).
- **Operation:**
  - Inserted 217 atomic holdings (213 ISIN securities + 4 Cash/NCA entries).
  - Updated 31 statutory scheme metadata records.
  - Logged single atomic `batch_sync_logs` entry under transaction ID with status `SUCCESS`.

### B. Automated Retry Validation Run 1 (Log IDs 2236–2242)
- **Script Executed:** `backend/scripts/test-retry-functionality.cjs` (Line 109: `await retryFailedSync()`)
- **Execution Timestamp:** 2026-11-18 14:54:59 UTC
- **Trigger:** Verification test suite testing `backend/src/services/retryIngestionService.js` and `syncLogService.js`.
- **Operation:**
  - Invoked `retryFailedSync()`, which iterates over the 7 ineligible candidate files/sheets.
  - Correctly prevented invalid ingestion and recorded 7 formal audit rejection logs (`sync_type = 'RETRY'`, `status = 'FAILED'`) detailing exact statutory failure rationales.

### C. Automated Retry Validation Run 2 (Log IDs 2243–2249)
- **Script Executed:** `backend/scripts/test-retry-functionality.cjs` (Line 166: `const retryAgainResult = await retryFailedSync();`)
- **Execution Timestamp:** 2026-11-18 14:55:06 UTC (exactly 7 seconds after Run 1)
- **Trigger:** Test suite asserting retry idempotency (confirming that repeatedly invoking the retry pipeline on ineligible candidates consistently rejects them without state corruption).
- **Operation:**
  - Generated identical set of 7 rejection logs for the 7 ineligible candidates.
  - Confirmed deterministic rejection behavior across successive execution cycles.

---

## 4. Root Cause Analysis: Count Divergence Across Prompts

The observed count progression across the prompt reports is completely explained by the chronological execution timeline:

```
[Timeline: 2026-11-18]
13:23:53 UTC  | Pilot executed (ID 2235 logged)       --> Count: 2,230 + 1 = 2,231
              | Prompt 1 Report drafted               --> Reports count: 2,231  [CORRECT AT 13:23]
              |
14:54:59 UTC  | Retry Test Run 1 (IDs 2236-2242)      --> Count: 2,231 + 7 = 2,238
14:55:06 UTC  | Retry Test Run 2 (IDs 2243-2249)      --> Count: 2,238 + 7 = 2,245
              |
15:09:00 UTC  | Prompt 1A Audit executed:
              | - SQL query in terminal               --> Returned 2,245        [LIVE DB STATE]
              | - Written narrative in Prompt 1A      --> Cited 2,231           [COPIED HISTORICAL PROMPT 1 TEXT]
              |
15:14:00 UTC  | Prompt 1B Audit executed              --> Noted 2,245           [OBSERVED LIVE DB DISCREPANCY]
```

**Conclusion:** There was never a database inconsistency or phantom record. The count 2,231 in Prompt 1 was accurate at 13:23 UTC. Between Prompt 1 and Prompt 1A, the retry verification test suite ran and legitimately recorded 14 test failure entries. Prompt 1A's written summary copied the earlier prompt's textual figure (2,231) while its live SQL output already showed 2,245.

---

## 5. Foreign Key & Integrity Audit

1. **Foreign Key Integrity (`mutual_fund_id`):**
   - **ID 2235:** `mutual_fund_id = 4456` $\implies$ Matches active record in `mutual_funds` (Scheme Code 120377, ICICI Prudential Balanced Advantage Fund). **VALID**.
   - **IDs 2236 & 2243:** `mutual_fund_id = 5155` $\implies$ Matches active record in `mutual_funds` (Scheme Code 152378, HSBC Multi Asset Allocation Fund). **VALID**.
   - **IDs 2237–2242 & 2244–2249:** `mutual_fund_id = NULL` $\implies$ These candidate files represent schemes that are either not registered in the AMFI master or have AMFI code discrepancies (e.g. Nippon candidate 118671 vs active 118691). The schema definition in Prisma defines `mutualFundId Int?` as nullable (`ON DELETE SET NULL`). Storing `NULL` for unregistered candidates is the intended and correct architecture. **VALID**.

2. **Orphaned / Corrupted Records Check:**
   - Query: `SELECT count(*) FROM batch_sync_logs WHERE mutual_fund_id IS NOT NULL AND mutual_fund_id NOT IN (SELECT id FROM mutual_funds)` $\implies$ **0 rows**.
   - Zero orphaned records exist.

3. **Accidental Duplicate Execution Check:**
   - The Batch 1 Pilot (`sync_type = 'PILOT'`, `status = 'SUCCESS'`) was executed **exactly once** (ID 2235). It was never re-run or duplicated.
   - The 14 `RETRY` records were created in two distinct batches of 7 by automated integration testing of retry idempotency in `test-retry-functionality.cjs`.

---

## 6. Final Audit Verdict

- **Reconciliation Status:** **100% RECONCILED (PASS)**
- **Production Data Integrity:** **UNCOMPROMISED (ZERO ERRORS)**
- **Unauthorized Actions:** **NONE**
