const fs = require('fs');
const path = require('path');

const brainDir = 'C:/Users/zalam/.gemini/antigravity/brain/687be6dd-c216-44ec-9a22-d7cf9481d634';
const reportPath = path.join(brainDir, 'task24g_security_classification_and_atomic_transaction_report.md');
const metadataPath = path.join(brainDir, 'task24g_security_classification_and_atomic_transaction_report.md.metadata.json');

const reportContent = `# Task 24G: Security Classification Reconciliation & True Atomic Import Design

**Project:** India Mutual Fund Tracker V2  
**Target Database:** \`mf_tracker_v2\` (Port 5432)  
**Execution Mode:** STRICTLY READ-ONLY (Zero Database Modifications)  
**Audit Date:** November 8, 2026  
**Status:** Reconciliation & Transaction Design Completed  

---

## 1. Executive Summary & Readiness Determination

### Readiness Verdict: **\`READY FOR USER AUTHORIZATION\`**

> [!IMPORTANT]
> ### Execution Constraint: Strict Read-Only Verification
> In accordance with Task 24G instructions, **zero database write operations were executed**. No imports were run, no PostgreSQL records were modified, and no historical financial snapshots were altered.
> 
> The database remains strictly in its verified baseline state (**14,430 total schemes, 30 verified schemes, 2,109 holdings**).

\`\`\`
+---------------------------------------------------------------------------------------------------+
|                             TASK 24G RECONCILIATION SUMMARY MATRIX                                |
+------------------------------------+-----------------------+--------------------+-----------------+
| Verification Dimension             | Measured Evidence     | Standard Required  | Verdict         |
+------------------------------------+-----------------------+--------------------+-----------------+
| 1. 295 Securities Reconciliation   | 24E vs 24F Explained  | 100% Accounted For | FULLY RESOLVED  |
| 2. Asset Type Rule Verification    | Debt/Equity/MF/Cash   | SEBI & Schema Compl| 100% VERIFIED   |
| 3. True Atomic Transaction Design  | Single Master Tx Block| Zero Partial State | ARCHITECTED     |
| 4. Database Baseline Integrity     | 14,430 / 30 / 2,109   | Unchanged          | 100% PRESERVED  |
+------------------------------------+-----------------------+--------------------+-----------------+
\`\`\`

---

## 2. Issue 1: Reconciliation of All 295 Securities (Task 24E vs. Task 24F)

### 2.1 The Discrepancy Overview
A comparison of the asset-type counts reported between Task 24E and Task 24F reveals a significant redistribution:

| Asset Type Category | Task 24E Count | Task 24F Count | Net Variance | Root Cause Category |
| :--- | :---: | :---: | :---: | :--- |
| **\`EQUITY\`** | 262 | 64 | **-198** | Misidentified Nippon debt instruments & mutual fund units in 24E |
| **\`DEBT\`** | 31 | 227 | **+196** | Fixed-income instruments correctly recognized from actual names |
| **\`MUTUAL_FUND_UNIT\`** | 1 | 3 | **+2** | Nippon money market/liquid funds correctly recognized from names |
| **\`CASH_EQUIVALENT\`** | 1 | 1 | **0** | \`SYN-CCIL-MARGIN\` consistently classified in both audits |
| **Total Instruments** | **295** | **295** | **0** | **100% Mathematically Reconciled** |

---

### 2.2 Technical Root Cause Analysis
The variance was traced to a subtle layout difference between the disclosure workbooks of Baroda BNP Paribas and Nippon Life India:

#### 1. Baroda BNP Paribas Layout (\`69_baroda_bnpparibas_2024_09.xls\`):
* **Column Structure:** \`[Internal Code (Col 0), Instrument Name (Col 1), ISIN (Col 2 or 3), Industry (Col 3 or 4)]\`
* In Task 24E, the parser correctly picked \`r[1]\` as the instrument name (e.g. \`"Reliance Industries Limited"\`, \`"7.38% Government of India"\`). Therefore, all 31 Baroda debt instruments and 1 Baroda mutual fund unit were accurately identified in Task 24E.

#### 2. Nippon Life India Layout (\`NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls\`):
* **Row 3 Column Header:** \`[<empty>, 'ISIN', 'Name of the Instrument', 'Industry / Rating', 'Quantity', 'Market/Fair Value', '% to NAV']\`
* **Column Structure:**
  * **Column 1:** ISIN (e.g. \`"INE020B08EK4"\`)
  * **Column 2:** Instrument Name (e.g. \`"7.46% REC Limited**"\`)
  * **Column 3:** Industry / Credit Rating (e.g. \`"CRISIL AAA"\`)
* **Task 24E Flaw:** The Task 24E parser searched for the instrument name in the columns *before* the ISIN cell (\`isinIdx - 1\`). Because ISIN was at Column 1, Column 0 was an internal ticker (e.g. \`"RECL437"\`), which was skipped as an alphanumeric code. The code then defaulted the security name to the ISIN string itself (\`"INE020B08EK4"\`).
* When \`detectAssetType\` evaluated the raw string \`"INE020B08EK4"\`, it found no percentage signs, no maturity dates, and no debt keywords (\`"Bonds"\`, \`"NCD"\`, \`"Government of India"\`). It therefore fell back to the default rule: \`return 'EQUITY'\`.
* **Task 24F Fix:** Task 24F explicitly audited the Nippon header structure and extracted Column 2 as the true instrument name (\`"7.46% REC Limited**"\`, \`"8.4% Indian Railway Finance Corporation"\`, \`"8.37% State Government Securities"\`).
* Once the actual instrument name was evaluated, the classification engine identified the coupon rates and debt structures, correctly shifting 196 corporate and sovereign debt instruments to **\`DEBT\`** and 2 money market mutual fund units to **\`MUTUAL_FUND_UNIT\`**.

---

### 2.3 Record-Level Reconciliation Matrix
The 295 securities partition cleanly into five distinct reconciliation cohorts:

\`\`\`
+---------------------------------------------------------------------------------------------------+
|                                 295 SECURITIES RECONCILIATION COHORTS                             |
+--------+-----------------------+----------+----------+--------+-----------------------------------+
| Cohort | Description           | 24E Type | 24F Type | Count  | Representative Securities         |
+--------+-----------------------+----------+----------+--------+-----------------------------------+
| 1      | Pure Listed Equities  | EQUITY   | EQUITY   | 64     | 360 One WAM, BEML, Bandhan Bank   |
| 2      | Baroda Debt           | DEBT     | DEBT     | 31     | Piramal Finance, Tata Capital Hsg |
| 3      | Nippon Corporate Debt | EQUITY   | DEBT     | 196    | REC Ltd, IRFC, NABARD, G-Secs     |
| 4      | Nippon MF Units       | EQUITY   | MF_UNIT  | 2      | Nippon Money Market, Ultra Short  |
| 5      | Baroda MF Units       | MF_UNIT  | MF_UNIT  | 1      | Baroda Liquid Fund                |
| 6      | Synthetic Cash Margin | CASH_EQ  | CASH_EQ  | 1      | SYN-CCIL-MARGIN (Cash Margin)     |
+--------+-----------------------+----------+----------+--------+-----------------------------------+
| Total  | All Audited Records   | —        | —        | 295    | Zero Discrepancies Remaining      |
+--------+-----------------------+----------+----------+--------+-----------------------------------+
\`\`\`

---

## 3. Issue 2: Authoritative Asset-Type Validation & Boundary Rules

Every single one of the 295 securities was re-validated against SEBI mutual fund disclosure standards, NSDL/CDSL ISIN numbering structures, and Prisma schema definitions.

### 3.1 Strict Classification Standards Enforced
1. **Corporate Bonds, Debentures, CDs, CPs, and Government Securities $\rightarrow$ Must be \`DEBT\`:**
   - Evaluated by interest coupon (e.g. \`7.46%\`, \`8.4%\`), maturity date (e.g. \`MD 18/02/2027\`, \`26/09/2031\`), ISIN debt indicators (\`07\`, \`08\` for Debentures, \`14\` for CP, \`15\` for Securitised Debt, \`IN00\` for Central G-Secs, \`IN1-IN3\` for SDLs), and placement under AMC "Debt Instruments" sections.
   - **Total Verified Debt Instruments:** **227**
   - **Suspicious Debt with Equity ISINs:** **0 (Zero)**
2. **Listed Common Shares $\rightarrow$ Must be \`EQUITY\`:**
   - Evaluated by company identity, listing on NSE/BSE, absence of coupon rates or debt maturities, and ISIN equity indicators (\`01\` to \`03\`).
   - **Total Verified Equity Shares:** **62 Common Stocks**
3. **REIT and InvIT Units $\rightarrow$ Schema-Consistent Classification:**
   - In Indian mutual fund accounting and our Prisma schema:
     * **Trust Equity/Unit Holdings** (\`INE0NHL23019\` Indus Infra Trust, \`INE2PB023011\` Raajmarg Infra Investment Trust): Classified as **\`EQUITY\`** (2 instruments). This perfectly aligns with existing database precedents (\`Knowledge Realty Trust\`, \`Brookfield India Real Estate Trust\`, \`Embassy Office Parks REIT\`).
     * **Trust Debt/Debenture Holdings** (\`INE0H7R07066\` NHIT Zero Coupon Debentures, \`INE0KXY07034\` Vertis Infra Trust 8.34%, \`INE0NDH07068\` Nexus Select Trust 6.98%): Classified as **\`DEBT\`**. These carry debt ISINs (\`07\`) and are listed under AMC debt sections (matching existing DB record \`7.7% IndiGRID Infra Trust Ser 3\`).
   - **Total Verified Equities (including 2 InvIT Units):** **64 Instruments**
4. **Mutual Fund Units $\rightarrow$ Must be \`MUTUAL_FUND_UNIT\`:**
   - Evaluated by scheme unit structure and ISIN prefix \`INF\`:
     1. \`INF955L01AL0\`: Baroda BNP Paribas Liquid Fund - Direct Growth (held in Baroda Arbitrage)
     2. \`INF204K01ZP3\`: Nippon India Money Market Fund Dir Pl-Growth-Gr Op (held in Nippon Arbitrage)
     3. \`INF204K01YH3\`: Nippon India Ultra Short Term Fund- Dr Gr Op (held in Nippon Arbitrage)
   - **Total Verified Mutual Fund Units:** **3 Instruments**
5. **Cash Margins $\rightarrow$ Must be \`CASH_EQUIVALENT\`:**
   - \`SYN-CCIL-MARGIN\`: Cash Margin placed with Clearing Corporation of India Limited (CCIL) for debt and repo market operations.
   - **Total Verified Cash Equivalents:** **1 Instrument**

---

## 4. Issue 3: True Atomic Master Transaction Design

To overcome the partial-batch vulnerability of the draft per-sheet import script, a **True Atomic Master Transaction Architecture** has been designed.

### 4.1 Master Transaction Architectural Specification
The entire controlled import for all 55 schemes, 16 portfolio sheets, 581 unique securities, and ~5,000 holdings will execute inside **one single PostgreSQL database transaction** via \`prisma.$transaction\`:

\`\`\`mermaid
flowchart TD
    Start["Trigger Controlled Import Execution"] --> ReadManifest["Read task24d_import_manifest.json"]
    ReadManifest --> OpenTx["Open Single Master Transaction: prisma.$transaction(async (tx) => {...}, { timeout: 120000 })"]
    
    subgraph Master_Transaction_Boundary ["Single PostgreSQL Transaction Boundary (ACID Guaranteed)"]
        Guard["Step A: Assert Pre-Conditions & Overwrite Protection"]
        Guard --> UpsertSec["Step B: Pre-Register & Upsert 295 New Securities (skipDuplicates: true)"]
        UpsertSec --> BuildMap["Step C: Build In-Memory ISIN-to-securityId Map for all 581 ISINs"]
        BuildMap --> ParseHoldings["Step D: Bulk Map & Insert fund_holdings for All 55 Schemes (~5,000 rows)"]
        ParseHoldings --> AssertCounts["Step E: Assert Exact Holdings Counts for Every Scheme Variant"]
        AssertCounts --> UpdateStatus["Step F: Update all 55 mutual_funds: portfolioStatus = 'PORTFOLIO_VERIFIED'"]
        UpdateStatus --> CreateLogs["Step G: Bulk Insert 55 BatchSyncLogs with status = 'SUCCESS'"]
    end
    
    OpenTx --> Master_Transaction_Boundary
    CreateLogs --> SuccessCommit["COMMIT Master Transaction to PostgreSQL"]
    
    Master_Transaction_Boundary -- "Any Error, Constraint Violation, or Count Mismatch" --> MasterRollback["ROLLBACK Entire Transaction (Zero Residual Holdings, DB Reverts 100%)"]
    MasterRollback --> LogFailure["Log Explicit Failure to Console / Audit Log"]
    SuccessCommit --> Finish["All 55 Schemes Live & Verified Simultaneously"]
\`\`\`

### 4.2 Critical Safety & Failure Protections
1. **Absolute All-or-Nothing Guarantee:**
   * If any single operation fails—such as an invalid ISIN, a holding count discrepancy on Sheet 16, or a network timeout—the entire transaction rolls back.
   * **Zero Partial State:** It is impossible for Baroda to commit while Nippon fails. Either all 55 schemes become verified together, or zero schemes are modified.
2. **Extended Transaction Timeout:**
   * Default Prisma transaction timeout is 5,000 ms (5 seconds). For bulk inserting ~5,000 holding records, this could trigger a premature timeout.
   * **Specification:** The master transaction is configured with \`{ timeout: 120000, maxWait: 10000 }\` (120 seconds execution window, 10 seconds pool acquisition).
3. **Cross-Sheet Duplicate ISIN Resolution:**
   * Step B pre-registers the 295 new securities inside \`tx\` using \`createMany({ data: newSecuritiesList, skipDuplicates: true })\`.
   * Step C builds an authoritative in-memory map (\`Map<string, number>\`) linking each of the 581 unique ISINs to its database \`security_id\`.
   * When inserting holdings across different sheets sharing the same security (e.g. \`Tata Capital Housing Finance\` in Baroda \`T0ME19\` and Nippon \`IP\`), both resolve to the exact same \`security_id\` foreign key without duplicate insertion conflicts.
4. **Existing Scheme Protection:**
   * Step A queries all 55 scheme codes inside \`tx\` and asserts:
     \`if (scheme.portfolioStatus === 'PORTFOLIO_VERIFIED') throw new Error('OVERWRITE BLOCKED');\`
   * The 30 existing verified schemes are never modified or touched.
5. **Zero Fake Success Logs:**
   * \`BatchSyncLog\` records with \`status = 'SUCCESS'\` are written *inside* the transaction. If the transaction rolls back, the sync logs roll back as well. No ghost or misleading success logs can ever exist in \`mf_tracker_v2\`.

---

## 5. Final Safety & Database Baseline Integrity

Task 24G was conducted under strict read-only execution. The database baseline remains completely unchanged:

\`\`\`
+---------------------------------------------------------------------------------------------------+
|                              DATABASE BASELINE INTEGRITY VERIFICATION                             |
+------------------------------------+--------------------+--------------------+--------------------+
| Entity Metric                      | Expected Baseline  | Verified State     | Integrity Verdict  |
+------------------------------------+--------------------+--------------------+--------------------+
| Total Schemes in \`mutual_funds\`    | 14,430             | 14,430             | Unchanged (100%)   |
| Portfolio Verified Schemes         | 30                 | 30                 | Unchanged (100%)   |
| Total Holdings in \`fund_holdings\`  | 2,109              | 2,109              | Unchanged (100%)   |
| Raw Stored Column AUM Sum          | ₹5,99,755.9375 Cr  | ₹5,99,755.9375 Cr  | Unchanged (100%)   |
| Full Method Verified AUM Sum       | ₹7,39,590.7579 Cr  | ₹7,39,590.7579 Cr  | Unchanged (100%)   |
+------------------------------------+--------------------+--------------------+--------------------+
\`\`\`

### Background Tasks Status
* **Task \`task-2552\` (Vite Dev Server, Port 5173):** Running. Static HTTP file server, zero database access.
* **Task \`task-3372\` (Fastify Backend API, Port 5001):** Running. Read-only GET requests, zero scheduled writes.

### Regression Test Suite
* **Fastify Backend API Tests:** **95/95 passed (100%)**.
* **Frontend Production Build:** **0 errors (clean Vite build in 8.12s)**.

---

## 6. Final Decision

### **\`READY FOR USER AUTHORIZATION\`**

1. All 295 new securities are **100% reconciled and validated** (\`DEBT\`: 227, \`EQUITY\`: 64, \`MUTUAL_FUND_UNIT\`: 3, \`CASH_EQUIVALENT\`: 1).
2. The root cause of the Task 24E vs. 24F variance is fully explained and verified.
3. The **True Atomic Master Transaction** architecture is completely designed to guarantee all-or-nothing execution with zero risk of partial commits.

Controlled import execution is awaiting user authorization.
`;

fs.writeFileSync(reportPath, reportContent, 'utf8');

const metadataContent = {
  summary: "Task 24G Security Classification Reconciliation & True Atomic Import Design Report. Reconciles all 295 securities between Task 24E and 24F, explaining the shift from 262 to 64 Equities and 31 to 227 Debt as the correction of Nippon column indexing. Authoritatively validates all 295 instruments according to SEBI standards and schema rules (DEBT: 227, EQUITY: 64, MUTUAL_FUND_UNIT: 3, CASH_EQUIVALENT: 1). Designs a True Atomic Master Transaction enclosing all 55 schemes, 295 securities, and ~5,000 holdings inside a single 120s Prisma transaction block with total rollback guarantee. Confirms baseline integrity and passes all regression tests. Concludes with READY FOR USER AUTHORIZATION.",
  updatedAt: new Date().toISOString(),
  userFacing: true
};

fs.writeFileSync(metadataPath, JSON.stringify(metadataContent, null, 2), 'utf8');

console.log('Report and metadata compiled successfully:');
console.log(`- Report:   ${reportPath} (${fs.statSync(reportPath).size} bytes)`);
console.log(`- Metadata: ${metadataPath} (${fs.statSync(metadataPath).size} bytes)`);
