# Complete Project Fund & AMC Inventory Report

**Target Database:** `mf_tracker_v2`  
**Generated At:** 2026-11-09T17:12:43.497Z  
**Audit Mode:** STRICT READ-ONLY (Live Database Inspection)  

---

## 1. Executive Summary & Core Metrics

| Metric | Count | SQL Validation Status |
| :--- | :---: | :--- |
| **Total Schemes / Funds in Database** | **14,430** | Verified via `SELECT COUNT(*) FROM mutual_funds;` |
| **Total Unique AMCs** | **56** | Verified via `SELECT COUNT(*) FROM amcs;` |
| **Schemes with Verified Portfolio Holdings** | **60** | Matches exactly 60 distinct funds in `fund_holdings` |
| **Schemes without Verified Holdings (PORTFOLIO_UNAVAILABLE)** | **14,370** | Authentic master records awaiting AMC disclosures |
| **Total Authentic Security Holding Records** | **4,188** | Verified via `SELECT COUNT(*) FROM fund_holdings;` |
| **Total Schemes with AUM Available** | **60** | All 60 verified funds have disclosed AUM |
| **Total Schemes with AUM Missing (NULL)** | **14,370** | Unverified schemes remain NULL (zero fabrication) |
| **Total Schemes with TER Available** | **16** | Official statutory expense ratios |
| **Total Schemes with TER Missing (NULL)** | **14,414** | Preserved as NULL per strict anti-fabrication rules |
| **Total Schemes with Latest NAV Available** | **14,430** | 100.0% coverage from authentic AMFI daily NAV feed |
| **Total Schemes with Latest NAV Missing** | **0** | Exactly 0 missing |
| **Sum of All AMC-Wise Fund Counts** | **14,430** | **EXACT MATCH** (14430 == 14430) |

---

## 2. Actual SQL Queries Used

All metrics were extracted directly from `mf_tracker_v2` using these exact SQL queries:

```sql
-- 1. Database Name Verification
SELECT current_database();

-- 2. Total Schemes / Funds
SELECT COUNT(*)::int AS total_funds FROM mutual_funds;

-- 3. Total AMCs
SELECT COUNT(*)::int AS total_amcs FROM amcs;

-- 4. AMC-Wise Fund & Verified Portfolio Breakdown
SELECT 
  a.id AS amc_id, 
  a.code AS amc_code, 
  a.name AS amc_name, 
  COUNT(m.id)::int AS fund_count,
  COUNT(CASE WHEN m.portfolio_status = 'PORTFOLIO_VERIFIED' THEN 1 END)::int AS verified_count,
  COUNT(CASE WHEN m.portfolio_status != 'PORTFOLIO_VERIFIED' THEN 1 END)::int AS unverified_count,
  COALESCE(ROUND(SUM(m.aum_crores), 4), 0)::numeric AS total_verified_aum_cr
FROM amcs a
LEFT JOIN mutual_funds m ON a.id = m.amc_id
GROUP BY a.id, a.code, a.name
ORDER BY fund_count DESC, a.name ASC;

-- 5. Portfolio Verification Status Distribution
SELECT portfolio_status, COUNT(*)::int AS count 
FROM mutual_funds 
GROUP BY portfolio_status 
ORDER BY count DESC;

-- 6. AUM Availability Distribution
SELECT 
  COUNT(CASE WHEN aum_crores IS NOT NULL THEN 1 END)::int AS aum_available,
  COUNT(CASE WHEN aum_crores IS NULL THEN 1 END)::int AS aum_missing
FROM mutual_funds;

-- 7. Total Expense Ratio (TER) Availability Distribution
SELECT 
  COUNT(CASE WHEN expense_ratio IS NOT NULL THEN 1 END)::int AS ter_available,
  COUNT(CASE WHEN expense_ratio IS NULL THEN 1 END)::int AS ter_missing
FROM mutual_funds;

-- 8. Latest NAV Availability Distribution
SELECT 
  COUNT(CASE WHEN latest_nav IS NOT NULL THEN 1 END)::int AS nav_available,
  COUNT(CASE WHEN latest_nav IS NULL THEN 1 END)::int AS nav_missing
FROM mutual_funds;

-- 9. AMFI Master Status Distribution
SELECT amfi_status, COUNT(*)::int AS count 
FROM mutual_funds 
GROUP BY amfi_status;
```

---

## 3. Complete AMC-Wise Fund Inventory (All 56 AMCs)

Sorted by highest fund count first. Every single AMC in the database is listed below:

| # | AMC Name | AMC Slug Code | Total Funds | Verified Portfolios | Unverified Schemes | Disclosed AUM (₹ Cr) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | **ICICI Prudential Mutual Fund** | `icici-prudential-mf` | 2,511 | 0 | 2,511 | — |
| 2 | **Nippon Life India Asset Management Limited** | `nippon-mf` | 1,870 | 23 | 1,847 | ₹3,76,316.28 |
| 3 | **UTI Mutual Fund** | `uti-mf` | 1,373 | 0 | 1,373 | — |
| 4 | **Kotak Mahindra Asset Management Company Limited** | `kotak-mf` | 943 | 0 | 943 | — |
| 5 | **HDFC Asset Management Company Limited** | `hdfc-mf` | 579 | 2 | 577 | ₹1,39,150.01 |
| 6 | **SBI Funds Management Limited** | `sbi-mf` | 494 | 3 | 491 | ₹1,43,051.53 |
| 7 | **Bandhan Mutual Fund** | `bandhan-mf` | 435 | 0 | 435 | — |
| 8 | **Aditya Birla Sun Life Mutual Fund** | `aditya-birla-sun-life-mf` | 421 | 0 | 421 | — |
| 9 | **Tata Mutual Fund** | `tata-mf` | 407 | 0 | 407 | — |
| 10 | **Axis Mutual Fund** | `axis-mf` | 397 | 0 | 397 | — |
| 11 | **DSP Mutual Fund** | `dsp-mf` | 361 | 0 | 361 | — |
| 12 | **Franklin Templeton Mutual Fund** | `franklin-templeton-mf` | 321 | 0 | 321 | — |
| 13 | **Edelweiss Mutual Fund** | `edelweiss-mf` | 312 | 0 | 312 | — |
| 14 | **Mirae Asset Investment Managers (India) Pvt. Ltd.** | `mirae-mf` | 284 | 0 | 284 | — |
| 15 | **HSBC Mutual Fund** | `hsbc-mf` | 282 | 0 | 282 | — |
| 16 | **Sundaram Mutual Fund** | `sundaram-mf` | 277 | 0 | 277 | — |
| 17 | **Baroda BNP Paribas Mutual Fund** | `baroda-bnp-paribas-mf` | 255 | 19 | 236 | ₹27,224.54 |
| 18 | **Invesco Mutual Fund** | `invesco-mf` | 249 | 0 | 249 | — |
| 19 | **LIC Mutual Fund** | `lic-mf` | 220 | 0 | 220 | — |
| 20 | **Motilal Oswal Mutual Fund** | `motilal-oswal-mf` | 220 | 1 | 219 | ₹8,031.84 |
| 21 | **Groww Mutual Fund** | `groww-mf` | 217 | 6 | 211 | ₹894.80 |
| 22 | **PGIM India Mutual Fund** | `pgim-india-mf` | 199 | 0 | 199 | — |
| 23 | **JM Financial Mutual Fund** | `jm-financial-mf` | 178 | 0 | 178 | — |
| 24 | **Union Mutual Fund** | `union-mf` | 151 | 0 | 151 | — |
| 25 | **quant Mutual Fund** | `quant-mf` | 145 | 0 | 145 | — |
| 26 | **Bank of India Mutual Fund** | `bank-of-india-mf` | 144 | 0 | 144 | — |
| 27 | **Canara Robeco Mutual Fund** | `canara-robeco-mf` | 130 | 0 | 130 | — |
| 28 | **Mahindra Manulife Mutual Fund** | `mahindra-manulife-mf` | 122 | 0 | 122 | — |
| 29 | **ITI Mutual Fund** | `iti-mf` | 114 | 0 | 114 | — |
| 30 | **Bajaj Finserv Mutual Fund** | `bajaj-finserv-mf` | 108 | 0 | 108 | — |
| 31 | **WhiteOak Capital Mutual Fund** | `whiteoak-capital-mf` | 80 | 0 | 80 | — |
| 32 | **Navi Mutual Fund** | `navi-mf` | 76 | 0 | 76 | — |
| 33 | **The Wealth Company Mutual Fund** | `the-wealth-company-mf` | 49 | 0 | 49 | — |
| 34 | **Trust Mutual Fund** | `trust-mf` | 48 | 0 | 48 | — |
| 35 | **360 ONE Mutual Fund** | `360-one-mf` | 45 | 0 | 45 | — |
| 36 | **Quantum Mutual Fund** | `quantum-mf` | 44 | 0 | 44 | — |
| 37 | **Shriram Mutual Fund** | `shriram-mf` | 39 | 0 | 39 | — |
| 38 | **Taurus Mutual Fund** | `taurus-mf` | 36 | 0 | 36 | — |
| 39 | **Jio BlackRock Mutual Fund** | `jio-blackrock-mf` | 35 | 0 | 35 | — |
| 40 | **Helios Mutual Fund** | `helios-mf` | 34 | 0 | 34 | — |
| 41 | **Samco Mutual Fund** | `samco-mf` | 29 | 0 | 29 | — |
| 42 | **PPFAS Asset Management Pvt. Ltd.** | `ppfas-mf` | 28 | 4 | 24 | ₹1,59,153.10 |
| 43 | **NJ Mutual Fund** | `nj-mf` | 25 | 0 | 25 | — |
| 44 | **Zerodha CASE Mutual Fund** | `zerodha-case-mf` | 25 | 0 | 25 | — |
| 45 | **Abakkus Mutual Fund** | `abakkus-mf` | 19 | 0 | 19 | — |
| 46 | **Angel One Mutual Fund** | `angel-one-mf` | 16 | 0 | 16 | — |
| 47 | **AlphaGrep Mutual Fund** | `alphagrep-mf` | 12 | 0 | 12 | — |
| 48 | **Capitalmind Mutual Fund** | `capitalmind-mf` | 12 | 1 | 11 | ₹461.71 |
| 49 | **IL&FS Mutual Fund** | `il-fs-mf` | 12 | 0 | 12 | — |
| 50 | **Old Bridge Mutual Fund** | `old-bridge-mf` | 12 | 0 | 12 | — |
| 51 | **Choice Mutual Fund** | `choice-mf` | 10 | 0 | 10 | — |
| 52 | **ASK Mutual Fund** | `ask-mf` | 8 | 0 | 8 | — |
| 53 | **Unifi Mutual Fund** | `unifi-mf` | 6 | 0 | 6 | — |
| 54 | **Carnelian Mutual Fund** | `carnelian-mf` | 5 | 0 | 5 | — |
| 55 | **Monarch Mutual Fund** | `monarch-mf` | 4 | 1 | 3 | ₹70.97 |
| 56 | **Lakshya Mutual Fund** | `lakshya-mf` | 2 | 0 | 2 | — |
| | **TOTAL (All 56 AMCs)** | — | **14,430** | **60** | **14,370** | **₹8,54,354.78** |

