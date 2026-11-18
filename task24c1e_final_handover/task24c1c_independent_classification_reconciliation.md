# TASK 24C-1D — INDEPENDENT CLASSIFICATION & RECONCILIATION AUDIT

**Target Scheme:** 120377 — ICICI Prudential Balanced Advantage Fund (Direct Plan - Growth)  
**ISIN:** INF109K012B0  
**Audit Type:** STRICT READ-ONLY FORENSIC RECONCILIATION  
**Timestamp:** 2026-11-16T16:16:29.943Z  
**Audit Status / Verdict:** **PASS** (100% Reconciliation, 0 Review Required)

> [!IMPORTANT]
> **Read-Only Forensic Audit Confirmation**  
> This audit was conducted under strict read-only parameters. No database tables were written to, no application code was altered, no source workbooks were modified, and no synthetic/mock data was ingested. All calculations and semantic classifications were independently executed directly on the authentic statutory Excel disclosure workbook.

---

## 1. Executive Summary & Audit Verdict

| Parameter | Metric / Finding | Status |
| :--- | :--- | :--- |
| **Source Workbook File** | `ICICI Prudential Balanced Advantage Fund.xlsx` | Authentic Statutory Filing |
| **Workbook SHA-256** | `79b93a165bc43fae5992ea7e3147c86d99b2f81d30d073f365ef97c5711825ce` | Verified Byte-for-Byte |
| **Target Worksheet** | `BAF` (Total 366 physical Excel rows) | Target Scheme Confirmed |
| **Disclosed Scheme AUM (G268)** | ₹71,91,346.36 Lakhs (₹71,913.46 Crores) | Exact Anchor Match |
| **Total Positions Extracted** | **217** (213 ISIN securities + 4 atomic cash holdings) | 100% Accounted |
| **Total Reconciled Market Value** | ₹71,91,346.36 Lakhs | Variance: 0.00000000 Lakhs |
| **Total Reconciled Weight** | **100.000000%** | Exact Zero Variance |
| **Duplicate ISINs / Positions** | **0** (All 213 ISINs unique; 4 cash items atomic) | 100% Unique |
| **Unclassified / Ambiguous Positions**| **0** (All 217 positions classified with high confidence) | `REVIEW_REQUIRED: 0` |
| **Concordance with Prior Evidence** | Full Match across all 8 categories with Task 24C-1C evidence | PASS |
| **FINAL AUDIT VERDICT** | **PASS** | **APPROVED** |

---

## 2. Source Discovery & Extraction Methodology

### 2.1 File Identity & Integrity
- **Primary Source Path:** [ICICI Prudential Balanced Advantage Fund.xlsx](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/ICICI%20Prudential%20Balanced%20Advantage%20Fund.xlsx)
- **File Size:** 216,671 bytes
- **SHA-256 Hash:** `79b93a165bc43fae5992ea7e3147c86d99b2f81d30d073f365ef97c5711825ce`
- **Reporting Date:** September 30, 2026
- **Worksheets Present:** `BAF` (Portfolio Holdings, 366 rows), `Derivative` (Futures & Hedging Disclosures, 100 rows)

### 2.2 Independent Semantic Extraction Methodology
In strict compliance with Directive 5 (*"Do NOT use fixed Excel row ranges as the sole basis for instrument classification"*), position extraction and categorization were executed through **content-based semantic analysis** rather than hardcoded row-index bounds:

1. **Physical Excel Row Scanning:** All 366 physical rows of worksheet `BAF` were scanned sequentially preserving row indices.
2. **Atomic Holding Filtering:**
   - **ISIN Securities:** Rows possessing a valid 12-character National Numbering Agency ISIN (format `^[A-Z]{2}[A-Z0-9]{9}[0-9]$`) and a numeric market value in Column G.
   - **Atomic Cash & Liquidity Positions:** Non-ISIN rows before Row 268 that represent genuine atomic cash/collateral holdings (`Reverse Repo`, `TREPS`, `Cash Margin - Derivatives`, and `Net Current Assets`).
3. **Exclusion of Non-Holding Rows (149 rows total):**
   - **Title / Metadata Headers (Rows 1–4):** Fund name, reporting date, column headers.
   - **Section Headers & Subtotals (14 rows):** Non-ISIN rows summing constituent holdings (e.g. Row 5 `Equity & Equity Related Instruments`, Row 6 `Units of REITs`, Row 12 `Listed Stock Exchanges`, Row 116 `CCD`, Row 121 `Debt Instruments`, Row 123 `Listed Debt`, Row 125 `G-Secs`, Row 167 `NCDs`, Row 219 `Securitized Debt`, Row 231 `Money Market`, Row 233 `CDs`, Row 240 `T-Bills`, Row 254 `InvITs`, Row 264 `Others`).
   - **Nil / Unheld Category Rows:** e.g., `Unlisted Equity`, `Commercial Papers`, `Term Deposits`, `Alternative Investment Fund (AIF)`.
   - **Grand Total Row (Row 268):** `Total Net Assets` (₹71,91,346.36 Lakhs / 100.00%). Excluded from atomic holdings to eliminate duplicate counting.
   - **Derivative Notional Contracts (Rows 270–328):** 59 Interest Rate Swaps disclosed at notional values per SEBI rules; hedged/notional contracts are not physical net asset holdings.
   - **Regulatory Notes & Footnotes (Rows 329–366):** Industry disclosures, valuation notes, and Riskometers.

### 2.3 Semantic Classification Rules Across All 8 Categories
Every candidate position was evaluated against multi-factor semantic rules inspecting Issuer Description, ISIN instrument structure, Credit Agency Ratings, Coupon, and Industry sector:

1. **`CASH_AND_EQUIVALENTS` (4 positions):**
   - Non-ISIN operational liquidity, collateral, and working capital positions explicitly designated as `Reverse Repo`, `TREPS`, `Cash Margin - Derivatives`, or `Net Current Assets`.
2. **`REIT_INVIT` (7 positions):**
   - Characterized by Industry/Rating containing `Units of Real Estate Investment Trust (REITs)` or `Units of Infrastructure Investment Trusts (InvITs)`, and ISIN instrument types `25` (REIT units) or `23` (InvIT units).
3. **`SECURITIZED_DEBT` (4 positions):**
   - Characterized by Structured Obligation rating suffix `(SO)` (e.g. `CRISIL AAA(SO)`, `FITCH AAA(SO)`) per Footnote 343, Special Purpose Securitization Trusts (`India Universal Trust`), and ISIN instrument type `15` (Pass Through Certificates).
4. **`MONEY_MARKET` (13 positions):**
   - **Treasury Bills (10 positions):** Descriptions matching `... Days Treasury Bills` (91D, 182D, 364D), sovereign rating `SOV`, and central government T-Bill ISINs (`IN00...Z/Y/X...`).
   - **Certificates of Deposit (3 positions):** Short-term debt issued by scheduled commercial banks rated `A1+` (`CRISIL A1+`, `ICRA A1+`) with CD ISINs (`...16...`).
