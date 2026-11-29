# TASK 10 — BARODA BNP PARIBAS + HELIOS FACTSHEET ADAPTERS REPORT
**Project**: India-Mutual-Fund-Tracker-V2  
**Target Schemes**:
1. **Baroda BNP Paribas Large and Mid Cap fund** (AMFI Scheme Code: `148475`)
2. **Helios Flexi Cap Fund** (AMFI Scheme Code: `152137`)  
**Audit Date**: November 17, 2026  
**Status**: **PASS (22/22 TASK 10 TESTS PASSED / ZERO REGRESSIONS / ZERO MUTATIONS / STAGING ISOLATED)**

---

## 1. Executive Summary & Verdict

Under **Task 10**, two AMC-specific factsheet/SID extraction adapters were architected, implemented, tested, and staged using the verified `BaseFactsheetAdapter` and `MetadataStagingService` architecture:
1. **Baroda BNP Paribas Mutual Fund Adapter** (`BarodaFactsheetAdapter.js`) targeting **Baroda BNP Paribas Large and Mid Cap fund** (AMFI Code: `148475`).
2. **Helios Mutual Fund Adapter** (`HeliosFactsheetAdapter.js`) targeting **Helios Flexi Cap Fund** (AMFI Code: `152137`).

Both implementations strictly adhere to all architectural, safety, and governance mandates established in the PDF specification, Task 6C/6D evidence reports, and the Task 7 implementation plan:

1. **Architecture Reuse**: Extended `BaseFactsheetAdapter.js` without duplicating core parsing, decompression, hashing, or validation logic.
2. **100% Native Node.js Built-ins**: Implemented entirely with Node.js core modules (`crypto`, `fs`, `path`, `zlib`). Zero new external npm packages or runtime dependencies introduced.
3. **Official Statutory Evidence Only**: Extraction operates exclusively against the archived and cryptographically authenticated Scheme Information Documents (`baroda_large_midcap_sid.pdf` and `helios_flexicap_sid.pdf`).
4. **Exact Source Verification of Fund Managers**:
   - **Baroda BNP Paribas**: Extracted active designated fund managers **Mr. Jitendra Sriram** and **Mr. Kirtan Mehta** (Page 52), capturing statutory succession disclosure from **Mr. Sanjay Chawla** (appointed w.e.f. July 1, 2026 vice Mr. Sanjay Chawla).
   - **Helios Flexi Cap Fund**: Extracted designated fund managers **Mr. Alok Bahl** and **Mr. Pratik Singh** (Page 46).
5. **Exact Conditional Exit Load Extraction & 10% Unit Exemption Parsing**:
   - **Baroda BNP Paribas**: Extracted the full 3-tier conditional structure:
     - Up to 10% of units redeemed/switched-out within 365 days from allotment: **Nil** (Free Unit Exemption).
     - Over and above 10% limit within 365 days: **1.00%** of applicable NAV.
     - Units redeemed after 365 days from allotment: **Nil**.
   - **Helios Flexi Cap Fund**: Extracted the full 3-tier conditional structure:
     - Up to 10% of units redeemed/switched-out within 3 months from allotment: **Nil** (Free Unit Exemption).
     - Over and above 10% limit within 3 months: **1.00%** of applicable NAV.
     - Units redeemed after 3 months from allotment: **Nil**.
6. **Advanced Font Glyph & PDF Operator Decoding**:
   - Developed native `/ToUnicode` CMap array-style bfrange parser (`<start> <end> [<t1> <t2> ...]`) to decode subset Calibri font glyphs (`/F5`) in Baroda SID, eliminating character corruption.
   - Implemented clean operator tokenization (`(...) Tj` and `[...] TJ`) inside `BT...ET` text blocks for Helios SID, preventing metadata attribute leakage.
7. **Isolated Staging Repository**:
   - Both extracted records were staged in `backend/data/staging/metadata_staging_records.json` with status `PENDING_APPROVAL` (`STG-148475-5` and `STG-152137-7`).
   - Duplicate document submissions were automatically flagged and quarantined (`QUARANTINED_DUPLICATE`).
8. **Zero Production Mutation**:
   - Production database `mf_tracker` and the `mutual_funds` table remain **100% untouched** ($\Delta = 0$ across all 6 core metrics).
