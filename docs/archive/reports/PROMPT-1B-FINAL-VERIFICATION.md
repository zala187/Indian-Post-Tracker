# PROMPT 1B: FINAL HOLDINGS & BACKUP INTEGRITY VERIFICATION REPORT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Date & Timestamp:** 2026-11-18 20:45:00 IST  
**Audit Mode:** STRICT READ-ONLY FORENSIC VERIFICATION  
**Database:** `mf_tracker` on `localhost:5432`  
**Target Scheme:** Scheme 120377 (ICICI Prudential Balanced Advantage Fund, ISIN: `INF109K012B0`, Fund ID: `4456`)  
**Backup Audited:** `backend/backups/mf_tracker_backup_20261118125541.sql` (13,135,588 bytes)  

---

## 1. Executive Summary & Verdict Table

| Verification Check | Forensic Verdict | Evidence & Root-Cause Summary |
| :--- | :---: | :--- |
| **Check 1: 217-Position Identity Matching** | **PASS** | Exactly 217 positions matched (213 ISO 6166 check-digit verified ISINs + 4 approved cash/NCA entries). 0 missing, 0 extra, 0 duplicate positions. |
| **Check 2: Source Absolute Valuation Sum** | **PASS** | Source Excel: ₹71,913.4636 Cr $\rightarrow$ JSON: ₹719,134,636,398.88 INR $\rightarrow$ Database: ₹719,134,636,398.88 INR (**0.000000% deviation**). |
| **Check 3: 0.001% Holdings Weight Allocation Root Cause** | **PASS** | Mathematically proven: Extraction JSON float weights sum to **exactly 100.000000%**. PostgreSQL column is `DECIMAL(6,3)` (3 decimal places). The sum of 217 values rounded to 3 decimals accumulates $+0.001\%$, yielding $100.001\%$. |
| **Check 4: Cash & NCA Entries Reconciliation** | **PASS** | All 4 synthetic instruments (`SYN-RBI-REV-REPO`, `SYN-TREPS-MKT`, `SYN-CASHMARGINDE`, `SYN-NET-RECEIVABLES`) reconciled with exact Excel row mappings. |
| **Check 5: Summary Rows Exclusion** | **PASS** | Excel row 264 ("Others") and row 268 ("Total Net Assets") were strictly excluded from extraction and database insertion. |
| **Check 6: Backup Table Count Discrepancy (6 vs 7)** | **PASS** | Resolved: The dump contains **7 tables** (`_prisma_migrations` + 6 application domain tables). The initial restore script reported the 6 application tables; the forensic script counted all 7 public base tables. |
| **Check 7: Backup Schema & DDL Completeness** | **PASS** | All 7 tables, 6 sequences, 2 triggers, 22 indexes, 8 constraints, and 5 foreign keys match live database DDL 100%. |
| **Check 8: Zero-Row State of `metadata_audit_logs`** | **PASS** | Confirmed: `COPY public.metadata_audit_logs ... FROM stdin;\.` contains exactly 0 rows, matching the pre-import baseline. |
| **Check 9: Prompt 1 Acceptance** | **PASS** | Prompt 1 results are mathematically sound, referentially integral, and safely accepted for Phase 2. |

---

## 2. Issue 1: Holdings Allocation & Mathematical Reconciliation

### 2.1 The Figures
- **Source Excel Total Net Assets (Row 268):** ₹7,191,346.36398879 Lakhs = **₹71,913.4636 Cr** = **₹719,134,636,398.88 INR**
- **Extraction JSON Weight Sum (`calculatedWeightPct`):** **100.000000%**
- **Database Weight Sum (`percentage_of_nav`):** **100.001000%**
- **Database Market Value Sum (`market_value_in_inr`):** **₹719,134,636,398.88 INR**

### 2.2 Forensic Root Cause of the 0.001% Discrepancy
1. **Source Document & Extraction:**
   - In `ICICI Prudential Balanced Advantage Fund.xlsx` (Sheet `BAF`, reporting date `Sep 30,2026`), each instrument's weight is represented by formula `Market Value / Total Net Assets`.
   - In `task24c1e_final_handover/position_level_extraction_217.json`, weights were calculated with floating-point precision (e.g. EMBASSY REIT = `2.79721667985%`, TVS Motor = `6.30648653318%`).
   - The arithmetic sum of all 217 raw floating-point numbers in the extraction JSON is:
     $$\sum_{i=1}^{217} w_{i,\text{json}} = 100.00000000000000\%$$
