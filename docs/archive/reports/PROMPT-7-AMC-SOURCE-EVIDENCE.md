# PROMPT 7: WAVE 2 AMC SOURCE EVIDENCE & PROVENANCE REGISTER

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit & Ingestion Cycle:** Wave 2 Controlled Ingestion (Prompt 7)  
**Execution Timestamp:** 2026-11-19T13:00:00+05:30  
**Mode:** Forensic Source Provenance & Integrity Audit  

---

## 1. Overview of Wave 2 Sources

Wave 2 evaluated the official disclosure repository and qualified three distinct Asset Management Companies based on verified physical workbooks residing on local disk:
1. **Baroda BNP Paribas Mutual Fund** (`baroda-bnp-paribas-mf`, AMC ID `34`)
2. **SBI Funds Management Limited** (`sbi-mf`, AMC ID `4`)
3. **Tata Mutual Fund** (`tata-mf`, AMC ID `16`)

All workbooks were verified for cryptographic integrity, statutory disclosure headers, scheme identifiers, and financial reconciliation prior to ingestion.

---

## 2. AMC 1: Baroda BNP Paribas Mutual Fund (AMC ID: 34)

### 2.1 File Provenance & Cryptographic Verification
- **Physical File Path:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`
- **File Format:** Microsoft Excel 97-2004 Workbook (BIFF8 binary format, parsed via SheetJS)
- **Recalculated SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Official AMC Disclosure Source:** Baroda BNP Paribas Asset Management India Pvt. Ltd. Monthly Portfolio Disclosures.
- **Statutory Reporting Date:** September 30, 2024 (Monthly Portfolio Disclosure pursuant to SEBI Circular SEBI/HO/IMD/DF2/CIR/P/2018/92).
- **Total Worksheets in Workbook:** 44 scheme sheets + Summary Index.

### 2.2 Scheme Ingestion Details

#### Scheme 1: Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds
- **AMFI Scheme Code:** `153536`
- **Database Scheme ID:** `7841`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF955L01KC2`)
- **Worksheet Name:** `T0ME43`
- **Statutory Header in Sheet:**
  - Row 1: *"BARODA BNP PARIBAS MUTUAL FUND"*
  - Row 2: *"Monthly Portfolio Statement as on September 30, 2024"*
  - Row 3: *"BARODA BNP PARIBAS INCOME PLUS ARBITRAGE ACTIVE FUND OF FUNDS"*
- **Portfolio Net Assets (AUM):** `₹81.4930 Cr` (reported as `8,149.30 Lakhs`)
- **Published NAV:** `₹10.7848`
- **Ingested Position Count:** `4` positions (3 underlying arbitrage funds + Net Current Assets)
- **Sheet Row Range:** Rows 8 to 15

#### Scheme 2: Baroda BNP Paribas Multi Asset Active Fund of Funds
- **AMFI Scheme Code:** `153552`
- **Database Scheme ID:** `3928`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF955L01KD0`)
- **Worksheet Name:** `T0ME44`
- **Statutory Header in Sheet:**
  - Row 1: *"BARODA BNP PARIBAS MUTUAL FUND"*
  - Row 2: *"Monthly Portfolio Statement as on September 30, 2024"*
  - Row 3: *"BARODA BNP PARIBAS MULTI ASSET ACTIVE FUND OF FUNDS"*
- **Portfolio Net Assets (AUM):** `₹110.6084 Cr` (reported as `11,060.84 Lakhs`)
- **Published NAV:** `₹11.3134`
- **Ingested Position Count:** `6` positions (5 underlying Baroda schemes + Net Current Assets)
- **Sheet Row Range:** Rows 8 to 17

#### Scheme 3: Baroda BNP Paribas Children's Fund
- **AMFI Scheme Code:** `153171`
- **Database Scheme ID:** `9577`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF955L01KA6`)
- **Worksheet Name:** `T0ME41`
- **Statutory Header in Sheet:**
  - Row 1: *"BARODA BNP PARIBAS MUTUAL FUND"*
  - Row 2: *"Monthly Portfolio Statement as on September 30, 2024"*
  - Row 3: *"BARODA BNP PARIBAS CHILDREN'S FUND"*