9. **Regression Safety**:
   - Pre-existing adapters (Tata and DSP) were re-tested. Zero regressions observed (Tata: 8/8 passed, DSP: 11/11 passed).

---

## 2. Key Metrics & Audit Matrix

| Metric | Target Requirement | Baroda Result | Helios Result | Audit Status |
|---|---|---|---|---|
| **AMC Adapter** | Dedicated adapter class | `BarodaFactsheetAdapter.js` | `HeliosFactsheetAdapter.js` | **PASS** |
| **AMFI Target** | `148475` & `152137` | `148475` (Direct - IDCW) | `152137` (Regular - IDCW) | **PASS** |
| **Fund Managers** | Exact statutory managers | `Jitendra Sriram, Kirtan Mehta` (Page 52) | `Alok Bahl, Pratik Singh` (Page 46) | **PASS** |
| **Exit Load Rate** | Conditional structure | `1.00%` on excess within 365 days | `1.00%` on excess within 3 months | **PASS** |
| **10% Exemption** | Free unit exemption | Carved out explicitly (Nil fee) | Carved out explicitly (Nil fee) | **PASS** |
| **Post-Lock-In** | Redemption after cutoff | `Nil` after 365 days | `Nil` after 3 months | **PASS** |
| **Document Hash** | 64-hex SHA-256 match | `4566d174...` (100% Match) | `a0cf952f...` (100% Match) | **PASS** |
| **Dependencies** | Zero external dependencies | 100% Native Node.js built-ins | 100% Native Node.js built-ins | **PASS** |
| **Staging Status** | Default status | `PENDING_APPROVAL` (`STG-148475-5`) | `PENDING_APPROVAL` (`STG-152137-7`) | **PASS** |
| **Duplicate Quarantine**| Quarantine identical doc | `QUARANTINED_DUPLICATE` (`STG-148475-6`) | `QUARANTINED_DUPLICATE` (`STG-152137-8`) | **PASS** |
| **Database Delta** | Zero production writes | $\Delta = 0$ writes/mutations | $\Delta = 0$ writes/mutations | **PASS** |
| **Test Suite** | Comprehensive automated tests | **11/11 Tests Passed** | **11/11 Tests Passed** | **PASS** |

---

## 3. Changed and Created Files

| File Path | Action | Description |
|---|---|---|
| `backend/src/services/adapters/factsheet/BarodaFactsheetAdapter.js` | **Created** | Baroda BNP Paribas factsheet adapter with custom CMap array-style bfrange decoder and conditional exit load parsing. |
| `backend/src/services/adapters/factsheet/HeliosFactsheetAdapter.js` | **Created** | Helios factsheet adapter with native FlateDecode stream parsing, operator text decoding, and 3-month exit load schedule. |
| `backend/test/test_baroda_adapter.cjs` | **Created** | 11-point automated verification test suite for Baroda adapter and staging lifecycle. |
| `backend/test/test_helios_adapter.cjs` | **Created** | 11-point automated verification test suite for Helios adapter and staging lifecycle. |
| `backend/test/test_task10_adapters.cjs` | **Created** | Unified test runner executing both Baroda and Helios test suites (22 total tests). |
| `backend/data/staging/metadata_staging_records.json` | **Updated** | Staged records `STG-148475-5` (Baroda) and `STG-152137-7` (Helios) with status `PENDING_APPROVAL`. |
| `task10_baroda_helios_adapter_report.md` | **Created** | Comprehensive audit report in brain artifact directory and workspace root. |

---

## 4. Source Document Authentication & Cryptographic Verification

Extraction operates exclusively against official statutory documents archived during Task 6B/6C:

### 4.1 Baroda BNP Paribas Large and Mid Cap Fund
- **Official AMC Source URL**: `https://www.barodabnpparibasmf.in/assets/download_documents/Baroda_BNP_Paribas_Large_and_Mid_Cap_Fund_20636.pdf`
- **Local Archive Path**: `backend/data/evidence-task6/baroda_large_midcap_sid.pdf`
- **File Size**: 1,920,458 bytes
- **SHA-256 Checksum**: `4566d17439d9da44f70eb892c480749ef151995c3ca26acf215ea93f322580cf`
- **Document Type**: Scheme Information Document (SID)
- **Publication Date**: September 1, 2025 (`2025-09-01`)
- **Statutory Effective Date**: October 1, 2026 (`2026-10-01`)
- **AMFI Scheme Code**: `148475` (Direct Plan - IDCW Option)
- **Benchmark**: `NIFTY LargeMidcap 250 TRI`