5. **`SOVEREIGN_DEBT` (40 positions):**
   - Sovereign rating `SOV` on dated Central Government dated securities (`Government Securities`, ISIN `IN00...`) or State Development Loans (`State Government of ...`, ISIN `IN[0-9]{2}...`). Maturity > 1 year.
6. **`CORPORATE_DEBT` (46 positions):**
   - Corporate debentures/bonds issued by corporate entities with corporate credit ratings (`CRISIL AAA`, `ICRA AAA`, `CARE AAA`, `IND AAA`, `CRISIL AA+`, `ICRA A+(CE)`), contractual coupons, and debenture ISINs (`...07...`, `...08...`).
7. **`EQUITY` (103 positions):**
   - 102 listed equity shares with equity ISINs (`...01...`, `...02...`), industry sector designations (e.g. `Automobiles`, `Banks`, `Software`), no coupon, and no debt credit rating.
   - 1 Compulsory Convertible Debenture (Row 117, `Samvardhana Motherson International Ltd. **`, ISIN `INE775A08105`) mandatorily converting to equity; categorized under AMC Equity section with `Auto Components` industry classification.
8. **`OTHER` (0 positions):**
   - Reserved for ambiguous or unclassified instruments. Zero positions fell into this category.

---

## 3. Cash and Total Rows Forensic Verification (Rows 252, 262, 264, 265, 267, 268)

| Excel Row | Label / Instrument | ISIN | Market Value (₹ Lakhs) | Disclosed Weight | Calculated Weight | Forensic Classification | Holding Status |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| **252** | Reverse Repo | *None* | ₹49,999.71 | 0.70% | 0.695276% | Collateralized overnight repo lending | **Atomic Holding** |
| **262** | TREPS | *None* | ₹2,10,710.75 | 2.93% | 2.930060% | Triparty Repo liquidity facility | **Atomic Holding** |
| **264** | Others | *None* | ₹20,403.74 | 0.28% | 0.283726% | Subtotal Category Header | *Excluded Subtotal* |
| **265** | Cash Margin - Derivatives | *None* | ₹20,403.74 | 0.28% | 0.283726% | Clearing house derivative cash margin | **Atomic Holding** |
| **267** | Net Current Assets | *None* | -₹10,157.57 | -0.14% | -0.141247% | Net working capital (accruals/payables) | **Atomic Holding** |
| **268** | Total Net Assets | *None* | ₹71,91,346.36 | 100.00% | 100.000000% | Scheme AUM Grand Total Anchor | *Excluded Grand Total* |

### Critical Observations on Cash Rows:
1. **Row 264 vs Row 265:** Row 264 (`Others`) and Row 265 (`Cash Margin - Derivatives`) have identical market values (₹20,403.74 Lakhs / 0.283726%). Row 264 is the category header and Row 265 is the constituent atomic position. Excluded Row 264 to prevent double-counting.
2. **Row 267 vs Row 268:** Physical Excel Row 267 is Net Current Assets (-₹10,157.57 Lakhs). Physical Excel Row 268 is Total Net Assets (₹71,91,346.36 Lakhs). Row 267 is included exactly once as an atomic holding; Row 268 is excluded from holdings as the grand total anchor.
3. **Total Cash Allocation:** The sum of the 4 atomic cash holdings is exactly **₹2,70,956.63 Lakhs (3.767815%)**.

---

## 4. Eight-Category Reconciliation Table

Independent calculations across all eight categories, including zero-count categories:

| Category | Position Count | Reconciled Market Value (₹ Lakhs) | Calculated Weight (%) | Disclosed Subtotal / Grouping | Duplicate Check | Classification Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **EQUITY** | **103** | ₹51,31,401.91 | **71.355232%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **REIT_INVIT** | **7** | ₹2,86,095.57 | **3.978331%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **SOVEREIGN_DEBT** | **40** | ₹6,58,907.86 | **9.162510%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **CORPORATE_DEBT** | **46** | ₹6,17,393.57 | **8.585229%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **SECURITIZED_DEBT** | **4** | ₹50,617.23 | **0.703863%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **MONEY_MARKET** | **13** | ₹1,75,973.59 | **2.447019%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **CASH_AND_EQUIVALENTS** | **4** | ₹2,70,956.63 | **3.767815%** | Disclosed in BAF | Zero Duplicates | Verified PASS |
| **OTHER** | **0** | ₹0.00 | **0.000000%** | Nil / None | Zero Duplicates | Verified PASS |
| **GRAND TOTAL** | **217** | **₹71,91,346.36** | **100.000000%** | **Scheme AUM (Row 268)** | **Zero Duplicates** | **100% RECONCILED** |

---

## 5. Prior Evidence Comparison (`task24c1c_row267_evidence.json` & `task24c1c_row267_verification.md`)

Every category independently calculated was compared against the evidence recorded in Task 24C-1C:

| Category | Independent Count | Prior Count | Count Diff | Independent MktVal (₹ L) | Prior MktVal (₹ L) | MktVal Diff | Independent Wt (%) | Prior Wt (%) | Concordance Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **EQUITY** | 103 | 103 | 0 | ₹5131401.91 | ₹5131401.91 | ₹0.0000 | 71.355232% | 71.355232% | **FULL CONCORDANCE** |
| **REIT_INVIT** | 7 | 7 | 0 | ₹286095.57 | ₹286095.57 | ₹0.0000 | 3.978331% | 3.978331% | **FULL CONCORDANCE** |
| **SOVEREIGN_DEBT** | 40 | 40 | 0 | ₹658907.86 | ₹658907.86 | ₹0.0000 | 9.162510% | 9.162510% | **FULL CONCORDANCE** |
| **CORPORATE_DEBT** | 46 | 46 | 0 | ₹617393.57 | ₹617393.57 | ₹0.0000 | 8.585229% | 8.585229% | **FULL CONCORDANCE** |
| **SECURITIZED_DEBT** | 4 | 4 | 0 | ₹50617.23 | ₹50617.23 | ₹0.0000 | 0.703863% | 0.703863% | **FULL CONCORDANCE** |
| **MONEY_MARKET** | 13 | 13 | 0 | ₹175973.59 | ₹175973.59 | ₹0.0000 | 2.447019% | 2.447019% | **FULL CONCORDANCE** |
| **CASH_AND_EQUIVALENTS** | 4 | 4 | 0 | ₹270956.63 | ₹270956.63 | ₹0.0000 | 3.767815% | 3.767815% | **FULL CONCORDANCE** |
| **OTHER** | 0 | 0 | 0 | ₹0.00 | ₹0.00 | ₹0.0000 | 0.000000% | 0.000000% | **FULL CONCORDANCE** |

> [!NOTE]
> **Concordance Finding:** There are **zero mismatches** between the independent semantic extraction and the previous Task 24C-1C evidence files. Every category count, market value, and percentage weight matches to full precision.

