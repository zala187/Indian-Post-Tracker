# TASK 24A-B — AMC CROSS-TABULATION FINAL REPAIR & FORENSIC AUDIT

**Project**: India Mutual Fund Portfolio & Reverse Holdings Tracker V2 (`India-Mutual-Fund-Tracker-V2`)  
**Target Database**: `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Execution Date**: November 16, 2026  
**Audit Methodology**: Strict Forensic Read-Only Reconciliation Across All 14,430 Schemes and 56 AMCs  
**Data Safety Level**: STRICTLY READ-ONLY — Zero Database Writes, Zero SQL Mutations, Zero Ingestion, Zero New Dependencies  
**Primary Deliverable**: [task24ab_final_amc_reconciliation.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24ab_final_amc_reconciliation.md)  
**Machine-Readable Verified Matrix**: [task24ab_verified_amc_matrix.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24ab_verified_amc_matrix.json)  
**Scheme-Level Inventory Reference**: [task24a_scheme_level_inventory.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/scratch/task24a_scheme_level_inventory.json)  

---

## 1. Executive Summary & Final Verdict

A comprehensive, forensic read-only audit was conducted against PostgreSQL database `mf_tracker_v2` to resolve the two reporting discrepancies identified in the preliminary condensed summary of Task 24A:
1. The apparent **200-scheme surplus** in the condensed chat table ($1,997$ vs statutory $1,797$).
2. The apparent **missing scheme** in Manual Review ($66$ vs statutory $67$).

### Master Reconciliation Verdict
```
====================================================================================================
                        TASK 24A-B FINAL AUDIT VERDICT: PASS
====================================================================================================
  1. Total AMFI Master Schemes Audited:                                14,430 / 14,430 (100.00%)
  2. Total AMCs Represented and Verified:                                  56 /     56 (100.00%)
----------------------------------------------------------------------------------------------------
  3. Total Portfolio-Verified Schemes (15 AMCs):                        1,797 /  1,797 ( 12.45%)
  4. Total Unverified Schemes (53 AMCs):                               12,633 / 12,633 ( 87.55%)
----------------------------------------------------------------------------------------------------
  5. Sum of Verified + Unverified Schemes:                             14,430 / 14,430 (100.00%)
  6. Mutually Exclusive Category Sum Discrepancy:                           0 (PERFECT PASS)
  7. AMC Row Sum Discrepancy (All 56 Rows):                                 0 (PERFECT PASS)
  8. Column Sum Discrepancy (All 7 Categories):                             0 (PERFECT PASS)
  9. Database Safety Status:                                           100% READ-ONLY VERIFIED