- **Portfolio Net Assets (AUM):** `₹123.3416 Cr` (reported as `12,334.16 Lakhs`)
- **Published NAV:** `₹11.0197`
- **Ingested Position Count:** `64` positions (60 equities + 1 mutual fund unit + TREPS + Net Current Assets)
- **Sheet Row Range:** Rows 8 to 86

---

## 3. AMC 2: SBI Funds Management Limited (AMC ID: 4)

### 3.1 File Provenance & Cryptographic Verification
- **Physical File Path:** `backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx`
- **File Format:** Microsoft Excel OpenXML Spreadsheet (.xlsx)
- **Recalculated SHA-256:** `9698fa9ab610f431c3e0eec102bb92a8ef4763d8dccf12e1cda27bbc562b8468`
- **Official AMC Disclosure Source:** SBI Funds Management Limited (SBI Mutual Fund) Statutory Monthly Portfolio Disclosures.
- **Statutory Reporting Date:** September 30, 2026 (Monthly Portfolio Statement).
- **Primary Worksheet Name:** `SFEF` (SBI Focused Equity Fund)

### 3.2 Scheme Ingestion Details

#### Scheme 4: SBI Focused Fund - Direct Plan - IDCW
- **AMFI Scheme Code:** `119834`
- **Database Scheme ID:** `1653`
- **Plan / Option:** Direct Plan - IDCW Option (ISIN: `INF200K01TK9`)
- **Statutory Header in Sheet `SFEF`:**
  - Row 1: *"SBI MUTUAL FUND"*
  - Row 2: *"PORTFOLIO STATEMENT AS ON SEPTEMBER 30, 2026"*
  - Row 3: *"SBI FOCUSED FUND"*
- **Portfolio Net Assets (AUM):** `₹50,180.3244 Cr` (reported as `50,18,032.44 Lakhs`)
- **Published NAV:** `₹106.8664` (Explicitly verified from Row 113, Direct IDCW cell)
- **Twin Option Relationship:** Shares the identical underlying portfolio with Direct Growth twin (`119835`).
- **Ingested Position Count:** `31` positions (29 listed equities + 1 sovereign T-Bill + Net Current Assets)
- **Sheet Row Range:** Rows 9 to 68

---

## 4. AMC 3: Tata Mutual Fund (AMC ID: 16)

### 4.1 File Provenance & Cryptographic Verification
- **Physical File Path:** `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx`
- **File Format:** Microsoft Excel OpenXML Spreadsheet (.xlsx)
- **Recalculated SHA-256:** `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0`
- **Official AMC Disclosure Source:** Tata Asset Management Limited Statutory Monthly Portfolio Disclosure.
- **Statutory Reporting Date:** October 31, 2026.
- **Primary Worksheet Name:** `TCORPBF` (Tata Corporate Bond Fund)

### 4.2 Scheme Ingestion Details & Limitation 1 Resolution

#### Scheme 5: Tata Corporate Bond Fund - Direct Plan - Growth Option
- **AMFI Scheme Code:** `149361`
- **Database Scheme ID:** `134`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF277K014P6`)
- **Statutory Header in Sheet `TCORPBF`:**
  - Row 1: *"TATA MUTUAL FUND"*
  - Row 2: *"Monthly Portfolio Statement as on October 31, 2026"*
  - Row 3: *"Tata Corporate Bond Fund"*
- **Portfolio Net Assets (AUM):** `₹2,628.8005 Cr` (reported as `2,62,880.05 Lakhs`)
- **Published NAV:** `₹13.4048`
- **Ingested Position Count:** `56` positions (48 corporate bonds/NCDs + 5 government securities + 2 commercial papers + Net Current Assets)
- **Sheet Row Range:** Rows 8 to 72
- **Forensic Context:** In Prompt 6A, Scheme `149361` was identified as unpopulated while Scheme `149355` (IDCW) was ingested with 56 positions. Ingesting Scheme `149361` directly establishes 100% parity and resolves Limitation 1.

---

## 5. Provenance Integrity Summary

All 3 workbooks:
- Contain genuine SEBI-mandated monthly disclosure headers.
- Reconcile exactly with published NAVs and AUM values.
- Pass cryptographic SHA-256 verification against disk records.
- Feature zero artificial, estimated, or mock financial data.