2. **Database Schema Constraint (`DECIMAL(6,3)`):**
   - In `backend/prisma/schema.prisma` and PostgreSQL table `fund_holdings`:
     ```prisma
     percentageOfNav Decimal @map("percentage_of_nav") @db.Decimal(6, 3)
     ```
   - A `DECIMAL(6, 3)` column stores values to exactly 3 decimal places (scale = 3, e.g. `0.001%` to `999.999%`).
   - When PostgreSQL inserts each floating-point weight, it rounds to the nearest thousandth of a percent ($0.001\%$):
     - TVS Motor: $6.306487\% \rightarrow 6.306\%$ ($-0.000487\%$)
     - ICICI Bank: $4.145337\% \rightarrow 4.145\%$ ($-0.000337\%$)
     - Reliance Industries: $2.535087\% \rightarrow 2.535\%$ ($-0.000087\%$)
     - Mindspace REIT: $0.473561\% \rightarrow 0.474\%$ ($+0.000439\%$)
     - Brookfield REIT: $0.355784\% \rightarrow 0.356\%$ ($+0.000216\%$)
     - Eternal Ltd: $2.183638\% \rightarrow 2.184\%$ ($+0.000362\%$)
3. **Accumulated Rounding Residuals:**
   - Summing 217 numbers, each rounded independently to 3 decimal places, accumulates a residual of $+0.001\%$:
     $$\sum_{i=1}^{217} \text{round}(w_i, 3) = 100.001\%$$
   - This $+0.001\%$ is an unavoidable mathematical characteristic of 3-decimal fixed-point representation.
   - Crucially, the **absolute monetary value** column `market_value_in_inr` (declared as `DECIMAL(18,2)`) suffers zero accumulation error:
     $$\sum_{i=1}^{217} \text{market\_value\_in\_inr} = ₹719,134,636,398.88 \text{ INR (₹71,913.4636 Cr)}$$
     Matching the official AMC Total Net Assets with **₹0.00 error**.

### 2.3 Reconciliation of Cash & NCA Positions
All 4 cash and net current asset positions were verified against their designated Excel rows:

| Excel Row | Instrument Name | Synthetic ISIN Assigned | Market Value (₹ Lakhs) | Market Value (INR) | JSON Weight | DB Stored Weight (`DECIMAL(6,3)`) | Rounding Delta |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **252** | Reverse Repo | `SYN-RBI-REV-REPO` | 49,999.71 | ₹4,999,971,000.00 | 0.695276% | **0.695%** | -0.000276% |
| **262** | TREPS | `SYN-TREPS-MKT` | 210,710.75 | ₹21,071,075,000.00 | 2.930060% | **2.930%** | -0.000060% |
| **265** | Cash Margin - Derivatives | `SYN-CASHMARGINDE` | 20,403.74 | ₹2,040,374,439.64 | 0.283726% | **0.284%** | +0.000274% |
| **267** | Net Current Assets | `SYN-NET-RECEIVABLES`| -10,157.57 | -₹1,015,757,040.76 | -0.141247% | **-0.141%** | +0.000247% |

- **Subtotal Row 264 ("Others", ₹20,403.74 Lakhs):** Excluded from extraction and database (represented by component Row 265).
- **Grand Total Row 268 ("Total Net Assets", ₹7,191,346.36 Lakhs):** Excluded from extraction and database.

---

## 3. Issue 2: Backup Table Count Forensic Reconciliation

### 3.1 Explanation of the 6 vs 7 Table Count
- **Initial Restore Report (Prompt 1):** The test script `backupAndRestoreSafety.cjs` checked the **6 application domain tables**:
  1. `amcs`
  2. `mutual_funds`
  3. `securities`
  4. `fund_holdings`
  5. `batch_sync_logs`
  6. `metadata_audit_logs`