---

## 4. Mathematical Reconciliation & Consistency Verification

- **Sum of Individual AMC Counts:** 2511 + 1870 + 1373 + 943 + 579 + 494 + 435 + 421 + 407 + 397 + 361 + 321 + 312 + 284 + 282 + 277 + 255 + 249 + 220 + 220 + 217 + 199 + 178 + 151 + 145 + 144 + 130 + 122 + 114 + 108 + 80 + 76 + 49 + 48 + 45 + 44 + 39 + 36 + 35 + 34 + 29 + 28 + 25 + 25 + 19 + 16 + 12 + 12 + 12 + 12 + 10 + 8 + 6 + 5 + 4 + 2
  = **14,430**
- **Total Schemes in `mutual_funds` Table:** **14,430**
- **Reconciliation Difference:** `14430 - 14430 = 0` (**EXACT 100.0000% MATCH**)
- **Verified Funds Count Consistency:** `60` verified in `mutual_funds` table == `60` distinct funds with rows in `fund_holdings` table.
- **Portfolio Status Sum:** `60 (PORTFOLIO_VERIFIED) + 14,370 (PORTFOLIO_UNAVAILABLE) = 14,430` (**EXACT MATCH**)

---

## 5. Scheme Status & Structural Classifications

### 5.1 AMFI Master Status
| Status | Count | Percentage | Description |
| :--- | :---: | :---: | :--- |
| `AMFI_MASTER_VERIFIED` | 14,430 | 100.00% | Verified against official AMFI master active scheme directory |

### 5.2 Plan Type Breakdown
| Plan Type | Count | Percentage |
| :--- | :---: | :---: |
| **Regular** | 10,076 | 69.83% |
| **Direct** | 4,354 | 30.17% |

### 5.3 Option Type Breakdown
| Option Type | Count | Percentage |
| :--- | :---: | :---: |
| **Growth** | 9,923 | 68.77% |
| **IDCW** | 4,507 | 31.23% |

### 5.4 Top 10 Scheme Categories
| Category | Count | Percentage |
| :--- | :---: | :---: |
| **Close Ended Schemes(Income)** | 4,350 | 30.15% |
| **Other Scheme - Index Funds** | 1,048 | 7.26% |
| **Equity Scheme - Sectoral/ Thematic** | 721 | 5.00% |
| **Other Scheme - FoF Domestic** | 336 | 2.33% |
| **Debt Scheme - Liquid Fund** | 302 | 2.09% |
| **Income/Debt Oriented Schemes - Ultra Short to Short Term Fund** | 256 | 1.77% |
| **Index Funds - Equity Funds** | 254 | 1.76% |
| **Fund of Funds Scheme (Domestic** | 253 | 1.75% |
| **Close Ended Schemes(Growth)** | 240 | 1.66% |
| **Equity Schemes - Thematic Fund** | 234 | 1.62% |

