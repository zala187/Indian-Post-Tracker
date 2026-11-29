# PROMPT 6A — SCHEME IDENTITY AND SOURCE AUDIT
**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Standard:** Read-Only Source Provenance & Scheme Identity Verification  
**Audited Wave:** Wave 1 Multi-AMC Ingestion  
**Timestamp:** 2026-11-19T12:08:10+05:30  

---

## 1. Scheme Identity & Master Registry Audit

Each of the six schemes was verified against the database records (`mutual_funds`), AMFI scheme code registries, and the official source workbooks.

### Scheme 1: Zerodha CASE Nifty LargeMidcap 250 Index Fund
- **AMFI Scheme Code:** `152156` (Database ID: `7753`)
- **Primary ISIN:** `INF0R8F01018`
- **AMC Name & ID:** Zerodha CASE Mutual Fund (`zerodha-case-mf`, AMC ID `49`)
- **Category:** Index Funds - Equity Funds
- **Plan & Option:** Direct Plan — Growth Option
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (252 holdings)
- **Official Disclosure Source:** `49_zerodha_largemid250_2026_10.xlsx`
  - Target Sheet: `ZN250`
  - Disclosure Header: Row 0: `ZERODHA CASE MUTUAL FUND (FORMERLY KNOWN AS ZERODHA MUTUAL FUND)`; Row 1: `MONTHLY PORTFOLIO STATEMENT OF ZERODHA CASE NIFTY LARGE MIDCAP 250 INDEX FUND FOR OCTOBER 2026`
  - Portfolio Month: `2026-10-31`
  - Source Row Range: Rows 7 to 255 (Equities), Row 293 (REIT), Row 297 (TREPS), Row 301 (Net Current Assets)
  - Ingested Positions: 252
  - Batch Sync Log: ID `2274` | Status: `SUCCESS` | Records: 252 | Execution Time: 294ms
- **Official AMC Disclosure Portal:** `https://www.zerodhafundhouse.com/statutory-disclosures`

---

### Scheme 2: Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund
- **AMFI Scheme Code:** `152157` (Database ID: `7751`)
- **Primary ISIN:** `INF0R8F01026`
- **AMC Name & ID:** Zerodha CASE Mutual Fund (`zerodha-case-mf`, AMC ID `49`)
- **Category:** Index Funds - Equity Funds
- **Plan & Option:** Direct Plan — Growth Option
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (252 holdings)
- **Official Disclosure Source:** `49_zerodha_elss_2026_10.xlsx`
  - Target Sheet: `ZELSS`
  - Disclosure Header: Row 0: `ZERODHA CASE MUTUAL FUND (FORMERLY KNOWN AS ZERODHA MUTUAL FUND)`; Row 1: `MONTHLY PORTFOLIO STATEMENT OF ZERODHA CASE ELSS TAX SAVER NIFTY LARGE MIDCAP 250 INDEX FUND FOR OCTOBER 2026`
  - Portfolio Month: `2026-10-31`
  - Source Row Range: Rows 7 to 255 (Equities), Row 293 (REIT), Row 297 (TREPS), Row 301 (Net Current Assets)
  - Ingested Positions: 252
  - Batch Sync Log: ID `2275` | Status: `SUCCESS` | Records: 252 | Execution Time: 227ms
- **Official AMC Disclosure Portal:** `https://www.zerodhafundhouse.com/statutory-disclosures`

---

### Scheme 3: Zerodha CASE Nifty 50 ETF
- **AMFI Scheme Code:** `153905` (Database ID: `3834`)
- **Primary ISIN:** `INF0R8F01166`
- **AMC Name & ID:** Zerodha CASE Mutual Fund (`zerodha-case-mf`, AMC ID `49`)
- **Category:** Exchange Traded Funds (ETFs)
- **Plan & Option:** Direct Plan — Growth Option
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (52 holdings)
- **Official Disclosure Source:** `49_zerodha_nifty50etf_2026_10.xlsx`
  - Target Sheet: `ZEN50`
  - Disclosure Header: Row 0: `ZERODHA CASE MUTUAL FUND (FORMERLY KNOWN AS ZERODHA MUTUAL FUND)`; Row 1: `MONTHLY PORTFOLIO STATEMENT OF ZERODHA CASE NIFTY 50 ETF OCTOBER 2026`
  - Portfolio Month: `2026-10-31`
  - Source Row Range: Rows 7 to 56 (Equities), Row 94 (TREPS), Row 98 (Net Current Assets)
  - Ingested Positions: 52
  - Batch Sync Log: ID `2276` | Status: `SUCCESS` | Records: 52 | Execution Time: 54ms
- **Official AMC Disclosure Portal:** `https://www.zerodhafundhouse.com/statutory-disclosures`

---

### Scheme 4: Groww Multi Asset Allocation Fund
- **AMFI Scheme Code:** `153821` (Database ID: `5145`)
- **Primary ISIN:** `INF666M01MA9`
- **AMC Name & ID:** Groww Mutual Fund (`groww-mf`, AMC ID `41`)
- **Category:** Hybrid Schemes - Multi Asset Allocation
- **Plan & Option:** Direct Plan — Growth Option
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (92 holdings)
- **Official Disclosure Source:** `78_groww_monthly_portfolio_2024_09.xlsx`
  - Target Sheet: `IB49`
  - Disclosure Header: Row 0: `["MA", "IB49-Groww Multi Asset Allocation Fund"]`; Row 1: `Portfolio as on 30-SEP-2026`
  - Portfolio Month: `2026-09-30`
  - Source Row Range: Rows 5 to 71 (Equities), Rows 78 to 87 (Derivatives), Row 93 (Debt), Rows 105 to 114 (CPs/CDs), Row 119 (REIT), Rows 123 to 126 (MF Units), Row 129 (TREPS), Row 133 (NCA)
  - Ingested Positions: 92
  - Batch Sync Log: ID `2277` | Status: `SUCCESS` | Records: 92 | Execution Time: 96ms