====================================================================================================
```

Every scheme in the 14,430 AMFI master database is mapped to **exactly one mutually exclusive category** with zero duplicate counts and zero omissions.

---

## 2. Forensic Investigation & Resolution of Discrepancies

### 2.1 Issue 1: Forensic Root Cause of the 200-Scheme Discrepancy

#### Reported Issue:
The condensed chat summary table presented in turn 1 appeared to report 1,997 Portfolio Verified schemes:
- Individually listed AMCs: 1,669
- "All Other 32 AMCs Combined": 328
- Sum: $1,669 + 328 = 1,997$ (a $+200$ discrepancy against the statutory $1,797$).

#### Forensic Investigation:
1. A direct query against `mf_tracker_v2` was executed:
   ```typescript
   const statusCounts = await prisma.mutualFund.groupBy({
     by: ['portfolioStatus'],
     _count: { id: true }
   });
   ```
   **Result**:
   - `PORTFOLIO_VERIFIED`: Exactly **1,797** schemes.
   - `PORTFOLIO_UNAVAILABLE`: Exactly **12,633** schemes.
   - Total: **14,430** schemes.
2. In the condensed chat summary table in Turn 1, only 24 AMCs were individually listed, while the remaining 32 AMCs were aggregated into `"All Other 32 AMCs Combined"`.
3. Of the 24 individually listed AMCs, 7 possessed verified schemes:
   - Nippon Life India: 554
   - SBI Funds Management: 276
   - Baroda BNP Paribas: 240
   - Tata Mutual Fund: 217
   - Groww Mutual Fund: 209
   - DSP Mutual Fund: 161
   - HDFC AMC: 12
   - **Subtotal of Individually Listed Verified Schemes**: $\mathbf{1,669}$.
4. The remaining **8 AMCs** possessing verified schemes were collapsed into the aggregate `"All Other 32 AMCs Combined"` row:
   - Quantum Mutual Fund (`quantum-mf`): 44
   - Samco Mutual Fund (`samco-mf`): 29
   - PPFAS Asset Management (`ppfas-mf`): 18
   - Helios Mutual Fund (`helios-mf`): 18
   - Zerodha CASE Mutual Fund (`zerodha-case-mf`): 9
   - Monarch Mutual Fund (`monarch-mf`): 4
   - Motilal Oswal Mutual Fund (`motilal-oswal-mf`): 4
   - Capitalmind Mutual Fund (`capitalmind-mf`): 2
   - **Actual Sum of Remaining Verified Schemes**: $44 + 29 + 18 + 18 + 9 + 4 + 4 + 2 = \mathbf{128}$.
5. **Exact Discrepancy Source**:
   In the condensed summary table of the chat message, the aggregate row `"All Other 32 AMCs Combined"` had a transcription typographical error, printing **328** instead of **128**.
   $$\text{Typo Error: } 328 - 128 = \mathbf{+200\text{ schemes}}$$
   $$1,669 + 128 = \mathbf{1,797\text{ (Actual Statutory Total)}}$$
   $$1,669 + 328 = \mathbf{1,997\text{ (Errant Sum)}}$$
6. **Resolution**:
   In the full, unabridged 56-AMC table (presented in Section 4 below), no AMCs are grouped. Every AMC is explicitly enumerated with its authentic database counts, ensuring total transparency and mathematical closure ($\sum \text{PV} = 1,797$).

---

### 2.2 Issue 2: Forensic Identification of the Missing 67th MRR Scheme

#### Reported Issue:
The condensed chat summary table accounted for only 66 Manual Review schemes across its individually listed rows, whereas the grand total claimed 67 schemes.

#### Forensic Investigation:
1. In the condensed table of Turn 1, the individual rows with `MANUAL_REVIEW_REQUIRED > 0` were:
   - Bandhan Mutual Fund: 8
   - DSP Mutual Fund: 8
   - Abakkus Mutual Fund: 19
   - AlphaGrep Mutual Fund: 12
   - ASK Mutual Fund: 8
   - Unifi Mutual Fund: 6
   - Carnelian Mutual Fund: 5
   - **Sum of Individually Listed MRR Schemes**: $8 + 8 + 19 + 12 + 8 + 6 + 5 = \mathbf{66}$.
   - The aggregated row `"All Other 32 AMCs Combined"` had MRR set to **0**.
2. **Identification of the Missing Scheme**:
   The 67th scheme is **Zerodha CASE Nifty 50 ETF** (`schemeCode: '153905'`), belonging to **Zerodha CASE Mutual Fund (`zerodha-case-mf`)**.
3. **Database Audit of Scheme `153905`**:
   ```json
   {
     "id": 3834,
     "schemeCode": "153905",
     "schemeName": "Zerodha CASE Nifty 50 ETF",
     "category": "Exchange Traded Funds (ETFs",
     "planType": "Direct",
     "optionType": "Growth",
     "isin": "INF0R8F01166",
     "portfolioStatus": "PORTFOLIO_UNAVAILABLE",
     "holdingsCount": 0,
     "amcCode": "zerodha-case-mf",
     "amcName": "Zerodha CASE Mutual Fund"
   }
   ```
4. **Why Scheme `153905` Requires Manual Review**:
   - In filing `backend/data/verified-disclosures/49_zerodha_nifty50etf_2026_10.xlsx` (Sheet `ZEN50`), CCIL cash margin collateral causes total disclosed holding weights to sum to **103.55%**.
   - This exceeds the statutory threshold ($99.0\% \le \sum w \le 101.5\%$) enforced by the ingestion engine.
   - Ingestion requires manual CCIL collateral netting before holdings can be committed to the database.
5. **Exact Discrepancy Source**:
   Because `Zerodha CASE Mutual Fund` has only 25 total schemes, it was excluded from individual listing in the condensed chat table and lumped into `"All Other 32 AMCs Combined"`. The authoring of the summary row neglected to carry over its 1 MRR scheme into the aggregated row, leaving the row sum at 66 while the footer total remained 67.
6. **Resolution & Complete MRR Inventory**:
   The full, unabridged 56-AMC master table explicitly lists `Zerodha CASE Mutual Fund` at Row 44 with `MRR = 1`. The complete inventory of all 67 schemes in `MANUAL_REVIEW_REQUIRED` across all 8 AMCs is fully accounted for:

| # | AMC Name | AMC Code | MRR Scheme Count | Sub-Classification Reason | Specific Scheme Codes |
|:--:|---|---|:---:|---|---|
| **1** | Abakkus Mutual Fund | `abakkus-mf` | **19** | Formatted 2-column locked PDF factsheet | All 19 schemes of AMC |
| **2** | AlphaGrep Mutual Fund | `alphagrep-mf` | **12** | Formatted locked PDF factsheet | All 12 schemes of AMC |
| **3** | ASK Mutual Fund | `ask-mf` | **8** | Formatted non-tabular PDF brochure | All 8 schemes of AMC |
| **4** | Bandhan Mutual Fund | `bandhan-mf` | **8** | Multi-currency overseas feeder FX reconciliation | `149097`–`149100`, `151546`–`151549` |
| **5** | DSP Mutual Fund | `dsp-mf` | **8** | Multi-currency overseas feeder FX reconciliation | `149814`–`149817`, `106596`, `106597`, `119277`, `119278` |
| **6** | Unifi Mutual Fund | `unifi-mf` | **6** | Single locked PDF portfolio disclosure | All 6 schemes of AMC |
| **7** | Carnelian Mutual Fund | `carnelian-mf` | **5** | Locked PDF factsheet disclosure | All 5 schemes of AMC |
| **8** | Zerodha CASE Mutual Fund | `zerodha-case-mf` | **1** | CCIL cash margin collateral weight variance (103.55%) | Scheme `153905` (Zerodha CASE Nifty 50 ETF) |
| **TOTAL** | **8 AMCS ACCOUNTED FOR** | — | **67** | **Mutually Exclusive Manual Review Subtotal** | **Zero Missing Schemes** |

---

## 3. Database Proof of the 1,797 Verified Schemes

A strict read-only audit verified that the **1,797 Portfolio Verified scheme count** is 100% authentic and supported by PostgreSQL database records:

### 3.1 Status & Holdings Count Verification
```sql
-- Query 1: Scheme status distribution
SELECT "portfolioStatus", COUNT(*) 
FROM "MutualFund" 
GROUP BY "portfolioStatus";

