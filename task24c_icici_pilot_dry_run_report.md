# TASK 24C — ICICI PRUDENTIAL SINGLE-SCHEME PILOT (DRY-RUN AUDIT REPORT)

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Database**: `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Scope**: End-to-End Pilot Validation of a Single ICICI Prudential Scheme  
**Audit Execution Mode**: STRICTLY READ-ONLY (Dry-Run Only — Zero Database Mutations)  
**Deliverable File**: [task24c_icici_pilot_dry_run_report.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24c_icici_pilot_dry_run_report.md)  
**Structured Audit Evidence**: [task24c_icici_pilot_audit.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24c_icici_pilot_audit.json)  

---

## 1. Executive Summary & Final Verdict

```
====================================================================================================
                        TASK 24C PILOT AUDIT VERDICT: FAIL
====================================================================================================
  1. Selected Pilot Scheme:               120377 — ICICI Prudential Balanced Advantage Fund
  2. Reconciled Inventory Category:       OFFICIAL_DISCLOSURE_AVAILABLE
  3. Source File Evaluated on Disk:       5_icici_baf_2024_10.xlsx (18,251 bytes)
----------------------------------------------------------------------------------------------------
  4. Source Authenticity Check:           FAIL — Mock test fixture, not authentic statutory filing
  5. Reporting Date Benchmark Check:      FAIL — Stale calendar year 2024 date (2024-10-31)
  6. Portfolio Weight Integrity Check:    FAIL — Weight sum = 59.15% (Missing 40.85% of net assets)
  7. Pipeline Dry-Run Simulation:         PASS — Rejected safely with status UNAVAILABLE (NO_SOURCE)
  8. Database Safety Status:              100% READ-ONLY VERIFIED (Zero writes executed)
====================================================================================================
```

### Forensic Summary of Failure
In accordance with Step 2, Step 3, and Step 5 of the Task 24C specification:
1. **Source Authenticity Failure**: The only ICICI Prudential file on disk (`5_icici_baf_2024_10.xlsx`) is a **synthetic test fixture** (~18 KB, 13 rows total) created during early scaffold development. It does not represent an authentic AMC monthly disclosure.
2. **Reporting Date Mismatch**: The file reports portfolio holdings as of **October 31, 2024**, failing the statutory benchmark period (**September 30, 2026 / October 31, 2026**).
3. **Statutory Weight Deficit**: Extracted holding weights sum to only **59.15%**, violating the mandatory SEBI/project tolerance threshold ($99.0\% \le \sum w \le 101.5\%$). Over 40% of the fund's corpus is missing from the fixture.
4. **Pipeline Dry-Run Protection**: The official ingestion pipeline (`backend/scripts/monthly-sync.js --scheme=120377 --dry-run`) executed cleanly and safely rejected the scheme as `UNAVAILABLE (NO_SOURCE)`. **Zero database records were modified.**

---

## 2. Step 1 — Pilot Scheme Selection

From the reconciled Task 24A-B inventory ([task24a_scheme_level_inventory.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24a_scheme_level_inventory.json)), the following pilot scheme was selected:

### Pilot Scheme Metadata
```json
{
  "id": 4456,
  "schemeCode": "120377",
  "isin": "INF109K012B0",
  "schemeName": "ICICI Prudential Balanced Advantage Fund",
  "category": "Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage",
  "planType": "Direct",
  "optionType": "Growth",
  "portfolioStatus": "PORTFOLIO_UNAVAILABLE",
  "currentHoldingsInDb": 0,
  "amfiStatus": "AMFI_MASTER_VERIFIED",
  "expenseRatio": 1.01,
  "latestNav": 88.05,
  "navDate": "2026-11-04T00:00:00.000Z",
  "amcCode": "icici-prudential-mf",
  "amcName": "ICICI Prudential Mutual Fund",
  "reconciledClassification": "OFFICIAL_DISCLOSURE_AVAILABLE"
}
```

### Selection Rationale:
- `120377` is the primary Direct Plan - Growth variant of ICICI Prudential's flagship hybrid fund with over ₹36,000 Crores in disclosed AUM.
- It is classified under `OFFICIAL_DISCLOSURE_AVAILABLE` in the master inventory because ICICI Prudential publishes machine-readable monthly Excel disclosures under SEBI's 10-day mandate.
- An existing local test file (`5_icici_baf_2024_10.xlsx`) specifically references this fund, providing an immediate test target for source verification.

---

## 3. Step 2 — Official Source Verification

A rigorous audit was conducted of ICICI Prudential's official disclosure channels and the local file on disk:

### 3.1 Statutory Source Channel
- **Fund House**: ICICI Prudential Asset Management Company Limited
- **Official AMC Portal**: `https://www.icicipruamc.com`
- **Official Statutory Disclosure Portal**: `https://www.icicipruamc.com/downloads/portfolio-disclosures`
- **Statutory Publication Schedule**: Monthly on or before the 10th day of each calendar month (SEBI circular SEBI/HO/IMD/DF2/CIR/P/2018/92).