- **Official AMC Disclosure Portal:** `https://growwmf.in/downloads/monthly-portfolio`

---

### Scheme 5: Groww Arbitrage Fund
- **AMFI Scheme Code:** `154320` (Database ID: `4853`)
- **Primary ISIN:** `INF666M01ON8`
- **AMC Name & ID:** Groww Mutual Fund (`groww-mf`, AMC ID `41`)
- **Category:** Hybrid Schemes - Arbitrage Fund
- **Plan & Option:** Direct Plan — Growth Option
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (84 holdings)
- **Official Disclosure Source:** `78_groww_monthly_portfolio_2024_09.xlsx`
  - Target Sheet: `IB67`
  - Disclosure Header: Row 0: `["AR", "IB67-Groww Arbitrage Fund"]`; Row 1: `Portfolio as on 30-SEP-2026`
  - Portfolio Month: `2026-09-30`
  - Source Row Range: Rows 5 to 44 (Equities), Rows 51 to 91 (Derivatives), Rows 109 to 110 (MF Units), Row 113 (TREPS), Row 117 (NCA)
  - Ingested Positions: 84
  - Batch Sync Log: ID `2278` | Status: `SUCCESS` | Records: 84 | Execution Time: 88ms
- **Official AMC Disclosure Portal:** `https://growwmf.in/downloads/monthly-portfolio`

---

### Scheme 6: Tata Corporate Bond Fund
- **AMFI Scheme Code:** `149355` (Database ID: `137`)
- **Primary ISIN:** `INF277KA1232`
- **AMC Name & ID:** Tata Mutual Fund (`tata-mf`, AMC ID `16`)
- **Category:** Debt Scheme - Corporate Bond Fund
- **Plan & Option:** Direct Plan — **IDCW Option (Periodic IDCW)**
  - *Limitation Note:* The summary report labeled scheme `149355` as "Direct - Growth". Database record inspection confirms `planType = 'Direct'` and `optionType = 'IDCW'`. Direct Growth corresponds to AMFI scheme code `149361` (`INF277KA1224`). In Indian mutual fund accounting, the underlying portfolio is identical across options, but the plan option label was imprecise.
- **Portfolio Status Progression:**
  - Before Wave 1: `PORTFOLIO_UNAVAILABLE` (0 holdings)
  - After Wave 1: `PORTFOLIO_VERIFIED` (88 holdings)
- **Official Disclosure Source:** `71_tata_all_schemes_2024_09.xlsx`
  - Target Sheet: `TCORPBF`
  - Disclosure Header: Row 0: `TATA CORPORATE BOND FUND (The scheme has 1 segregated portfolio which was created under Tata Medium Term Fund )`; Row 2: `Tata Corporate Bond Fund`; Row 19: `as on 30/09/24`; Row 137: `NAV AS ON 30-SEP-24: RS.11.867 (DIRECT - GROWTH)`
  - Portfolio Month: `2024-09-30`
  - Source Row Range: Rows 25 to 35 (Sovereign Debt), Rows 38 to 109 (Corporate Bonds), Rows 111 to 112 (Securitized Debt), Row 115 (AIF CDMDF), Row 117 (TREPS), Row 118 (Repo), Row 120 (CASH / NET CURRENT ASSET)
  - Ingested Positions: 88
  - Batch Sync Log: ID `2279` | Status: `SUCCESS` | Records: 88 | Execution Time: 97ms
- **Official AMC Disclosure Portal:** `https://www.tatamutualfund.com/downloads/portfolio-disclosures`

---

## 2. Critical Historical-Date Review: Tata Scheme 149355

### A. Investigation of Disclosure Date
The ingested portfolio for Tata Corporate Bond Fund (`149355`) carries a reporting date of **2024-09-30** (September 30, 2024).

An exhaustive search across the entire workspace identified an additional, newer Tata master disclosure workbook:
- **File Location:** `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx`
- **File Size:** 1,794,020 bytes
- **SHA-256:** `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0`
- **Total Worksheets:** 72 sheets
- **Contains `TCORPBF` Sheet:** YES
- **Header in Sheet `TCORPBF`:** Row 19: `Portfolio as on 31-10-26` (October 31, 2026)

### B. Forensic Distinction: Historical vs. Current Coverage
1. The ingested workbook `71_tata_all_schemes_2024_09.xlsx` was utilized by the Wave 1 script because it was staged in `backend/data/verified-disclosures/`.
2. The portfolio ingested into `mf_tracker_task4_isolated` for Scheme `149355` is **100% genuine, authentic, and verified** as of **September 30, 2024**.
3. However, because October 2026 disclosure data exists in the project workspace, Scheme `149355` must strictly be classified as **Historical Portfolio Coverage (2024-09-30)**, and not conflated with current October 2026 portfolio coverage.
4. For Wave 2 or subsequent updates, the October 2026 workbook `tata_all_schemes_2026_10.xlsx` can be promoted to upgrade the scheme snapshot to 2026-10-31.
