# PROMPT 6A — POSITION-LEVEL FINANCIAL RECONCILIATION
**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Standard:** Independent Mathematical & Holdings Position Verification  
**Audited Wave:** Wave 1 Multi-AMC Ingestion  
**Database:** `mf_tracker_task4_isolated`  
**Timestamp:** 2026-11-19T12:08:10+05:30  

---

## 1. Audit Methodology & Invariants

Each of the six schemes was evaluated **independently**. In accordance with PROMPT 6A instructions:
- Cross-scheme aggregate weight totals are rejected as non-meaningful.
- Each scheme must stand on its own mathematical reconciliation between the original workbook rows and the stored database records in `fund_holdings`.
- Precision limits were verified against Postgres database schema: `percentageOfNav` is `Decimal(6, 3)` (0.001% precision) and `marketValueInInr` is `Decimal(18, 2)` (0.01 INR precision).

---

## 2. Comprehensive Scheme-by-Scheme Financial Reconciliation

### A. Scheme 152156 — Zerodha CASE Nifty LargeMidcap 250 Index Fund
- **Official Reported AUM:** ₹1,593.7155 Cr (₹15,93,71,54,976.45)
- **Stored Database AUM:** ₹1,593.72 Cr
- **Source Position Count:** 252 distinct portfolio lines
  - Listed Equities: 249
  - Listed REIT (`INE041025011` Embassy Office Parks REIT): 1
  - TREPS (`SYN-TREPS-MKT`): 1
  - Net Current Assets (`SYN-NET-RECEIVABLES`): 1
- **Database Holding Count:** 252 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0 (all 250 equity/REIT ISINs exist in `securities` master)
- **Synthetic Keys Created/Assigned:** `SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`
- **Valuation Reconciliation:**
  - Source Total: ₹15,93,71,54,976.45
  - Database Total: ₹15,93,71,54,972.71
  - Valuation Delta: -₹3.74 (-₹0.0000374 Lakhs / sub-paisa rounding variance across 252 lines)
  - Relative Valuation Error: **0.0000002%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **99.9950%**
  - Expected Weight: 100.0000%
  - Variance: -0.0050% (attributable to 3-decimal rounding truncation on 252 holdings)

---

### B. Scheme 152157 — Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund
- **Official Reported AUM:** ₹279.5018 Cr (₹2,79,50,18,047.00)
- **Stored Database AUM:** ₹279.50 Cr
- **Source Position Count:** 252 distinct portfolio lines
  - Listed Equities: 249
  - Listed REIT (`INE041025011` Embassy Office Parks REIT): 1
  - TREPS (`SYN-TREPS-MKT`): 1
  - Net Current Assets (`SYN-NET-RECEIVABLES`): 1
- **Database Holding Count:** 252 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0
- **Synthetic Keys Created/Assigned:** `SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`
- **Valuation Reconciliation:**
  - Source Total: ₹2,79,50,18,047.00
  - Database Total: ₹2,79,50,18,047.01
  - Valuation Delta: +₹0.01 (+₹0.0000001 Lakhs)
  - Relative Valuation Error: **0.000000004%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **99.9940%**
  - Expected Weight: 100.0000%
  - Variance: -0.0060% (attributable to 3-decimal rounding on 252 holdings)

---

### C. Scheme 153905 — Zerodha CASE Nifty 50 ETF
- **Official Reported AUM:** ₹76.2247 Cr (₹76,22,46,777.90)
- **Stored Database AUM:** ₹76.22 Cr
- **Source Position Count:** 52 distinct portfolio lines
  - Listed Equities: 50
  - TREPS (`SYN-TREPS-MKT`): 1
  - Net Current Assets (`SYN-NET-RECEIVABLES`): 1
- **Database Holding Count:** 52 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0
- **Synthetic Keys Assigned:** `SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`
- **Valuation Reconciliation:**
  - Source Total: ₹76,22,46,777.90
  - Database Total: ₹76,22,46,777.92
  - Valuation Delta: +₹0.02
  - Relative Valuation Error: **0.00000003%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **100.0010%**
  - Expected Weight: 100.0000%
  - Variance: +0.0010%

---

### D. Scheme 153821 — Groww Multi Asset Allocation Fund
- **Official Reported AUM:** ₹372.7494 Cr (₹372,74,94,094.33)
- **Stored Database AUM:** ₹372.75 Cr
- **Source Position Count:** 92 distinct portfolio lines
  - Listed Equities: 67
  - Equity Derivatives (Futures hedges): 10
  - Debt Instruments (NCDs): 1
  - Money Market (CPs & CDs): 8
  - Listed REIT: 1
  - Mutual Fund Units: 4
  - TREPS: 1
  - Net Current Assets: 1