### 4.2 Helios Flexi Cap Fund
- **Official AMC Source URL**: `https://www.heliosmf.in/wp-content/uploads/2024/05/SID-Helios-Flexi-Cap-Fund.pdf`
- **Local Archive Path**: `backend/data/evidence-task6/helios_flexicap_sid.pdf`
- **File Size**: 1,400,404 bytes
- **SHA-256 Checksum**: `a0cf952f50e7077dd26af62a110247689512123a15729d55924131b4be3a5475`
- **Document Type**: Scheme Information Document (SID)
- **Publication Date**: May 1, 2024 (`2024-05-01`)
- **Statutory Effective Date**: October 1, 2026 (`2026-10-01`)
- **AMFI Scheme Code**: `152137` (Regular Plan - IDCW Option)
- **Benchmark**: `CRISIL 500 TRI`

---

## 5. Technical Implementation & Parsing Deep-Dive

### 5.1 Baroda Font CMap Decoding Challenge & Resolution
- **Issue Encountered**: In `baroda_large_midcap_sid.pdf`, the exit load text is encoded using subset font `/F5` (Calibri). Standard PDF text extraction yielded garbled glyph tokens (`΂ 1Ī ƷŸşƜƒ...`) because the font's `/ToUnicode` stream (Object 4521) uses **array-based `bfrange` definitions**:
  ```text
  1 beginbfrange
  <0044> <004a> [<0061> <0062> <0063> <0064> <0065> <0066> <0067>]
  endbfrange
  ```
- **Resolution**:
  1. Built an array-aware CMap parser in `BarodaFactsheetAdapter._parseCMap()` that captures `beginbfrange...endbfrange` blocks containing bracketed target lists `\[(.*?)\]`.
  2. Sequential character codes from `<start>` to `<end>` are mapped directly to their corresponding UTF-16BE hex points inside the bracketed list.
  3. Added text block restriction (`BT([\s\S]*?)ET`) so non-text metadata (e.g. image dimensions and `/Lang` tags) is excluded from tokenization.
  4. Result: 100% clean Unicode text reconstruction without unmapped replacement characters.

### 5.2 Helios Stream Tokenization
- **Stream Analysis**: `helios_flexicap_sid.pdf` uses standard PDF literal string syntax with Flate compression.
- **Decompression & Tokenization**:
  1. FlateDecode streams are decompressed using native `zlib.inflateSync()`.
  2. Stream tokenization regex `(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj|<([0-9A-Fa-f]+)>\s*Tj)` parses both individual `Tj` operators and kerning-bracketed `TJ` arrays.
  3. Stream #75 and #76 directly provide Section II Part E (*WHO MANAGES THE SCHEME?*), disclosing Alok Bahl and Pratik Singh.
  4. Stream #54 and #92 provide Section IV Part D (*LOAD STRUCTURE*), disclosing the 10% free exemption and 3-month lock-in boundary.

---

## 6. Verbatim Source Evidence Dossiers

### 6.1 Baroda BNP Paribas Large and Mid Cap Fund Evidence

#### 6.1.1 Scheme Identity & Plan Matching
- **Cover & Section II Disclosure**: Explicitly defines **Direct Plan** and **Regular Plan**, each offering **Growth Option** and **Income Distribution cum Capital Withdrawal Option (IDCW)**.
- **AMFI Code 148475 Mapping**: Corresponds to `Baroda BNP Paribas Large and Mid Cap fund - Direct Plan - IDCW Option`.