---

## 6. Disclosed Weights vs Independently Calculated Weights Validation

### 6.1 Individual Weight Precision Check
- **Mathematical Formula:** $\text{Calculated Weight} = (\text{Market Value}_{\text{pos}} / \text{AUM}_{\text{Row 268}}) \times 100$
- **Maximum Deviation Across All Numeric Positions:** **$1.52 \times 10^{-11}\%$**
- **Finding:** In the original statutory Excel workbook, Column H (`% to Nav`) contains floating-point values generated by Excel formulas referencing Cell G268. Disclosed weights are numerically identical to calculated weights to 11 decimal places.

### 6.2 Micro-Holdings Marked with Caret (`^`)
Five positions disclose the text character `^` in Excel Column H rather than a percentage:

| Excel Row | Instrument Name | ISIN | Asset Category | Market Value (₹ Lakhs) | Disclosed Text | Calculated Weight (%) | Statutory Footnote Reference |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **113** | Grasim Industries Ltd. | `INE047A01021` | Verified | ₹326.92 | `^` | **0.004546%** | Row 341: *"^ Value Less than 0.01% of NAV in absolute terms"* |
| **114** | Indian Oil Corporation Ltd. | `INE242A01010` | Verified | ₹76.08 | `^` | **0.001058%** | Row 341: *"^ Value Less than 0.01% of NAV in absolute terms"* |
| **164** | State Government of Uttar Pradesh | `IN3320250126` | Verified | ₹205.05 | `^` | **0.002851%** | Row 341: *"^ Value Less than 0.01% of NAV in absolute terms"* |
| **165** | Government Securities | `IN0020230085` | Verified | ₹121.80 | `^` | **0.001694%** | Row 341: *"^ Value Less than 0.01% of NAV in absolute terms"* |
| **250** | 91 Days Treasury Bills | `IN002026X230` | Verified | ₹296.94 | `^` | **0.004129%** | Row 341: *"^ Value Less than 0.01% of NAV in absolute terms"* |

> [!TIP]
> **Significance of Micro-Holdings:** Each of these 5 positions has a market value below ₹719.13 Lakhs (0.01% of ₹71,91,346.36 Lakhs). Their total value is ₹1,027.61 Lakhs (0.014276% of NAV). The independent calculator assigns their exact mathematical weights, preserving 100.000000% total weight integrity.

---

## 7. Review Required Items & Ambiguity Forensic Analysis

- **Total REVIEW_REQUIRED Items:** **0**
- **Ambiguity Analysis:**
  1. **Samvardhana Motherson International Ltd. CCD (Row 117):** Verified as `EQUITY`. Under Ind AS 32 and SEBI Mutual Fund regulations, Compulsory Convertible Debentures (CCDs) mandatorily convert to ordinary shares and carry equity risk. The AMC disclosed this position under Note 1 / Section 5 *"Equity & Equity Related Instruments"* with an equity industry sector (*"Auto Components"*) rather than a debt credit rating.
  2. **Mindspace Business Parks REIT NCD (Row 194):** Verified as `CORPORATE_DEBT`. Although the issuer name contains "REIT", the instrument is an NCD with ISIN `INE0CCU07215` (security type `07` = debentures), contractual coupon 7.4913%, and credit rating `ICRA AAA`. It is distinct from Mindspace REIT units on Row 8 (`INE0CCU25019`).
  3. **Bamboo Hotels & Global Centre Pvt Ltd (Row 188):** Verified as `CORPORATE_DEBT`. Rated `ICRA A+(CE)` with coupon 10.81%. Per Footnote 343, `(CE)` denotes Credit Enhancement features on corporate debt (not a Securitized Debt PTC).
  4. **India Universal Trust PTCs (Rows 220–223):** Verified as `SECURITIZED_DEBT`. Rated `CRISIL AAA(SO)` and `FITCH AAA(SO)`. Per Footnote 343, `(SO)` denotes Structured Obligations issued by Securitization Trusts.

---

## 8. Complete 217-Position Forensic Inventory

Below is the complete, independent catalog of all 217 positions extracted directly from sheet `BAF`:

| Row | Instrument Description | ISIN | Industry / Rating | Coupon | Market Value (₹ Lakhs) | Disclosed Wt | Calculated Wt (%) | Category | Classification Reason |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 7 | EMBASSY OFFICE PARKS REIT | `INE041025011` | Units of Real Estate Investment Trust (REITs) | - | ₹201157.54 | 2.797217% | 2.797217% | **REIT_INVIT** | Units of Real Estate Investment Trust (REIT) statutory holding |
| 8 | MINDSPACE BUSINESS PARKS REIT | `INE0CCU25019` | Units of Real Estate Investment Trust (REITs) | - | ₹34055.44 | 0.473561% | 0.473561% | **REIT_INVIT** | Units of Real Estate Investment Trust (REIT) statutory holding |
| 9 | Brookfield India Real Estate Trust REIT | `INE0FDU25010` | Units of Real Estate Investment Trust (REITs) | - | ₹25585.66 | 0.355784% | 0.355784% | **REIT_INVIT** | Units of Real Estate Investment Trust (REIT) statutory holding |
| 10 | Nexus Select Trust | `INE0NDH25011` | Units of Real Estate Investment Trust (REITs) | - | ₹4871.05 | 0.067735% | 0.067735% | **REIT_INVIT** | Units of Real Estate Investment Trust (REIT) statutory holding |
| 13 | TVS Motor Company Ltd. | `INE494B01023` | Automobiles | - | ₹453521.29 | 6.306487% | 6.306487% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 14 | ICICI Bank Ltd. | `INE090A01021` | Banks | - | ₹298105.54 | 4.145337% | 4.145337% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 15 | HDFC Bank Ltd. | `INE040A01034` | Banks | - | ₹245149.91 | 3.408957% | 3.408957% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 16 | Reliance Industries Ltd. | `INE002A01018` | Petroleum Products | - | ₹182306.86 | 2.535087% | 2.535087% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 17 | Infosys Ltd. | `INE009A01021` | It - Software | - | ₹162966.44 | 2.266146% | 2.266146% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 18 | Eternal Ltd. | `INE758T01015` | Retailing | - | ₹157033.00 | 2.183638% | 2.183638% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 19 | Axis Bank Ltd. | `INE238A01034` | Banks | - | ₹146454.33 | 2.036536% | 2.036536% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 20 | State Bank Of India | `INE062A01020` | Banks | - | ₹141357.02 | 1.965654% | 1.965654% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 21 | Bharti Airtel Ltd. | `INE397D01024` | Telecom - Services | - | ₹137018.29 | 1.905322% | 1.905322% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 22 | Larsen & Toubro Ltd. | `INE018A01030` | Construction | - | ₹133890.67 | 1.861830% | 1.861830% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 23 | Maruti Suzuki India Ltd. | `INE585B01010` | Automobiles | - | ₹128593.67 | 1.788172% | 1.788172% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 24 | Avenue Supermarts Ltd. | `INE192R01011` | Retailing | - | ₹113929.74 | 1.584262% | 1.584262% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 25 | Kotak Mahindra Bank Ltd. | `INE237A01036` | Banks | - | ₹112770.07 | 1.568136% | 1.568136% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 26 | Interglobe Aviation Ltd. | `INE646L01027` | Transport Services | - | ₹106534.40 | 1.481425% | 1.481425% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 27 | Trent Ltd. | `INE849A01020` | Retailing | - | ₹92049.25 | 1.280000% | 1.280000% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 28 | Britannia Industries Ltd. | `INE216A01030` | Food Products | - | ₹78025.08 | 1.084986% | 1.084986% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 29 | HCL Technologies Ltd. | `INE860A01027` | It - Software | - | ₹77462.64 | 1.077165% | 1.077165% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 30 | Mahindra & Mahindra Ltd. | `INE101A01026` | Automobiles | - | ₹77438.27 | 1.076826% | 1.076826% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 31 | Titan Company Ltd. | `INE280A01028` | Consumer Durables | - | ₹73395.30 | 1.020606% | 1.020606% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 32 | Bajaj Finance Ltd. | `INE296A01032` | Finance | - | ₹71037.94 | 0.987825% | 0.987825% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 33 | TML Commercial Vehicles Ltd. | `INE1TAE01010` | Agricultural, Commercial & Construction Vehicles | - | ₹70346.65 | 0.978213% | 0.978213% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 34 | NTPC Ltd. | `INE733E01010` | Power | - | ₹66050.37 | 0.918470% | 0.918470% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 35 | 360 One Wam Ltd. | `INE466L01038` | Capital Markets | - | ₹59353.61 | 0.825348% | 0.825348% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 36 | Samvardhana Motherson International Ltd. | `INE775A01035` | Auto Components | - | ₹58536.65 | 0.813987% | 0.813987% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 37 | Tata Steel Ltd. | `INE081A01020` | Ferrous Metals | - | ₹58394.18 | 0.812006% | 0.812006% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 38 | Life Insurance Corporation of India | `INE0J1Y01017` | Insurance | - | ₹58135.01 | 0.808402% | 0.808402% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 39 | Apollo Hospitals Enterprise Ltd. | `INE437A01024` | Healthcare Services | - | ₹56917.45 | 0.791471% | 0.791471% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 40 | HDFC Asset Management Company Ltd. | `INE127D01025` | Capital Markets | - | ₹55988.93 | 0.778560% | 0.778560% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 41 | Sun Pharmaceutical Industries Ltd. | `INE044A01036` | Pharmaceuticals & Biotechnology | - | ₹55599.84 | 0.773149% | 0.773149% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 42 | Hindalco Industries Ltd. | `INE038A01020` | Non - Ferrous Metals | - | ₹55195.90 | 0.767532% | 0.767532% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 43 | Shriram Finance Ltd. | `INE721A01047` | Finance | - | ₹52269.02 | 0.726832% | 0.726832% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 44 | Cholamandalam Investment And Finance Company Ltd. | `INE121A01024` | Finance | - | ₹51207.41 | 0.712070% | 0.712070% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 45 | SBI Life Insurance Company Ltd. | `INE123W01016` | Insurance | - | ₹50924.16 | 0.708131% | 0.708131% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 46 | Ultratech Cement Ltd. | `INE481G01011` | Cement & Cement Products | - | ₹49180.83 | 0.683889% | 0.683889% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 47 | Polycab India Ltd. | `INE455K01017` | Industrial Products | - | ₹46096.53 | 0.641000% | 0.641000% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 48 | Sona Blw Precision Forgings Ltd. | `INE073K01018` | Auto Components | - | ₹43476.09 | 0.604561% | 0.604561% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 49 | Hindustan Aeronautics Ltd. | `INE066F01020` | Aerospace & Defense | - | ₹41506.55 | 0.577174% | 0.577174% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 50 | PB Fintech Ltd. | `INE417T01026` | Financial Technology (Fintech) | - | ₹40732.87 | 0.566415% | 0.566415% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 51 | Bajaj Finserv Ltd. | `INE918I01026` | Finance | - | ₹39284.92 | 0.546280% | 0.546280% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 52 | Tech Mahindra Ltd. | `INE669C01036` | It - Software | - | ₹38939.42 | 0.541476% | 0.541476% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 53 | Multi Commodity Exchange Of India Ltd. | `INE745G01043` | Capital Markets | - | ₹38194.04 | 0.531111% | 0.531111% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 54 | Bharat Electronics Ltd. | `INE263A01024` | Aerospace & Defense | - | ₹37916.35 | 0.527250% | 0.527250% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 55 | RR Kabel Ltd. | `INE777K01022` | Industrial Products | - | ₹36806.67 | 0.511819% | 0.511819% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 56 | Adani Ports and Special Economic Zone Ltd. | `INE742F01042` | Transport Infrastructure | - | ₹36308.27 | 0.504888% | 0.504888% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 57 | The Phoenix Mills Ltd. | `INE211B01039` | Realty | - | ₹34854.50 | 0.484673% | 0.484673% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 58 | PI Industries Ltd. | `INE603J01030` | Fertilizers & Agrochemicals | - | ₹34660.09 | 0.481969% | 0.481969% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 59 | CG Power and Industrial Solutions Ltd. | `INE067A01029` | Electrical Equipment | - | ₹34440.29 | 0.478913% | 0.478913% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 60 | Cummins India Ltd. | `INE298A01020` | Industrial Products | - | ₹32857.14 | 0.456898% | 0.456898% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 61 | Tata Consultancy Services Ltd. | `INE467B01029` | It - Software | - | ₹31095.52 | 0.432402% | 0.432402% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 62 | Shadowfax Technologies Ltd | `INE12UN01015` | Transport Services | - | ₹29216.03 | 0.406266% | 0.406266% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 63 | Pidilite Industries Ltd. | `INE318A01026` | Chemicals & Petrochemicals | - | ₹28421.26 | 0.395215% | 0.395215% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 64 | Divi's Laboratories Ltd. | `INE361B01024` | Pharmaceuticals & Biotechnology | - | ₹28146.65 | 0.391396% | 0.391396% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 65 | Cipla Ltd. | `INE059A01026` | Pharmaceuticals & Biotechnology | - | ₹27621.76 | 0.384097% | 0.384097% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 66 | Torrent Pharmaceuticals Ltd. | `INE685A01028` | Pharmaceuticals & Biotechnology | - | ₹25769.28 | 0.358337% | 0.358337% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 67 | Netweb Technologies India | `INE0NT901020` | It - Services | - | ₹25258.23 | 0.351231% | 0.351231% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 68 | Info Edge (India) Ltd. | `INE663F01032` | Retailing | - | ₹25078.22 | 0.348728% | 0.348728% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 69 | Vedanta Aluminium Metal Ltd. | `INE1CDF01017` | Non - Ferrous Metals | - | ₹23299.94 | 0.324000% | 0.324000% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 70 | Bharat Petroleum Corporation Ltd. | `INE029A01011` | Petroleum Products | - | ₹23001.21 | 0.319846% | 0.319846% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 71 | Travel Food Services Ltd | `INE103V01028` | Leisure Services | - | ₹22035.32 | 0.306414% | 0.306414% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 72 | HDFC Life Insurance Company Ltd. | `INE795G01014` | Insurance | - | ₹21929.28 | 0.304940% | 0.304940% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 73 | The Indian Hotels Company Ltd. | `INE053A01029` | Leisure Services | - | ₹21725.57 | 0.302107% | 0.302107% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 74 | Eicher Motors Ltd. | `INE066A01021` | Automobiles | - | ₹21574.34 | 0.300004% | 0.300004% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 75 | Hindustan Petroleum Corporation Ltd. | `INE094A01015` | Petroleum Products | - | ₹20781.34 | 0.288977% | 0.288977% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 76 | FSN E-Commerce Ventures Ltd. | `INE388Y01029` | Retailing | - | ₹18614.21 | 0.258842% | 0.258842% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 77 | IndusInd Bank Ltd. | `INE095A01012` | Banks | - | ₹18134.37 | 0.252169% | 0.252169% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 78 | Pg Electroplast Ltd. | `INE457L01029` | Consumer Durables | - | ₹17997.48 | 0.250266% | 0.250266% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 79 | COFORGE Ltd. | `INE591G01025` | It - Software | - | ₹17945.31 | 0.249540% | 0.249540% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 80 | ICICI Lombard General Insurance Company Ltd. | `INE765G01017` | Insurance | - | ₹17717.88 | 0.246378% | 0.246378% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 81 | Angel One Ltd. | `INE732I01021` | Capital Markets | - | ₹17212.55 | 0.239351% | 0.239351% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 82 | Hindustan Unilever Ltd. | `INE030A01027` | Diversified Fmcg | - | ₹17017.79 | 0.236643% | 0.236643% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 83 | Lenskart Solutions Ltd. | `INE956O01016` | Retailing | - | ₹16885.39 | 0.234802% | 0.234802% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 84 | Indus Towers Ltd. | `INE121J01017` | Telecom - Services | - | ₹16723.84 | 0.232555% | 0.232555% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 85 | Motherson Sumi Wiring India Ltd. | `INE0FS801015` | Auto Components | - | ₹16018.22 | 0.222743% | 0.222743% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 86 | Muthoot Finance Ltd. | `INE414G01012` | Finance | - | ₹15946.51 | 0.221746% | 0.221746% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 87 | Vedanta Ltd. | `INE205A01025` | Diversified Metals | - | ₹14572.46 | 0.202639% | 0.202639% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 88 | Apar Industries Ltd. | `INE372A01015` | Electrical Equipment | - | ₹13590.46 | 0.188984% | 0.188984% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 89 | Canara HSBC Life Insurance Co Ltd | `INE01TY01017` | Insurance | - | ₹12917.47 | 0.179625% | 0.179625% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 90 | Dr. Reddy's Laboratories Ltd. | `INE089A01031` | Pharmaceuticals & Biotechnology | - | ₹12498.50 | 0.173799% | 0.173799% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 91 | SBI Funds Management Ltd. | `INE640G01020` | Capital Markets | - | ₹11648.39 | 0.161978% | 0.161978% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 92 | Jindal Steel Ltd. | `INE749A01030` | Ferrous Metals | - | ₹10504.80 | 0.146076% | 0.146076% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 93 | Ge Vernova T&D India Ltd. | `INE200A01026` | Electrical Equipment | - | ₹10306.69 | 0.143321% | 0.143321% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 94 | ITC Ltd. | `INE154A01025` | Diversified Fmcg | - | ₹10263.19 | 0.142716% | 0.142716% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 95 | Azad Engineering Ltd | `INE02IJ01035` | Electrical Equipment | - | ₹9869.92 | 0.137247% | 0.137247% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 96 | ABB India Ltd. | `INE117A01022` | Electrical Equipment | - | ₹9845.53 | 0.136908% | 0.136908% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 97 | Neuland Laboratories Ltd. | `INE794A01010` | Pharmaceuticals & Biotechnology | - | ₹9681.16 | 0.134622% | 0.134622% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 98 | Atul Ltd. | `INE100A01010` | Chemicals & Petrochemicals | - | ₹9631.50 | 0.133932% | 0.133932% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 99 | Shree Cements Ltd. | `INE070A01015` | Cement & Cement Products | - | ₹9548.02 | 0.132771% | 0.132771% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 100 | Computer Age Management Services Ltd. | `INE596I01020` | Capital Markets | - | ₹8413.11 | 0.116989% | 0.116989% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 101 | Mankind Pharma Ltd. | `INE634S01028` | Pharmaceuticals & Biotechnology | - | ₹7811.86 | 0.108629% | 0.108629% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 102 | Jubilant Foodworks Ltd. | `INE797F01020` | Leisure Services | - | ₹7710.68 | 0.107222% | 0.107222% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 103 | Voltas Ltd. | `INE226A01021` | Consumer Durables | - | ₹6169.83 | 0.085795% | 0.085795% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 104 | NHPC Ltd. | `INE848E01016` | Power | - | ₹5949.21 | 0.082727% | 0.082727% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 105 | JSW Steel Ltd. | `INE019A01038` | Ferrous Metals | - | ₹5448.53 | 0.075765% | 0.075765% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 106 | Asian Paints Ltd. | `INE021A01026` | Consumer Durables | - | ₹5403.54 | 0.075139% | 0.075139% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 107 | Max Financial Services Ltd. | `INE180A01020` | Insurance | - | ₹4857.83 | 0.067551% | 0.067551% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 108 | MAX Healthcare Institute Ltd | `INE027H01010` | Healthcare Services | - | ₹4649.00 | 0.064647% | 0.064647% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 109 | Container Corporation Of India Ltd. | `INE111A01025` | Transport Services | - | ₹4468.65 | 0.062139% | 0.062139% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 110 | National Stock Exchange of India Ltd. | `INE721I01024` | Capital Markets | - | ₹4235.00 | 0.058890% | 0.058890% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 111 | V-Guard Industries Ltd. | `INE951I01027` | Consumer Durables | - | ₹3936.01 | 0.054733% | 0.054733% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 112 | Mphasis Ltd. | `INE356A01018` | It - Software | - | ₹3693.01 | 0.051354% | 0.051354% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 113 | Grasim Industries Ltd. | `INE047A01021` | Cement & Cement Products | - | ₹326.92 | ^ | 0.004546% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 114 | Indian Oil Corporation Ltd. | `INE242A01010` | Petroleum Products | - | ₹76.08 | ^ | 0.001058% | **EQUITY** | Listed ordinary equity share holding in corporate enterprise |
| 117 | Samvardhana Motherson International Ltd. ** | `INE775A08105` | Auto Components | 6.5% | ₹24993.61 | 0.347551% | 0.347551% | **EQUITY** | Compulsory Convertible Debenture (CCD) / Equity-related instrument mandatorily converting to equity; disclosed under AMC Equity section with Auto Components industry sector |
| 126 | Government Securities | `IN0020260025` | SOV | 6.94% | ₹194692.22 | 2.707313% | 2.707313% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 127 | Government Securities | `IN0020250018` | SOV | 6.9% | ₹78491.88 | 1.091477% | 1.091477% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 128 | Government Securities | `IN0020210137` | SOV | 6.45% | ₹58494.98 | 0.813408% | 0.813408% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 129 | Government Securities | `IN0020250075` | SOV | 7.24% | ₹55576.45 | 0.772824% | 0.772824% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 130 | State Government of Uttar Pradesh | `IN3320250092` | SOV | 7.24% | ₹19092.50 | 0.265493% | 0.265493% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 131 | State Government of Madhya Pradesh | `IN2120250138` | SOV | 7.57% | ₹18916.74 | 0.263049% | 0.263049% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 132 | State Government of Rajasthan | `IN2920250171` | SOV | 7.57% | ₹18676.95 | 0.259714% | 0.259714% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 133 | State Government of Madhya Pradesh | `IN2120250120` | SOV | 7.57% | ₹16066.43 | 0.223413% | 0.223413% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 134 | State Government of Rajasthan | `IN2920250213` | SOV | 7.46% | ₹14469.15 | 0.201202% | 0.201202% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 135 | State Government of Maharashtra | `IN2220250301` | SOV | 7.24% | ₹12131.35 | 0.168694% | 0.168694% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 136 | State Government of Rajasthan | `IN2920250338` | SOV | 7.54% | ₹11405.38 | 0.158599% | 0.158599% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 137 | State Government of Rajasthan | `IN2920250296` | SOV | 7.29% | ₹9849.23 | 0.136959% | 0.136959% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 138 | State Government of Rajasthan | `IN2920250221` | SOV | 7.56% | ₹9684.76 | 0.134672% | 0.134672% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 139 | State Government of Himachal pradesh | `IN1720250084` | SOV | 7.56% | ₹9672.60 | 0.134503% | 0.134503% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 140 | State Government of Tamil Nadu | `IN3120250300` | SOV | 7.26% | ₹9652.56 | 0.134225% | 0.134225% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 141 | State Government of Madhya Pradesh | `IN2120250195` | SOV | 7.51% | ₹9521.99 | 0.132409% | 0.132409% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 142 | State Government of Maharashtra | `IN2220240435` | SOV | 7.140000000000001% | ₹9427.37 | 0.131093% | 0.131093% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 143 | State Government of Maharashtra | `IN2220250376` | SOV | 7.25% | ₹9379.21 | 0.130424% | 0.130424% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 144 | State Government of Maharashtra | `IN2220240427` | SOV | 7.12% | ₹9369.74 | 0.130292% | 0.130292% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 145 | Government Securities | `IN0020260082` | SOV | 7.63% | ₹9033.88 | 0.125622% | 0.125622% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 146 | State Government of Telangana | `IN4520250684` | SOV | 7.76% | ₹8698.32 | 0.120955% | 0.120955% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 147 | State Government of Andhra Pradesh | `IN1020250321` | SOV | 7.5% | ₹8646.01 | 0.120228% | 0.120228% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 148 | State Government of Andhra Pradesh | `IN1020250339` | SOV | 7.5% | ₹8635.00 | 0.120075% | 0.120075% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 149 | State Government of Madhya Pradesh | `IN2120250187` | SOV | 7.48% | ₹6886.67 | 0.095763% | 0.095763% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 150 | State Government of Telangana | `IN4520260063` | SOV | 7.53% | ₹6058.78 | 0.084251% | 0.084251% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 151 | State Government of Rajasthan | `IN2920250312` | SOV | 7.24% | ₹5603.12 | 0.077915% | 0.077915% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 152 | State Government of Haryana | `IN1620250135` | SOV | 7.52% | ₹4708.37 | 0.065473% | 0.065473% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 153 | State Government of Telangana | `IN4520250528` | SOV | 7.34% | ₹3944.80 | 0.054855% | 0.054855% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 154 | State Government of Andhra Pradesh | `IN1020250313` | SOV | 7.63% | ₹3626.49 | 0.050429% | 0.050429% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 155 | State Government of Haryana | `IN1620250192` | SOV | 7.44% | ₹2771.39 | 0.038538% | 0.038538% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 156 | State Government of Haryana | `IN1620250184` | SOV | 7.43% | ₹2675.92 | 0.037210% | 0.037210% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 157 | State Government of Karnataka | `IN1920240257` | SOV | 7.13% | ₹2567.10 | 0.035697% | 0.035697% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 158 | State Government of Uttar Pradesh | `IN3320250050` | SOV | 7.12% | ₹2543.95 | 0.035375% | 0.035375% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 159 | State Government of Haryana | `IN1620250325` | SOV | 7.78% | ₹2417.71 | 0.033620% | 0.033620% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 160 | State Government of Odisha | `IN2720250082` | SOV | 7.43% | ₹1516.33 | 0.021085% | 0.021085% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 161 | State Government of West Bengal | `IN3420240241` | SOV | 7.29% | ₹1372.77 | 0.019089% | 0.019089% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 162 | State Government of Maharashtra | `IN2220250319` | SOV | 7.27% | ₹1260.41 | 0.017527% | 0.017527% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 163 | Government Securities | `IN0020200120` | SOV | 6.87% | ₹1042.50 | 0.014497% | 0.014497% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 164 | State Government of Uttar Pradesh | `IN3320250126` | SOV | 7.36% | ₹205.05 | ^ | 0.002851% | **SOVEREIGN_DEBT** | State Development Loan (SDL) sovereign debt security issued by State Government |
| 165 | Government Securities | `IN0020230085` | SOV | 7.18% | ₹121.80 | ^ | 0.001694% | **SOVEREIGN_DEBT** | Central Government sovereign dated security (G-Sec) |
| 168 | Cholamandalam Investment And Finance Company Ltd. ** | `INE121A07SU3` | ICRA AA+ | 8.02% | ₹70023.17 | 0.973714% | 0.973714% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 169 | Muthoot Finance Ltd. ** | `INE414G07KC4` | CRISIL AA+ | 8.45% | ₹50018.70 | 0.695540% | 0.695540% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 170 | Tata Capital Ltd. ** | `INE976I07DE9` | CRISIL AAA | 7.34% | ₹34394.50 | 0.478276% | 0.478276% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 171 | Muthoot Finance Ltd. ** | `INE414G07JX2` | CRISIL AA+ | 8.45% | ₹29684.61 | 0.412782% | 0.412782% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 172 | Small Industries Development Bank Of India. ** | `INE556F08LH9` | CRISIL AAA | 7.7% | ₹24875.48 | 0.345909% | 0.345909% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 173 | Gabriel India Ltd ** | `INE524A08016` | CRISIL AA+ | 8.15% | ₹24828.30 | 0.345252% | 0.345252% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 174 | Bajaj Finance Ltd. | `INE296A07UB9` | CRISIL AAA | 7.7% | ₹24586.90 | 0.341896% | 0.341896% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 175 | Vedanta Ltd. ** | `INE205A08095` | CRISIL AA+ | 8.950000000000001% | ₹20085.26 | 0.279298% | 0.279298% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 176 | ICICI Home Finance Company Ltd. ** | `INE071G07876` | ICRA AAA | 7.29% | ₹20057.82 | 0.278916% | 0.278916% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 177 | NABARD ** | `INE261F08DV4` | CRISIL AAA | 7.62% | ₹19955.26 | 0.277490% | 0.277490% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 178 | Small Industries Development Bank Of India. ** | `INE556F08LF3` | CRISIL AAA | 7.4% | ₹19596.98 | 0.272508% | 0.272508% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 179 | NABARD | `INE261F08EV2` | ICRA AAA | 7.16% | ₹15692.80 | 0.218218% | 0.218218% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 180 | Muthoot Finance Ltd. ** | `INE414G07IR6` | CRISIL AA+ | 8.78% | ₹15029.78 | 0.208998% | 0.208998% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 181 | NABARD | `INE261F08EO7` | CRISIL AAA | 7.48% | ₹14916.78 | 0.207427% | 0.207427% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 182 | Bharti Telecom Ltd. ** | `INE403D08231` | CRISIL AAA | 8.65% | ₹12545.73 | 0.174456% | 0.174456% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 183 | Muthoot Finance Ltd. ** | `INE414G07JB8` | CRISIL AA+ | 8.9% | ₹12534.45 | 0.174299% | 0.174299% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 184 | Adani Enterprises Ltd. ** | `INE423A07476` | ICRA AA- | 8.700000000000001% | ₹12483.84 | 0.173595% | 0.173595% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 185 | Godrej Industries Ltd. ** | `INE233A08204` | CRISIL AA+ | 8.23% | ₹12032.03 | 0.167313% | 0.167313% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 186 | Godrej Industries Ltd. ** | `INE233A08212` | CRISIL AA+ | 8.23% | ₹12026.99 | 0.167243% | 0.167243% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 187 | Small Industries Development Bank Of India. ** | `INE556F08LG1` | CRISIL AAA | 7.29% | ₹11808.53 | 0.164205% | 0.164205% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 188 | Bamboo Hotels & Global Centre (Delhi) Pvt Ltd. ** | `INE755L07015` | ICRA A+(CE) | 10.81% | ₹10032.38 | 0.139506% | 0.139506% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 189 | HDFC Bank Ltd. ( Additional Tier I Bond under Basel III ) ** | `INE040A08419` | CRISIL AA+ | 7.84% | ₹9972.97 | 0.138680% | 0.138680% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 190 | Manappuram Finance Ltd. ** | `INE522D07CL9` | CRISIL AA | 8.6% | ₹9948.39 | 0.138338% | 0.138338% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 191 | Oberoi Realty Ltd. ** | `INE093I07082` | CARE AA+ | 8.05% | ₹9945.65 | 0.138300% | 0.138300% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 192 | NABARD | `INE261F08EU4` | CRISIL AAA | 7.44% | ₹9900.08 | 0.137667% | 0.137667% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 193 | TVS Credit Services Ltd. ** | `INE729N08063` | CRISIL AA+ | 8.85% | ₹8529.17 | 0.118603% | 0.118603% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 194 | MINDSPACE BUSINESS PARKS REIT ** | `INE0CCU07215` | ICRA AAA | 7.491300000000001% | ₹7707.00 | 0.107170% | 0.107170% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 195 | Tyger Capital Private Ltd. ** | `INE01EQ07103` | CRISIL A+ | 10.25% | ₹7485.53 | 0.104091% | 0.104091% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 196 | Tyger Capital Private Ltd. ** | `INE01EQ07095` | CRISIL A+ | 10.25% | ₹7481.03 | 0.104028% | 0.104028% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 197 | Adani Power Ltd. ** | `INE814H07208` | CRISIL AA | 8.2% | ₹7459.91 | 0.103735% | 0.103735% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 198 | Aavas Financiers Ltd. ** | `INE216P07266` | CARE AA | 8.46% | ₹7453.30 | 0.103643% | 0.103643% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 199 | Bharti Telecom Ltd. | `INE403D08272` | CRISIL AAA | 7.35% | ₹7434.00 | 0.103374% | 0.103374% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 200 | Godrej Properties Ltd. ** | `INE484J08089` | ICRA AA+ | 8.4% | ₹5010.90 | 0.069680% | 0.069680% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 201 | Bahadur Chand Investments Pvt. Ltd. ** | `INE087M08126` | ICRA AA+ | 9.25% | ₹5009.47 | 0.069660% | 0.069660% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 202 | Muthoot Finance Ltd. ** | `INE414G07IQ8` | CRISIL AA+ | 8.85% | ₹5008.19 | 0.069642% | 0.069642% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 203 | NABARD | `INE261F08EF5` | ICRA AAA | 7.8% | ₹5005.49 | 0.069604% | 0.069604% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 204 | Bahadur Chand Investments Pvt. Ltd. ** | `INE087M08134` | ICRA AA+ | 9.25% | ₹4992.54 | 0.069424% | 0.069424% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 205 | Rural Electrification Corporation Ltd. ** | `INE020B08EK4` | CRISIL AAA | 7.46% | ₹4980.05 | 0.069251% | 0.069251% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 206 | NABARD ** | `INE261F08EG3` | CRISIL AAA | 7.68% | ₹4977.87 | 0.069220% | 0.069220% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 207 | NABARD ** | `INE261F08EJ7` | ICRA AAA | 7.640000000000001% | ₹4966.72 | 0.069065% | 0.069065% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 208 | Power Finance Corporation Ltd. ** | `INE134E08KL2` | CRISIL AAA | 7.41% | ₹4930.21 | 0.068558% | 0.068558% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 209 | Torrent Power Ltd. ** | `INE813H07432` | CRISIL AA+ | 8.1% | ₹4483.90 | 0.062351% | 0.062351% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 210 | TVS Credit Services Ltd. ** | `INE729N08055` | CRISIL AA+ | 8.85% | ₹2508.45 | 0.034882% | 0.034882% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 211 | Adani Power Ltd. ** | `INE814H07190` | CRISIL AA | 8% | ₹2489.53 | 0.034618% | 0.034618% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 212 | Mankind Pharma Ltd ** | `INE634S07025` | CRISIL AA+ | 7.99% | ₹1500.43 | 0.020864% | 0.020864% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 213 | Torrent Power Ltd. ** | `INE813H07374` | CRISIL AA+ | 8.32% | ₹1002.50 | 0.013940% | 0.013940% | **CORPORATE_DEBT** | Non-Convertible Debenture (NCD) / Corporate Bond with credit agency rating and contractual coupon |
| 220 | India Universal Trust AL2 ** | `INE1CBK15037` | CRISIL AAA(SO) | - | ₹21311.33 | 0.296347% | 0.296347% | **SECURITIZED_DEBT** | Pass Through Certificate (PTC) / Securitized Debt instrument with Structured Obligation rating (SO) |
| 221 | India Universal Trust AL1 ** | `INE16J715035` | FITCH AAA(SO) | - | ₹13952.72 | 0.194021% | 0.194021% | **SECURITIZED_DEBT** | Pass Through Certificate (PTC) / Securitized Debt instrument with Structured Obligation rating (SO) |
| 222 | India Universal Trust AL2 ** | `INE1CBK15029` | CRISIL AAA(SO) | - | ₹12286.63 | 0.170853% | 0.170853% | **SECURITIZED_DEBT** | Pass Through Certificate (PTC) / Securitized Debt instrument with Structured Obligation rating (SO) |
| 223 | India Universal Trust AL1 ** | `INE16J715027` | FITCH AAA(SO) | - | ₹3066.55 | 0.042642% | 0.042642% | **SECURITIZED_DEBT** | Pass Through Certificate (PTC) / Securitized Debt instrument with Structured Obligation rating (SO) |
| 234 | HDFC Bank Ltd. ** | `INE040A16JC3` | CRISIL A1+ | - | ₹29254.98 | 0.406808% | 0.406808% | **MONEY_MARKET** | Short-term Certificate of Deposit (CD) issued by scheduled commercial bank with A1+ rating |
| 235 | Union Bank Of India ** | `INE692A16LN4` | ICRA A1+ | - | ₹24211.68 | 0.336678% | 0.336678% | **MONEY_MARKET** | Short-term Certificate of Deposit (CD) issued by scheduled commercial bank with A1+ rating |
| 236 | Small Industries Development Bank Of India. ** | `INE556F16BV4` | CRISIL A1+ | - | ₹4902.76 | 0.068176% | 0.068176% | **MONEY_MARKET** | Short-term Certificate of Deposit (CD) issued by scheduled commercial bank with A1+ rating |
| 241 | 182 Days Treasury Bills | `IN002026Y022` | SOV | - | ₹29940.00 | 0.416334% | 0.416334% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 242 | 91 Days Treasury Bills | `IN002026X131` | SOV | - | ₹20000.00 | 0.278112% | 0.278112% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 243 | 91 Days Treasury Bills | `IN002026X156` | SOV | - | ₹16566.80 | 0.230371% | 0.230371% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 244 | 91 Days Treasury Bills | `IN002026X248` | SOV | - | ₹14729.11 | 0.204817% | 0.204817% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 245 | 364 Days Treasury Bills | `IN002025Z286` | SOV | - | ₹12487.55 | 0.173647% | 0.173647% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 246 | 364 Days Treasury Bills | `IN002025Z377` | SOV | - | ₹11877.79 | 0.165168% | 0.165168% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 247 | 91 Days Treasury Bills | `IN002026X222` | SOV | - | ₹4359.63 | 0.060623% | 0.060623% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 248 | 364 Days Treasury Bills | `IN002025Z294` | SOV | - | ₹3692.60 | 0.051348% | 0.051348% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 249 | 91 Days Treasury Bills | `IN002026X255` | SOV | - | ₹3653.75 | 0.050808% | 0.050808% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 250 | 91 Days Treasury Bills | `IN002026X230` | SOV | - | ₹296.94 | ^ | 0.004129% | **MONEY_MARKET** | Short-term sovereign Treasury Bill (T-Bill) with maturity <= 364 days |
| 252 | Reverse Repo | *Cash* | - | - | ₹49999.71 | 0.695276% | 0.695276% | **CASH_AND_EQUIVALENTS** | Collateralized overnight reverse repurchase agreement with CCIL / RBI |
| 255 | Altius Telecom Infrastructure Trust | `INE0BWS23018` | Units of Infrastructure Investment Trusts | - | ₹14320.00 | 0.199128% | 0.199128% | **REIT_INVIT** | Units of Infrastructure Investment Trust (InvIT) statutory holding |
| 256 | Indus Infra Trust | `INE0NHL23019` | Units of Infrastructure Investment Trusts | - | ₹5197.87 | 0.072280% | 0.072280% | **REIT_INVIT** | Units of Infrastructure Investment Trust (InvIT) statutory holding |
| 257 | Raajmarg Infra Investment Trust | `INE2PB023011` | Units of Infrastructure Investment Trusts | - | ₹908.01 | 0.012626% | 0.012626% | **REIT_INVIT** | Units of Infrastructure Investment Trust (InvIT) statutory holding |
| 262 | TREPS | *Cash* | - | - | ₹210710.75 | 2.930060% | 2.930060% | **CASH_AND_EQUIVALENTS** | Tri-Party Repo settlement mechanism managed by CCIL (Clearing Corporation of India) |
| 265 | Cash Margin - Derivatives | *Cash* | - | - | ₹20403.74 | 0.283726% | 0.283726% | **CASH_AND_EQUIVALENTS** | Liquid cash margin collateral deposited with clearing corporation for exchange derivative contracts |
| 267 | Net Current Assets | *Cash* | - | - | -₹10,157.57 | -0.141247% | -0.141247% | **CASH_AND_EQUIVALENTS** | Operational working capital balance representing accrued income and receivables less accrued fees and payables |

---

## 9. Final Sign-Off & Verification Checklist

- [x] Primary source is authentic statutory Excel workbook `ICICI Prudential Balanced Advantage Fund.xlsx` (SHA-256: `79b93a165bc43fae5992ea7e3147c86d99b2f81d30d073f365ef97c5711825ce`).
- [x] Classification performed semantically using instrument characteristics without relying on fixed row index bounds.
- [x] All 217 positions accounted for (213 ISIN securities + 4 atomic cash positions).
- [x] Physical Excel Row 267 verified as Net Current Assets; Physical Excel Row 268 verified as Total Net Assets.
- [x] Cash margin (Row 265) included once; subtotal header (Row 264) excluded (zero double-counting).
- [x] All eight categories explicitly reconciled (including zero-count for `OTHER`).
- [x] Total market value matches ₹71,91,346.36 Lakhs with zero variance.
- [x] Total portfolio weight equals 100.000000%.
- [x] Zero duplicate ISINs and zero duplicate positions.
- [x] Zero `REVIEW_REQUIRED` positions.
- [x] Full concordance with prior evidence (`task24c1c_row267_evidence.json` and `task24c1c_row267_verification.md`).
- [x] Audit strictly read-only; no database or project data was modified.

**FINAL VERDICT: PASS**
