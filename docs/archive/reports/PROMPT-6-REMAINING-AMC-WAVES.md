# PROMPT 6 — REMAINING AMC IMPLEMENTATION WAVES ROADMAP
**Project:** India Mutual Fund Portfolio Tracker V2  
**Specification:** Mutual Fund Tracker Developer Specification & UI Blueprint.pdf (REQ-13)  
**Current Progress:** Wave 1 Complete (3 AMCs, 6 Schemes, 820 Holdings Ingested)  
**Database Status:** Test Target: 1,804 Verified Schemes; Production: 1,798 Schemes (Frozen)  
**Timestamp:** 2026-11-19T11:51:38+05:30  

---

## 1. Status of AMCs Post-Wave 1

Following the successful execution of Wave 1 in `mf_tracker_task4_isolated`:
- **Fully Verified AMCs (100% of registered schemes verified):** 3 AMCs
  - Quantum Mutual Fund (`quantum-mf`): 44 / 44 schemes
  - Samco Mutual Fund (`samco-mf`): 29 / 29 schemes
  - Monarch Mutual Fund (`monarch-mf`): 4 / 4 schemes
- **Partially Verified AMCs (Active verified schemes + remaining schemes):** 13 AMCs
  - PPFAS Mutual Fund (`ppfas-mf`)
  - HDFC Mutual Fund (`hdfc-mf`)
  - Nippon India Mutual Fund (`nippon-mf`)
  - SBI Mutual Fund (`sbi-mf`)
  - DSP Mutual Fund (`dsp-mf`)
  - ICICI Prudential Mutual Fund (`icici-prudential-mf`)
  - Tata Mutual Fund (`tata-mf`) — **+1 Scheme in Wave 1**
  - Capitalmind Mutual Fund (`capitalmind-mf`)
  - Motilal Oswal Mutual Fund (`motilal-oswal-mf`)
  - Baroda BNP Paribas Mutual Fund (`baroda-bnp-paribas-mf`)
  - Groww Mutual Fund (`groww-mf`) — **+2 Schemes in Wave 1**
  - Helios Mutual Fund (`helios-mf`)
  - Zerodha CASE Mutual Fund (`zerodha-case-mf`) — **+3 Schemes in Wave 1**
- **Unverified AMCs (0 holdings across all registered schemes):** 40 AMCs

---

## 2. Multi-Wave Rollout Plan (Waves 2 through 5)

To ensure fail-closed database safety, controlled testing, and 100% position-level mathematical reconciliation, the remaining work is structured into sequential waves.

### Wave 2: Tier-1 Flagship Equity & Multi-Asset Expansions
**Target:** 3 AMCs  
**Objective:** Ingest large multi-scheme monthly disclosure workbooks for tier-1 AMCs with existing partial verification.