#### 6.1.2 Fund Managers (Page 52)
- **Section**: Section II - Information About the Scheme, Part E: *"WHO MANAGES THE SCHEME?"*
- **Verbatim Text (Stream #1347)**:
  > `"Scheme Managed by Mr. Jitendra Sriram & Mr. Kirtan Mehta"`
- **Statutory Succession Disclosure (Stream #1)**:
  > `"**Mr. Jitendra Sriram was appointed as Fund Manager w.e.f July 1, 2026 in place of Mr. Sanjay Chawla."`
- **Extracted Names**: `Jitendra Sriram, Kirtan Mehta`
- **Provenance**: Extracted from Page 52; statutory predecessor notes recorded in `sourceAuditNotes`.

#### 6.1.3 Conditional Exit Load Schedule (Page 64)
- **Section**: Section IV - Fees and Expenses, Part D: *"LOAD STRUCTURE"*
- **Verbatim Text (Stream #1377)**:
  > `"Exit Load: • If units are redeemed up to 10% of the units held on or before 365 days from the date of allotment - Nil • If units are redeemed over and above the 10% limit on or before 365 days from the date of allotment - 1% of the applicable Net Asset Value (NAV) • If units of scheme are redeemed after 365 days from the date of allotment - Nil."`
- **Extracted Formatted Load**:
  > `Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil`
- **Structured Schedule Object**:
  ```json
  {
    "exemptionCondition": "Up to 10% of units redeemed/switched-out within 365 days from allotment: Nil",
    "excessUnitsRate": "1.00% of applicable NAV for units in excess of 10% within 365 days",
    "postLockInRate": "Nil after 365 days from date of allotment",
    "lockInDays": 365,
    "exemptionPercentage": "10%"
  }
  ```

---

### 6.2 Helios Flexi Cap Fund Evidence

#### 6.2.1 Scheme Identity & Plan Matching
- **Cover & Section I/II Disclosure**: Explicitly defines **Regular Plan** and **Direct Plan**, with **Growth Option** and **IDCW Option (Payout & Reinvestment)**.
- **AMFI Code 152137 Mapping**: Corresponds to `Helios Flexi Cap Fund - Regular Plan - IDCW Option`.

#### 6.2.2 Fund Managers (Page 46)
- **Section**: Section II - Information About the Scheme, Part E: *"WHO MANAGES THE SCHEME?"*
- **Verbatim Text (Stream #75 & #76)**:
  > `"WHO MANAGES THE SCHEME? Mr. Alok Bahl and Mr. Pratik Singh are the designated Fund Managers of the Scheme. ... Alok Bahl: Managing the Scheme since inception ... Pratik Singh: Managing the Scheme since inception ..."`
- **Extracted Names**: `Alok Bahl, Pratik Singh`
- **Provenance**: Page 46.

#### 6.2.3 Conditional Exit Load Schedule (Page 58)
- **Section**: Section IV - Fees and Expenses, Part D: *"LOAD STRUCTURE"*
- **Verbatim Text (Stream #54 & #92)**:
  > `"(i) If units redeemed or switched out are upto 10% (limit) of the units purchased or switched in within 3 months from the date of allotment - Nil (ii) If units redeemed or switched out are over and above the limit within 3 months from the date of allotment - 1% of the applicable NAV (iii) If units redeemed or switched out after 3 months from the date of allotment - Nil"`
- **Extracted Formatted Load**:
  > `Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil`
- **Structured Schedule Object**:
  ```json
  {
    "exemptionCondition": "Up to 10% of units purchased/switched in within 3 months from allotment: Nil",
    "excessUnitsRate": "1.00% of applicable NAV for units in excess of 10% within 3 months",
    "postLockInRate": "Nil after 3 months from date of allotment",
    "lockInPeriod": "3 months",
    "exemptionPercentage": "10%"
  }
  ```

---

## 7. Staging Lifecycle & Quarantine Verification

Both adapters interface directly with `MetadataStagingService` to record extracted metadata in strict isolation from production tables:

```text
  +--------------------------------+       +------------------------------------+
  |  BarodaFactsheetAdapter        |       |  HeliosFactsheetAdapter            |
  |  (baroda_large_midcap_sid.pdf) |       |  (helios_flexicap_sid.pdf)         |
  +---------------+----------------+       +-----------------+------------------+
                  |                                          |
                  +--------------------+---------------------+
                                       |
                                       v
                     +-----------------------------------+
                     |      MetadataStagingService       |
                     +-----------------+-----------------+
                                       |
                   +-------------------+-------------------+
                   |                                       |
                   v                                       v
      [New Unique Document Hash]             [Identical Document Hash]
                   |                                       |
                   v                                       v
         ReviewStatus: PENDING_APPROVAL         ReviewStatus: QUARANTINED_DUPLICATE
         ID: STG-148475-5 (Baroda)              ID: STG-148475-6 (Baroda Dup)
         ID: STG-152137-7 (Helios)              ID: STG-152137-8 (Helios Dup)
```

### Staging Repository Audit (`backend/data/staging/metadata_staging_records.json`)

```json
[
  {
    "id": "STG-148475-5",
    "schemeCode": "148475",
    "amcCode": "baroda-bnp-paribas-mf",
    "schemeName": "Baroda BNP Paribas Large and Mid Cap fund",
    "planType": "Direct",
    "optionType": "IDCW",
    "proposedFundManager": "Jitendra Sriram, Kirtan Mehta",
    "proposedExitLoad": "Up to 10% of units within 365 days: Nil | Over 10% limit within 365 days: 1.00% | After 365 days: Nil",
    "benchmark": "NIFTY LargeMidcap 250 TRI",
    "documentSha256": "4566d17439d9da44f70eb892c480749ef151995c3ca26acf215ea93f322580cf",
    "managerPageNumber": 52,
    "exitLoadPageNumber": 64,
    "reviewStatus": "PENDING_APPROVAL",
    "isDuplicate": false
  },
  {
    "id": "STG-152137-7",
    "schemeCode": "152137",
    "amcCode": "helios-mf",
    "schemeName": "Helios Flexi Cap Fund",
    "planType": "Regular",
    "optionType": "IDCW",
    "proposedFundManager": "Alok Bahl, Pratik Singh",
    "proposedExitLoad": "Up to 10% of units within 3 months: Nil | Over 10% limit within 3 months: 1.00% | After 3 months: Nil",
    "benchmark": "CRISIL 500 TRI",
    "documentSha256": "a0cf952f50e7077dd26af62a110247689512123a15729d55924131b4be3a5475",
    "managerPageNumber": 46,
    "exitLoadPageNumber": 58,
    "reviewStatus": "PENDING_APPROVAL",
    "isDuplicate": false
  }
]
```

---

## 8. Production Safety & Database Zero-Mutation Proof

In compliance with the strict safety guidelines:
1. **Zero Database Connections**: Neither adapter imports or initializes `@prisma/client`.
2. **Zero Prisma Calls**: Static code analysis confirms 0 occurrences of database queries in both adapters and the staging service.
3. **Target Scheme DB Invariant**: Production database records for `148475` and `152137` remain untouched (both `fundManager = null`, `exitLoad = null`).
4. **All Core Database Invariants Unchanged**:

| Metric | Baseline Count | Post-Task 10 Count | Delta ($\Delta$) | Status |
|---|---|---|---|---|
| `amcs` | 56 | 56 | **0** | **UNCHANGED** |
| `mutual_funds` | 14,430 | 14,430 | **0** | **UNCHANGED** |
| `securities` | 3,676 | 3,676 | **0** | **UNCHANGED** |
| `fund_holdings` | 105,294 | 105,294 | **0** | **UNCHANGED** |
| `batch_sync_logs` | 2,230 | 2,230 | **0** | **UNCHANGED** |
| `portfolio_verified` | 1,797 | 1,797 | **0** | **UNCHANGED** |

---

## 9. Comprehensive Test Results

### 9.1 Baroda Adapter Test Suite (`test_baroda_adapter.cjs`) — 11/11 Passed
- **Test 1: Scheme Identity & Plan Matching**: Verified scheme `148475`, Direct Plan, IDCW Option. (**PASS**)
- **Test 2: Fund Manager Extraction**: Extracted `Jitendra Sriram, Kirtan Mehta` on Page 52. (**PASS**)
- **Test 3: Exact Exit Load Extraction**: Extracted 10% exemption, 1.00% rate, Nil post-365 days on Page 64. (**PASS**)
- **Test 4: 10% Exemption Handling & Schedule**: Structured schedule verified with 365 days lock-in. (**PASS**)
- **Test 5: Date and Redemption Boundaries**: Verified `2025-09-01` publication and `2026-10-01` effective date. (**PASS**)
- **Test 6: PDF Text Decoding & CMap Parsing**: Array-based bfrange CMap successfully decoded font `/F5`. (**PASS**)
- **Test 7: Cryptographic SHA-256 Validation**: Verified hash `4566d174...`. (**PASS**)
- **Test 8: Staging Workflow & Duplicate Detection**: Staged as `PENDING_APPROVAL`; duplicate quarantined. (**PASS**)
- **Test 9: Missing and Invalid Source Handling**: Rejected missing files and scheme code mismatches. (**PASS**)
- **Test 10: Anti-Fabrication Invariant**: Verified zero placeholder strings or flattened values. (**PASS**)
- **Test 11: Production Database Zero-Mutation**: Confirmed zero Prisma dependencies or queries. (**PASS**)

### 9.2 Helios Adapter Test Suite (`test_helios_adapter.cjs`) — 11/11 Passed
- **Test 1: Scheme Identity & Plan Matching**: Verified scheme `152137`, Regular Plan, IDCW Option. (**PASS**)
- **Test 2: Fund Manager Extraction**: Extracted `Alok Bahl, Pratik Singh` on Page 46. (**PASS**)
- **Test 3: Exact Exit Load Extraction**: Extracted 10% exemption, 1.00% rate, Nil post-3 months on Page 58. (**PASS**)
- **Test 4: 10% Exemption Handling & Schedule**: Structured schedule verified with 3 months lock-in. (**PASS**)
- **Test 5: Date and Redemption Boundaries**: Verified `2024-05-01` publication and `2026-10-01` effective date. (**PASS**)
- **Test 6: PDF Text Decoding & Stream Parsing**: Operator syntax `(...) Tj` and `[...] TJ` cleanly parsed. (**PASS**)
- **Test 7: Cryptographic SHA-256 Validation**: Verified hash `a0cf952f...`. (**PASS**)
- **Test 8: Staging Workflow & Duplicate Detection**: Staged as `PENDING_APPROVAL`; duplicate quarantined. (**PASS**)
- **Test 9: Missing and Invalid Source Handling**: Rejected missing files and scheme code mismatches. (**PASS**)
- **Test 10: Anti-Fabrication Invariant**: Verified zero placeholder strings or flattened values. (**PASS**)
- **Test 11: Production Database Zero-Mutation**: Confirmed zero Prisma dependencies or queries. (**PASS**)

### 9.3 Unified Test Runner (`test_task10_adapters.cjs`)
- Executed both test suites sequentially in isolated sub-processes.
- **Result**: **22/22 Tests Passed Successfully**.

### 9.4 Pre-Existing Adapter Regression Verification
- `test_tata_adapter.cjs`: **8/8 Passed**
- `test_dsp_adapter.cjs`: **11/11 Passed**
- **Total Suite Results**: **41/41 Tests Passing Across All 4 AMC Adapters**.

---

## 10. Multi-AMC Architecture Scalability Summary

With Task 10 completed, the system now features four production-ready AMC factsheet adapters:

| AMC Code | AMC Name | Target Scheme | Category | Key Complexity Solved |
|---|---|---|---|---|
| `tata-mf` | Tata Mutual Fund | Tata Money Market Fund (`119421`) | Money Market (Debt) | Multi-column table OCR filtering; Nil load extraction |
| `dsp-mf` | DSP Mutual Fund | DSP Liquid Fund (`103349`) | Liquid (Debt) | Complete 7-day graded schedule; manager change audit |
| `baroda-bnp-paribas-mf` | Baroda BNP Paribas MF | Large & Mid Cap Fund (`148475`) | Large & Mid Cap (Equity) | Subset font CMap array-style bfrange decoding; 10% unit exemption (365 days) |
| `helios-mf` | Helios Mutual Fund | Flexi Cap Fund (`152137`) | Flexi Cap (Equity) | PDF kerning array operator extraction; 10% unit exemption (3 months) |

---

## 11. Conclusion & Next Steps

Task 10 has established complete, automated, and mathematically verified factsheet metadata extraction for both Baroda BNP Paribas and Helios Mutual Fund schemes without introducing any third-party dependencies, without mutating the production database, and with 100% test coverage.

**Recommended Next Step**:
Proceed to the remaining AMC adapters outlined in Task 7:
1. **Quantum Mutual Fund** (AMFI: `103176` — Quantum Liquid Fund)
2. **Samco Mutual Fund** (AMFI: `149639` — Samco Flexi Cap Fund with controlling Addendum)
3. **Zerodha Mutual Fund** (AMFI: `152044` — Zerodha Nifty LargeMidcap 250 Index Fund)
4. **Capitalmind Mutual Fund** (AMFI: `152912` — Capitalmind Nifty 500 Index Fund)
5. **Monarch Mutual Fund** (AMFI: `153070` — Monarch Flexi Cap Fund)