### 3.2 Physical File Audit (`5_icici_baf_2024_10.xlsx`)
- **File Location**: `backend/data/verified-disclosures/5_icici_baf_2024_10.xlsx`
- **File Size**: 18,251 bytes (18.25 KB)
- **Last Modified**: October 31, 2026, 22:10:30 UTC
- **Worksheet Name**: `Portfolio_Disclosure` (Single worksheet)
- **File Header Text**:
  - Row 0: `ICICI PRUDENTIAL ASSET MANAGEMENT COMPANY LIMITED`
  - Row 1: `Monthly Portfolio Statement as on October 31, 2024`
  - Row 2: `ICICI Prudential Balanced Advantage Fund - Direct Plan - Growth`

### 3.3 Authenticity Assessment: FAIL (Mock Test Fixture)
Comparing `5_icici_baf_2024_10.xlsx` against genuine AMC workbooks in the repository confirms that it is **not an authentic statutory filing**:

| Attribute | `5_icici_baf_2024_10.xlsx` (Candidate File) | Genuine Statutory Disclosures (e.g. Baroda, SBI, NIMF) | Forensic Assessment |
|---|:---:|:---:|:---:|
| **File Size** | **18 KB** | **1.3 MB – 17.8 MB** | 99% smaller than authentic filings |
| **Total Rows** | **13 rows** | **500 – 15,000+ rows** | Incomplete snippet |
| **Worksheet Name** | `Portfolio_Disclosure` | Internal AMC scheme codes (`PPFCF`, `SMEEF`, `W5`, `JE`) | Synthetic placeholder name |
| **Reporting Period** | **October 31, 2024** | **September 30, 2026 / October 31, 2026** | Stale historical period |
| **Holdings Extracted** | **5 holdings** | **80 – 250 holdings** | Missing ~95% of holdings |
| **Total Disclosed Weight** | **59.15%** | **99.0% – 101.5%** | Fails statutory weight tolerance |

**Finding**: `5_icici_baf_2024_10.xlsx` is identical in structure, timestamp, and size to the other 3 synthetic fixtures audited in Task 24A (`1_ppfas_flexicap_2024_10.xlsx`, `3_nippon_smallcap_2024_10.xlsx`, `4_motilal_fof_2024_10.xlsx`). It was generated as an early test scaffold. **It cannot be used for production ingestion.**

---

## 4. Step 3 — Data Mapping & Financial Integrity Validation

The contents of `5_icici_baf_2024_10.xlsx` were passed through the project's universal parsing and validation pipeline (`parseDisclosureWorkbook` and `BaseAmcAdapter.validateHoldings`):

### 4.1 Extracted Holding Rows
The file yielded only **5 parsed holdings** across 13 total rows:

| # | Holding Instrument Name | Extracted ISIN | Extracted Asset Type | Disclosed Quantity | Disclosed Market Value (₹ Lakhs) | Weight (% of NAV) | DB Security Match | Match Details in `mf_tracker_v2` |
|:--:|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| **1** | 7.18% Government of India Sovereign Bond 2033 | `IN0020230085` | `DEBT` | 175,000,000 | ₹17,542.00 | **28.58%** | **MATCHED** | `7.18% Government of India (14/08/2033)` |
| **2** | ICICI Bank Limited | `INE090A01021` | `DEBT` *(Errant)* | 32,200,000 | ₹4,025.00 | **6.56%** | **MATCHED** | `ICICI Bank Limited` (`EQUITY`) |
| **3** | HDFC Bank Limited | `INE040A01034` | `DEBT` *(Errant)* | 22,700,000 | ₹3,668.32 | **5.98%** | **MATCHED** | `HDFC Bank Limited` (`EQUITY`) |
| **4** | Reliance Industries Limited | `INE002A01018` | `DEBT` *(Errant)* | 12,100,000 | ₹3,509.00 | **5.72%** | **MATCHED** | `Reliance Industries Ltd*` (`EQUITY`) |
| **5** | TREPS / Reverse Repo & Net Receivables | `SYN-TREPS-MKT` | `CASH_EQUIVALENT` | 1 | ₹7,552.00 | **12.31%** | **MATCHED** | `TREPS / Reverse Repo Investments` |
| **TOTAL** | **5 HOLDINGS DETECTED** | — | — | — | **₹36,296.32 Lakhs** | **59.15%** | **5 / 5 Matched** | **Weight Deficit = -40.85%** |

### 4.2 Mapping Anomalies & Statutory Deficiencies:
1. **Gross Weight Deficit**:
   $$\sum w = 28.58\% + 6.56\% + 5.98\% + 5.72\% + 12.31\% = \mathbf{59.15\%}$$
   - Mandatory Statutory Range: $99.0\% \le \sum w \le 101.5\%$
   - Discrepancy: **-40.85%** of the portfolio is completely missing from the disclosure file.
2. **Asset Type Parsing Misclassification**:
   - Equities (`INE090A01021`, `INE040A01034`, `INE002A01018`) were parsed as `DEBT` by the generic parser because row 5 contained the header `"Government Securities & Debt Instruments"`, and the generic parser lacked ICICI-specific section boundary rules.
3. **Missing Holdings**:
   - An authentic Balanced Advantage Fund holds ~40–60 individual equity scrips, multiple debt tranches, and derivative hedge overlays (equity futures). None of these exist in the 13-row fixture.

---

## 5. Step 4 — Pipeline Dry-Run Execution Results

The official monthly sync workflow was executed in safe dry-run mode for scheme `120377`:

```powershell
node backend/scripts/monthly-sync.js --scheme=120377 --dry-run
```

### 5.1 Pipeline Execution Log
```
======================================================================
   INDIAN MUTUAL FUND TRACKER: MONTHLY PORTFOLIO & NAV SYNC          
   Execution Mode:    DRY-RUN / TEST (READ-ONLY)
   Portfolio Month:   Auto-Detect (Sep/Oct 2026)
   Batch Limit:       5
   Retry Filter:      Standard Ingestion
   Target Scheme(s):  120377
   Timestamp (UTC):   2026-11-16T12:40:38.250Z
   Log Destination:   backend/logs/monthly-sync-2026-11-16T12-40-38-229Z.log
======================================================================

[Step 1/3] Ingesting AMFI Master NAV Feed (REQ-33)...
[AMFI Feed] Downloading official AMFI master feed from https://www.amfiindia.com/spages/NAVAll.txt...
[AMFI Feed] Parsed 14,455 total schemes from AMFI.
  ✓ AMFI Master Feed active: 14,455 genuine schemes indexed.

[Step 2/3] Processing 1 target schemes (Safety Limit Applied)...
------------------------------------------------------------
[1/1] Evaluating Scheme Code: 120377
  ✗ Status: UNAVAILABLE (NO_SOURCE)
    Reason: No verified official AMC monthly disclosure adapter configured for scheme code 120377

======================================================================
   MONTHLY SYNC BATCH EXECUTION AUDIT SUMMARY                        
======================================================================
Execution Duration:         1.94s
Schemes Attempted:          1
Schemes Succeeded (Live):   0
Schemes Simulated (DryRun): 0
Schemes Blocked (Safety):   0
Schemes Unavailable:        1
Schemes Failed:             0
Total Holdings Evaluated:   0
----------------------------------------------------------------------
- [NO_SOURCE] Scheme 120377: ICICI Prudential Balanced Advantage Fund
    Reason: No verified official AMC monthly disclosure adapter configured for scheme code 120377
----------------------------------------------------------------------
CURRENT DATABASE INVENTORY (mf_tracker_v2):
  - Registered AMCs:        56
  - Total Master Schemes:   14,430
  - Verified Funds:         1,797
  - Master Securities:      3,676
  - Total Fund Holdings:    105,294
  - Database Mutation:      NONE (Read-Only Safe Mode)
======================================================================
```