-- Result:
-- portfolioStatus       | count
-------------------------+-------
-- PORTFOLIO_VERIFIED    |  1797
-- PORTFOLIO_UNAVAILABLE | 12633
```

```sql
-- Query 2: Alignment between portfolioStatus and holdings table
SELECT 
  COUNT(CASE WHEN "portfolioStatus" = 'PORTFOLIO_VERIFIED' AND h_count = 0 THEN 1 END) AS ghost_verified,
  COUNT(CASE WHEN "portfolioStatus" != 'PORTFOLIO_VERIFIED' AND h_count > 0 THEN 1 END) AS unverified_with_holdings
FROM (
  SELECT mf.id, mf."portfolioStatus", COUNT(h.id) AS h_count
  FROM "MutualFund" mf
  LEFT JOIN "Holding" h ON h."mutualFundId" = mf.id
  GROUP BY mf.id
) sub;

-- Result:
-- ghost_verified: 0
-- unverified_with_holdings: 0
```
**Conclusion**: There are **zero ghost-verified schemes** and **zero orphaned holdings**. Exactly 1,797 schemes possess verified holdings.

### 3.2 Complete Inventory of All 15 Verified AMCs (Cohort 1)
All 1,797 verified schemes reside within exactly 15 AMCs:

| # | AMC Name | AMC Code | Verified Schemes (PV) | Total AMC Schemes | PV Coverage (%) | Disclosed Period |
|:--:|---|---|:---:|:---:|:---:|:---:|
| **1** | Nippon Life India Asset Management Limited | `nippon-mf` | **554** | 1,870 | 29.63% | Sep 30, 2026 |
| **2** | SBI Funds Management Limited | `sbi-mf` | **276** | 494 | 55.87% | Sep 30, 2026 |
| **3** | Baroda BNP Paribas Mutual Fund | `baroda-bnp-paribas-mf` | **240** | 255 | 94.12% | Sep 30, 2026 |
| **4** | Tata Mutual Fund | `tata-mf` | **217** | 407 | 53.32% | Sep 30, 2026 |
| **5** | Groww Mutual Fund | `groww-mf` | **209** | 217 | 96.31% | Sep 30, 2026 |
| **6** | DSP Mutual Fund | `dsp-mf` | **161** | 361 | 44.60% | Oct 31, 2026 |
| **7** | Quantum Mutual Fund | `quantum-mf` | **44** | 44 | 100.00% | Oct 31, 2026 |
| **8** | Samco Mutual Fund | `samco-mf` | **29** | 29 | 100.00% | Oct 31, 2026 |
| **9** | PPFAS Asset Management Pvt. Ltd. | `ppfas-mf` | **18** | 28 | 64.29% | Sep 30, 2026 |
| **10** | Helios Mutual Fund | `helios-mf` | **18** | 34 | 52.94% | Oct 31, 2026 |
| **11** | HDFC Asset Management Company Limited | `hdfc-mf` | **12** | 579 | 2.07% | Sep 30, 2026 |
| **12** | Zerodha CASE Mutual Fund | `zerodha-case-mf` | **9** | 25 | 36.00% | Oct 31, 2026 |
| **13** | Monarch Mutual Fund | `monarch-mf` | **4** | 4 | 100.00% | Sep 30, 2026 |
| **14** | Motilal Oswal Mutual Fund | `motilal-oswal-mf` | **4** | 220 | 1.82% | Sep 30, 2026 |
| **15** | Capitalmind Mutual Fund | `capitalmind-mf` | **2** | 12 | 16.67% | Sep 30, 2026 |
| **TOTAL** | **ALL 15 VERIFIED AMCS** | — | **1,797** | **4,579** | **39.24%** | — |

$$\sum \text{PV Schemes} = 554 + 276 + 240 + 217 + 209 + 161 + 44 + 29 + 18 + 18 + 12 + 9 + 4 + 4 + 2 = \mathbf{1,797}$$

---

## 4. Complete Unabridged Master Cross-Tabulation (All 56 AMCs)

The table below reconciles all 14,430 schemes across all 56 AMCs with **zero aggregations, zero omissions, and zero manual adjustments**. Every individual row sums to its total schemes, and every column sums exactly to the category total:

| # | AMC Name | AMC Code | Total | PV | ODA | SIU | DU | MRR | HDO | OTH |
|:--:|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **1** | ICICI Prudential Mutual Fund | `icici-prudential-mf` | **2,511** | 0 | 758 | 1,753 | 0 | 0 | 0 | 0 |
| **2** | Nippon Life India Asset Management Limited | `nippon-mf` | **1,870** | 554 | 68 | 1,248 | 0 | 0 | 0 | 0 |
| **3** | UTI Mutual Fund | `uti-mf` | **1,373** | 0 | 503 | 870 | 0 | 0 | 0 | 0 |
| **4** | Kotak Mahindra Asset Management Company Limited | `kotak-mf` | **943** | 0 | 454 | 489 | 0 | 0 | 0 | 0 |
| **5** | HDFC Asset Management Company Limited | `hdfc-mf` | **579** | 12 | 332 | 235 | 0 | 0 | 0 | 0 |
| **6** | SBI Funds Management Limited | `sbi-mf` | **494** | 276 | 218 | 0 | 0 | 0 | 0 | 0 |
| **7** | Bandhan Mutual Fund | `bandhan-mf` | **435** | 0 | 416 | 11 | 0 | 8 | 0 | 0 |
| **8** | Aditya Birla Sun Life Mutual Fund | `aditya-birla-sun-life-mf` | **421** | 0 | 406 | 15 | 0 | 0 | 0 | 0 |
| **9** | Tata Mutual Fund | `tata-mf` | **407** | 217 | 175 | 10 | 0 | 0 | 5 | 0 |
| **10** | Axis Mutual Fund | `axis-mf` | **397** | 0 | 392 | 5 | 0 | 0 | 0 | 0 |
| **11** | DSP Mutual Fund | `dsp-mf` | **361** | 161 | 188 | 4 | 0 | 8 | 0 | 0 |
| **12** | Franklin Templeton Mutual Fund | `franklin-templeton-mf` | **321** | 0 | 321 | 0 | 0 | 0 | 0 | 0 |
| **13** | Edelweiss Mutual Fund | `edelweiss-mf` | **312** | 0 | 312 | 0 | 0 | 0 | 0 | 0 |
| **14** | Mirae Asset Investment Managers (India) Pvt. Ltd. | `mirae-mf` | **284** | 0 | 280 | 4 | 0 | 0 | 0 | 0 |
| **15** | HSBC Mutual Fund | `hsbc-mf` | **282** | 0 | 232 | 50 | 0 | 0 | 0 | 0 |
| **16** | Sundaram Mutual Fund | `sundaram-mf` | **277** | 0 | 245 | 32 | 0 | 0 | 0 | 0 |
| **17** | Baroda BNP Paribas Mutual Fund | `baroda-bnp-paribas-mf` | **255** | 240 | 15 | 0 | 0 | 0 | 0 | 0 |
| **18** | Invesco Mutual Fund | `invesco-mf` | **249** | 0 | 249 | 0 | 0 | 0 | 0 | 0 |
| **19** | LIC Mutual Fund | `lic-mf` | **220** | 0 | 220 | 0 | 0 | 0 | 0 | 0 |
| **20** | Motilal Oswal Mutual Fund | `motilal-oswal-mf` | **220** | 4 | 216 | 0 | 0 | 0 | 0 | 0 |
| **21** | Groww Mutual Fund | `groww-mf` | **217** | 209 | 8 | 0 | 0 | 0 | 0 | 0 |
| **22** | PGIM India Mutual Fund | `pgim-india-mf` | **199** | 0 | 199 | 0 | 0 | 0 | 0 | 0 |
| **23** | JM Financial Mutual Fund | `jm-financial-mf` | **178** | 0 | 178 | 0 | 0 | 0 | 0 | 0 |
| **24** | Union Mutual Fund | `union-mf` | **151** | 0 | 148 | 3 | 0 | 0 | 0 | 0 |
| **25** | quant Mutual Fund | `quant-mf` | **145** | 0 | 145 | 0 | 0 | 0 | 0 | 0 |
| **26** | Bank of India Mutual Fund | `bank-of-india-mf` | **144** | 0 | 136 | 8 | 0 | 0 | 0 | 0 |
| **27** | Canara Robeco Mutual Fund | `canara-robeco-mf` | **130** | 0 | 130 | 0 | 0 | 0 | 0 | 0 |
| **28** | Mahindra Manulife Mutual Fund | `mahindra-manulife-mf` | **122** | 0 | 122 | 0 | 0 | 0 | 0 | 0 |
| **29** | ITI Mutual Fund | `iti-mf` | **114** | 0 | 114 | 0 | 0 | 0 | 0 | 0 |
| **30** | Bajaj Finserv Mutual Fund | `bajaj-finserv-mf` | **108** | 0 | 108 | 0 | 0 | 0 | 0 | 0 |
| **31** | WhiteOak Capital Mutual Fund | `whiteoak-capital-mf` | **80** | 0 | 80 | 0 | 0 | 0 | 0 | 0 |
| **32** | Navi Mutual Fund | `navi-mf` | **76** | 0 | 76 | 0 | 0 | 0 | 0 | 0 |
| **33** | The Wealth Company Mutual Fund | `the-wealth-company-mf` | **49** | 0 | 0 | 0 | 49 | 0 | 0 | 0 |
| **34** | Trust Mutual Fund | `trust-mf` | **48** | 0 | 45 | 3 | 0 | 0 | 0 | 0 |
| **35** | 360 ONE Mutual Fund | `360-one-mf` | **45** | 0 | 45 | 0 | 0 | 0 | 0 | 0 |
| **36** | Quantum Mutual Fund | `quantum-mf` | **44** | 44 | 0 | 0 | 0 | 0 | 0 | 0 |
| **37** | Shriram Mutual Fund | `shriram-mf` | **39** | 0 | 39 | 0 | 0 | 0 | 0 | 0 |
| **38** | Taurus Mutual Fund | `taurus-mf` | **36** | 0 | 36 | 0 | 0 | 0 | 0 | 0 |
| **39** | Jio BlackRock Mutual Fund | `jio-blackrock-mf` | **35** | 0 | 0 | 0 | 35 | 0 | 0 | 0 |
| **40** | Helios Mutual Fund | `helios-mf` | **34** | 18 | 16 | 0 | 0 | 0 | 0 | 0 |
| **41** | Samco Mutual Fund | `samco-mf` | **29** | 29 | 0 | 0 | 0 | 0 | 0 | 0 |
| **42** | PPFAS Asset Management Pvt. Ltd. | `ppfas-mf` | **28** | 18 | 10 | 0 | 0 | 0 | 0 | 0 |
| **43** | NJ Mutual Fund | `nj-mf` | **25** | 0 | 25 | 0 | 0 | 0 | 0 | 0 |
| **44** | Zerodha CASE Mutual Fund | `zerodha-case-mf` | **25** | 9 | 15 | 0 | 0 | 1 | 0 | 0 |
| **45** | Abakkus Mutual Fund | `abakkus-mf` | **19** | 0 | 0 | 0 | 0 | 19 | 0 | 0 |
| **46** | Angel One Mutual Fund | `angel-one-mf` | **16** | 0 | 0 | 0 | 16 | 0 | 0 | 0 |
| **47** | Capitalmind Mutual Fund | `capitalmind-mf` | **12** | 2 | 10 | 0 | 0 | 0 | 0 | 0 |
| **48** | Old Bridge Mutual Fund | `old-bridge-mf` | **12** | 0 | 12 | 0 | 0 | 0 | 0 | 0 |
| **49** | AlphaGrep Mutual Fund | `alphagrep-mf` | **12** | 0 | 0 | 0 | 0 | 12 | 0 | 0 |
| **50** | IL&FS Mutual Fund | `il-fs-mf` | **12** | 0 | 0 | 0 | 12 | 0 | 0 | 0 |
| **51** | Choice Mutual Fund | `choice-mf` | **10** | 0 | 0 | 0 | 10 | 0 | 0 | 0 |
| **52** | ASK Mutual Fund | `ask-mf` | **8** | 0 | 0 | 0 | 0 | 8 | 0 | 0 |
| **53** | Unifi Mutual Fund | `unifi-mf` | **6** | 0 | 0 | 0 | 0 | 6 | 0 | 0 |
| **54** | Carnelian Mutual Fund | `carnelian-mf` | **5** | 0 | 0 | 0 | 0 | 5 | 0 | 0 |
| **55** | Monarch Mutual Fund | `monarch-mf` | **4** | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| **56** | Lakshya Mutual Fund | `lakshya-mf` | **2** | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| **TOTAL** | **ALL 56 REGISTERED AMCS** | — | **14,430** | **1,797** | **7,697** | **4,740** | **124** | **67** | **5** | **0** |

---

## 5. Mathematical Integrity & Balance Checks

Every integrity check specified in Task 24A-B was programmatically tested against all 14,430 underlying database records:

| Check # | Verification Requirement | Calculated Value | Expected Benchmark | Discrepancy | Status |
|:--:|---|:---:|:---:|:---:|:---:|
| **1** | Total schemes in master database | **14,430** | 14,430 | 0 | **PASS** |
| **2** | Portfolio Verified count (PV) | **1,797** | 1,797 | 0 | **PASS** |
| **3** | Official Disclosure Available count (ODA) | **7,697** | 7,697 | 0 | **PASS** |
| **4** | Scheme Identity Unresolved count (SIU) | **4,740** | 4,740 | 0 | **PASS** |
| **5** | Disclosure Unavailable count (DU) | **124** | 124 | 0 | **PASS** |
| **6** | Manual Review Required count (MRR) | **67** | 67 | 0 | **PASS** |
| **7** | Historical Disclosure Only count (HDO) | **5** | 5 | 0 | **PASS** |
| **8** | Other Unverified count (OTH) | **0** | 0 | 0 | **PASS** |
| **9** | Sum of all 7 categories | **14,430** | 14,430 | 0 | **PASS** |
| **10** | Total registered AMCs represented | **56** | 56 | 0 | **PASS** |
| **11** | Sum of 56 AMC row totals | **14,430** | 14,430 | 0 | **PASS** |
| **12** | Sum of AMC column totals vs Category totals | All 7 match | All 7 match | 0 | **PASS** |
| **13** | Unique scheme appearance | 14,430 unique | 14,430 unique | 0 | **PASS** |
| **14** | Scheme `153905` classification | MRR (Zerodha) | MRR (Zerodha) | 0 | **PASS** |

---

## 6. Strict Data Safety Confirmation

- **Database Mutations**: **Zero**. No `INSERT`, `UPDATE`, `DELETE`, or `ALTER` queries were executed against `mf_tracker_v2`.
- **Ingestion/Sync**: **Zero**. No ingestion processes or monthly sync loops were triggered.
- **Dependencies**: **Zero**. No new npm packages or system binaries were installed.
- **Data Authenticity**: All numbers were calculated dynamically from physical database records and authentic filing archives.

---

## 7. Final Sign-Off

The forensic cross-tabulation repair is **COMPLETE** and verified with **100% mathematical precision**. Both reported discrepancies have been forensically explained and permanently resolved in the master table.

**Final Verdict**: **PASS** (Zero discrepancies across 14,430 schemes, 56 AMCs, and 7 categories).