| Target AMC | Registered Schemes | Currently Unavailable | Candidate Disclosure Workbooks | Focus Asset Classes |
|:---|:---:|:---:|:---|:---|
| **SBI Mutual Fund** (`sbi-mf`, ID 4) | 494 | 218 | `sbi-focused-fund-monthly-portfolio---september-2026.xlsx`<br>`sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx`<br>`6_sbi_all_schemes_2024_09.xlsx` | Equities, Sovereign Debt, Money Market |
| **Nippon India Mutual Fund** (`nippon-mf`, ID 3) | 684 | 436 | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls`<br>`3_nippon_smallcap_2024_10.xlsx` | Small Cap Equities, Large Cap, Fixed Income |
| **DSP Mutual Fund** (`dsp-mf`, ID 12) | 382 | 262 | `12_dsp_statutory_debt_2026_10.xlsx` | Corporate Debt, G-Secs, Short Term Bonds |

---

### Wave 3: Systematic Index & Passive ETF Rollouts
**Target:** 3 AMCs  
**Objective:** Complete passive, ETF, and fund-of-funds disclosures requiring specialized underlying asset mapping.

| Target AMC | Registered Schemes | Candidate Workbooks / Disclosure Sources | Focus Schemes |
|:---|:---:|:---|:---|
| **Motilal Oswal Mutual Fund** (`motilal-oswal-mf`, ID 38) | 260 | `YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx`<br>`4_motilal_fof_2024_10.xlsx` | International FoFs, Overseas ETFs, Equity Indices |
| **HDFC Mutual Fund** (`hdfc-mf`, ID 2) | 598 | `Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx`<br>`Monthly_HDFC_Mid_Cap_Fund_30_September_2026.xlsx` | Large Cap, Mid Cap, Hybrid Equity |
| **Helios Mutual Fund** (`helios-mf`, ID 47) | 34 | `47_helios_balancedadv_2026_10.xlsx`<br>`47_helios_flexicap_2026_10.xlsx` | Balanced Advantage, Flexi Cap, Small Cap |

---

### Wave 4: Mid-Tier & Institutional AMCs
**Target:** 6 AMCs  
**Objective:** Process medium-scale AMCs with accessible web-disclosed monthly portfolios.

| Target AMC | AMC Code | Candidate Official Disclosure Sources | Key Scheme Types |
|:---|:---|:---|:---|
| **Kotak Mahindra AMC** | `kotak-mf` | Official Statutory Disclosures Portal (`kotakmf.com`) | Large & Mid Cap, Flexicap, Debt |
| **Axis Mutual Fund** | `axis-mf` | Statutory Downloads Portal (`axismf.com`) | Bluechip, Long Term Equity, Liquid |
| **Aditya Birla Sun Life AMC** | `absl-mf` | Monthly Portfolio Archive (`mutualfund.adityabirlacapital.com`) | Frontline Equity, Multi-Asset |
| **Mirae Asset Mutual Fund** | `mirae-mf` | Monthly Portfolio Center (`miraeassetmf.co.in`) | Large Cap, Great Consumer, Healthcare |
| **UTI Mutual Fund** | `uti-mf` | Statutory Disclosures (`utimf.com`) | Nifty 50 Index, Flexi Cap |
| **Bandhan Mutual Fund** | `bandhan-mf` | Download Portfolio Portal (`bandhanmutual.com`) | Core Equity, Sterling Value |

---

### Wave 5: Niche, New Entrant & Boutique AMCs
**Target:** Remaining AMCs (34 AMCs)  
**Objective:** Address new-generation AMCs, boutique asset managers, and specialized fund houses.
- **AMCs Included:** WhiteOak Capital, Navi, 360 ONE, Trust, Taurus, ITI, Union, PGIM India, Franklin Templeton, Invesco, HSBC, Sundaram, Canara Robeco, Bank of India, Mahindra Manulife, Shriram, LIC Mutual Fund, etc.
- **Data Acquisition Strategy:** Automated web-crawler fetching monthly SEBI-mandated `.xlsx`/`.xls` files from statutory disclosure pages on the 10th of every month.

---

## 3. Technical Prerequisites for Subsequent Waves

1. **Parser Normalization for Complex Derivative Instruments:**
   - As observed in Groww and Tata during Wave 1, arbitrage and multi-asset funds hold long cash equity legs paired with short futures hedge legs.
   - Wave 2 parsers must consistently index gross market values in lakhs and calculate weights from net assets ($\text{weight} = \frac{M_i}{\text{AUM}} \times 100$) rather than relying on disparate Excel percentage formatting.
2. **Fixed Income Instrument Registry:**
   - Debt disclosures contain G-Secs, State Development Loans (SDLs), and Commercial Papers requiring standardized security attributes (`couponRate`, `maturityDate`, `creditRating`).
3. **Automated Reconciliation Harness:**
   - Maintain the standard that no scheme is promoted to `PORTFOLIO_VERIFIED` unless the sum of holding market values matches the reported AUM within < 0.05% delta.