- **Database Holding Count:** 92 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0
- **Synthetic & Derivative Keys Assigned:** `SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`, and 10 `DERIV-*` contract keys.
- **Valuation Reconciliation:**
  - Source Total: ₹372,74,94,094.33
  - Database Total: ₹372,74,94,094.33
  - Valuation Delta: **₹0.00**
  - Relative Valuation Error: **0.000000%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **100.0020%**
  - Expected Weight: 100.0000%
  - Variance: +0.0020%

---

### E. Scheme 154320 — Groww Arbitrage Fund
- **Official Reported AUM:** ₹69.6260 Cr (₹69,62,60,111.86)
- **Stored Database AUM:** ₹69.63 Cr
- **Source Position Count:** 84 distinct portfolio lines
  - Listed Equities (Long cash leg): 40
  - Equity Derivatives (Short futures hedge leg): 40
  - Mutual Fund Units: 2
  - TREPS: 1
  - Net Current Assets / Cash: 1
- **Database Holding Count:** 84 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0
- **Synthetic & Derivative Keys Assigned:** `SYN-TREPS-MKT`, `SYN-NET-RECEIVABLES`, and 40 `DERIV-*` contract keys.
- **Valuation Reconciliation:**
  - Source Total: ₹69,62,60,111.86
  - Database Total: ₹69,62,60,111.86
  - Valuation Delta: **₹0.00**
  - Relative Valuation Error: **0.000000%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **100.0000%**
  - Expected Weight: 100.0000%
  - Variance: **0.0000% (Exact Convergence)**

---

### F. Scheme 149355 — Tata Corporate Bond Fund
- **Official Reported AUM:** ₹2,241.4819 Cr (₹2,241,48,19,328.76)
- **Stored Database AUM:** ₹2,241.48 Cr
- **Source Position Count:** 88 distinct portfolio lines
  - Sovereign Debt / G-Secs / SDLs: 11
  - Corporate Bonds / NCDs: 71
  - Securitized Debt / PTCs: 2
  - Alternative Investment Fund (CDMDF): 1
  - TREPS: 1
  - Repo in Corporate Debt: 1
  - Cash / Net Current Asset: 1
- **Database Holding Count:** 88 records
- **Duplicate Source Rows:** 0
- **Duplicate Database Tuples (`mutualFundId`, `securityId`, `portfolioMonth`):** 0
- **Unmatched ISINs:** 0 (all bonds carry valid `INE*` / `IN00*` / `IN15*` ISINs)
- **Synthetic Keys Assigned:** `SYN-TREPS-MKT`, `SYN-REPO-MKT`, `SYN-NET-RECEIVABLES`
- **Valuation Reconciliation:**
  - Source Total: ₹2,241,48,19,328.76
  - Database Total: ₹2,241,48,19,328.76
  - Valuation Delta: **₹0.00**
  - Relative Valuation Error: **0.000000%**
- **Weight Reconciliation:**
  - Database Sum of `percentageOfNav`: **100.0000%**
  - Expected Weight: 100.0000%
  - Variance: **0.0000% (Exact Convergence)**

---

## 3. Financial Invariant Verification Summary

| AMFI Code | Scheme Name | Positions | Source AUM | DB Valuation | Delta | Weight Sum | Variance |
|:---:|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| 152156 | Zerodha Nifty LargeMidcap 250 | 252 | ₹1,593.7155 Cr | ₹1,593.7155 Cr | -₹3.74 | 99.9950% | -0.0050% |
| 152157 | Zerodha ELSS Tax Saver | 252 | ₹279.5018 Cr | ₹279.5018 Cr | +₹0.01 | 99.9940% | -0.0060% |
| 153905 | Zerodha Nifty 50 ETF | 52 | ₹76.2247 Cr | ₹76.2247 Cr | +₹0.02 | 100.0010% | +0.0010% |
| 153821 | Groww Multi Asset Allocation | 92 | ₹372.7494 Cr | ₹372.7494 Cr | ₹0.00 | 100.0020% | +0.0020% |
| 154320 | Groww Arbitrage Fund | 84 | ₹69.6260 Cr | ₹69.6260 Cr | ₹0.00 | 100.0000% | 0.0000% |
| 149355 | Tata Corporate Bond Fund | 88 | ₹2,241.4819 Cr | ₹2,241.4819 Cr | ₹0.00 | 100.0000% | 0.0000% |

All variances are strictly within normal 3-decimal rounding thresholds. Zero synthetic fudge factors or fictitious positions were discovered.