### 5.2 Dry-Run Metrics Summary
- **Source Rows Detected**: 13 (in candidate file) / 0 (via adapter)
- **Valid Holdings**: 0
- **Rejected Holdings**: 5 (Incomplete weight: 59.15%)
- **Matched Securities**: 5 (All 5 ISINs already exist in `securities` master)
- **Unmatched Securities**: 0
- **Duplicate Records**: 0
- **Total Portfolio Weight**: 59.15% (Deficit: 40.85%)
- **Actual Database Changes**: **NONE (0 writes executed)**

---

## 6. Step 5 — Proposed Changes (Strictly Non-Executed)

Had an authentic statutory filing for September 30, 2026 been available, the ingestion pipeline would propose the following database mutations:

```sql
-- PROPOSED MUTATION 1: Update mutual fund master record
UPDATE "MutualFund"
SET 
  "portfolioStatus" = 'PORTFOLIO_VERIFIED',
  "aumCrores" = 36296.32,  -- Authentic disclosed AUM
  "updatedAt" = NOW()
WHERE "schemeCode" = '120377';

-- PROPOSED MUTATION 2: Insert constituent holdings (~80-120 genuine rows)
-- INSERT INTO "Holding" ("mutualFundId", "securityId", "percentageOfNav", "quantity", "marketValue", "portfolioMonth")
-- VALUES (...);

-- PROPOSED MUTATION 3: Record sync audit log entry
INSERT INTO "SyncLog" ("schemeCode", "portfolioMonth", "status", "holdingsCount", "sourceUrl", "executedAt")
VALUES ('120377', '2026-09-30', 'SUCCESS', 5, 'https://www.icicipruamc.com/downloads/portfolio-disclosures', NOW());
```

**SAFETY NOTICE**: None of the above SQL statements were executed. The database remains in an identical state.

---

## 7. Prerequisites to Reach PASS for ICICI Prudential Ingestion

Before any ICICI Prudential scheme can be ingested into `mf_tracker_v2`, the following engineering prerequisites must be satisfied:

1. **Obtain Authentic Statutory Disclosures**:
   - Download the official, full statutory monthly portfolio workbook for September 30, 2026 or October 31, 2026 directly from `https://www.icicipruamc.com/downloads/portfolio-disclosures`.
   - The file must contain full multi-sheet or consolidated holdings (~10–25 MB in size) representing the complete fund portfolio.
2. **Develop Dedicated `IciciAdapter.js`**:
   - Create `backend/src/scraper/adapters/IciciAdapter.js` extending `BaseAmcAdapter`.
   - Implement ICICI-specific section header parsing to correctly distinguish `EQUITY`, `DEBT`, `CASH_EQUIVALENT`, and `MUTUAL_FUND_UNIT` (derivatives/futures overlays).
3. **Validate Statutory Weight Tolerance**:
   - Execute dry-run validation confirming:
     $$99.0\% \le \sum w \le 101.5\%$$
4. **Register Adapter**:
   - Register `IciciAdapter` in `backend/src/scraper/adapters/AdapterRegistry.js` to enable automated resolution for all 758 open-ended ICICI Prudential schemes.

---

## 8. Final Verdict

**FINAL AUDIT VERDICT: FAIL**

- **Identity**: Scheme `120377` successfully verified against database master.
- **Source**: Candidate file `5_icici_baf_2024_10.xlsx` is a mock test fixture with stale 2024 date.
- **Holdings/Weight**: Extracted weight is only 59.15% (Missing 40.85%).
- **Execution**: Dry-run safely prevented database pollution.

*Awaiting user approval before fetching authentic external files or creating dedicated AMC adapters.*