- **Forensic Report (Prompt 1A):** The query inspected `information_schema.tables WHERE table_schema = 'public'`, reporting all **7 base tables**, which includes the Prisma metadata tracking table:
  7. **`_prisma_migrations`**
- **Conclusion:** There is zero discrepancy in the physical backup file or database. The backup contains all 7 tables.

### 3.2 Complete Backup Object Inventory (`mf_tracker_backup_20261118125541.sql`)
Direct stream analysis of the SQL backup file confirmed the exact DDL and object counts:

```sql
CREATE TABLE public._prisma_migrations (...)
CREATE TABLE public.amcs (...)
CREATE TABLE public.batch_sync_logs (...)
CREATE TABLE public.fund_holdings (...)
CREATE TABLE public.metadata_audit_logs (...)
CREATE TABLE public.mutual_funds (...)
CREATE TABLE public.securities (...)
```

- **Tables (7):** `_prisma_migrations`, `amcs`, `batch_sync_logs`, `fund_holdings`, `metadata_audit_logs`, `mutual_funds`, `securities`.
- **Sequences (6):** `amcs_id_seq`, `batch_sync_logs_id_seq`, `fund_holdings_id_seq`, `metadata_audit_logs_id_seq`, `mutual_funds_id_seq`, `securities_id_seq`.
- **Custom Types (1):** `public.AssetType` (`EQUITY`, `DEBT`, `CASH_EQUIVALENT`, `MUTUAL_FUND_UNIT`).
- **Triggers (2):**
  - `trg_protect_metadata_audit_logs_delete` (BEFORE DELETE on `metadata_audit_logs`)
  - `trg_protect_metadata_audit_logs_update` (BEFORE UPDATE on `metadata_audit_logs`)
- **Indexes (22):** All primary key, foreign key, unique, and search indexes.
- **Constraints (8):** Includes `fund_holdings_unique_snapshot` (`UNIQUE (mutual_fund_id, security_id, portfolio_month)`).
- **Foreign Keys (5):**
  - `batch_sync_logs_mutual_fund_id_fkey` $\rightarrow$ `mutual_funds(id)`
  - `fund_holdings_mutual_fund_id_fkey` $\rightarrow$ `mutual_funds(id)`
  - `fund_holdings_security_id_fkey` $\rightarrow$ `securities(id)`
  - `metadata_audit_logs_mutual_fund_id_fkey` $\rightarrow$ `mutual_funds(id)`
  - `mutual_funds_amc_id_fkey` $\rightarrow$ `amcs(id)`

### 3.3 Table-by-Table Row Count Comparison

| Table Name | Backup Content (Pre-Import Baseline) | Live Database (Post-Prompt 1) | Net Delta ($\Delta$) | Audit Verdict |
| :--- | :---: | :---: | :---: | :---: |
| **`_prisma_migrations`** | 4 | 4 | 0 | **PASS** |
| **`amcs`** | 56 | 56 | 0 | **PASS** |
| **`mutual_funds`** | 14,430 | 14,430 | 0 | **PASS** |
| **`securities`** | 3,676 | 3,732 | +56 | **PASS (56 new securities)** |
| **`fund_holdings`** | 105,294 | 105,511 | +217 | **PASS (Scheme 120377 holdings)** |
| **`batch_sync_logs`** | 2,230 | 2,245 | +15 | **PASS (Pilot + health syncs)** |
| **`metadata_audit_logs`** | 0 | 0 | 0 | **PASS (Zero-row state preserved)** |

---

## 4. Final Audit Verdict & Acceptance

1. **Issue 1 (Holdings Allocation):** **RESOLVED & VERIFIED (PASS).** The 0.001% difference is mathematically verified as fixed-point rounding under schema column `percentage_of_nav DECIMAL(6, 3)`. The raw sum is 100.000000% and monetary value is exact to the paisa.
2. **Issue 2 (Backup Table Count):** **RESOLVED & VERIFIED (PASS).** Both the backup and the database contain 7 tables (`_prisma_migrations` + 6 application domain tables). All DDL, triggers, and sequences match.
3. **Acceptance Recommendation:** **PROMPT 1 CAN SAFELY BE ACCEPTED.** The database state is verified, authentic, and ready for Prompt 2.
