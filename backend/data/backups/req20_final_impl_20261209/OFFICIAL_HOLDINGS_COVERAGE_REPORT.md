# Official Holdings Coverage Report (REQ-12 & REQ-13)

- **Initial Audit Date:** `2026-12-04` | **Blocker Update & Re-Verification Date:** `2026-12-08`
- **Database Engine:** PostgreSQL `18.6` on `localhost:5435`
- **Production changes performed:** NO

---

## 1. Environment Comparison Overview

Historical pre-December handover documents ([AMC_COVERAGE_REPORT.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/docs/AMC_COVERAGE_REPORT.md)) reported `1,809` verified schemes / `16` AMCs / `106,548` holdings in the isolated database. Live SQL on `2026-12-08` (after Dec 4 expansions plus Dec 8 verified ingestion across `tata-mf`, `nippon-mf`, `dsp-mf`, `helios-mf`, `ppfas-mf`, `capitalmind-mf`, `groww-mf`, and `zerodha-case-mf` into `mf_tracker_task4_isolated` while preserving prior snapshots) confirms:

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) |
| :--- | :---: | :---: |
| Registered AMCs (`amcs`) | **56** | **56** |
| AMCs with Any Verified/Historical Portfolio | **16** (`28.57%`) | **38** (`67.86%`) |
| AMCs with `0` Portfolio Disclosures (`PORTFOLIO_UNAVAILABLE`) | **40** (`71.43%`) | **18** (`32.14%`) |
| Total Master Schemes (`mutual_funds`) | **14,430** | **14,430** |
| `PORTFOLIO_VERIFIED` Schemes | **1,798** (`12.46%`) | **5,546** (`38.43%`) |
| `HISTORICAL_DISCLOSURE_ONLY` Schemes | **0** | **292** (`2.02%`) |
| `PORTFOLIO_UNAVAILABLE` (Raw DB Column Status) | **12,632** (`87.54%`) | **8,592** (`59.54%`) |
| Total Securities (`securities`) | **3,732** (`DEBT: 2,160`, `EQUITY: 1,486`, `MUTUAL_FUND_UNIT: 61`, `CASH_EQUIVALENT: 25`) | **6,565** (`DEBT: 3,931`, `EQUITY: 1,880`, `MUTUAL_FUND_UNIT: 678`, `CASH_EQUIVALENT: 76`) |
| Total Holdings (`fund_holdings`) | **105,511** | **413,396** (`7,007` scheme-month snapshots) |
| Duplicate Holdings Tuples `(mutual_fund_id, security_id, portfolio_month)` | **0** | **0** |
| Weight Sums Outside `95.0%–105.0%` | **0** | **0** |

> **8-Category Verification Classifier ([holdingsVerificationClassifier.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/utils/holdingsVerificationClassifier.js)) — Isolated Live Breakdown (`14,430` total):**
> `PORTFOLIO_VERIFIED`: **5,546** | `MATURED_OR_CLOSED`: **5,286** | `OFFICIAL_SOURCE_INACCESSIBLE`: **2,982** | `NOT_YET_PUBLISHED`: **316** | `HISTORICAL_DISCLOSURE_ONLY`: **292** (`274` SBI + `18` Tata) | `MERGED_OR_RENAMED`: **8** | `SCHEME_IDENTITY_UNMATCHED` / `UNKNOWN_UNVERIFIED`: **0**. (`tata-mf`, `dsp-mf`, and `quantum-mf` classified under `ACCESSIBLE_AMC_CODES`; `37/37 PASS` in [test_req13_req20_classification.mjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/test/test_req13_req20_classification.mjs)).

---

## 2. Portfolio Month Vintages & Weight Reconciliation (REQ-14)

### Portfolio Month Distribution

| Disclosure Vintage (`portfolio_month`) | Prod Schemes | Prod Holdings | Isolated Schemes | Isolated Holdings | Status & Notes |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **`2026-11-30`** *(Prev Completed Month as of Dec 8)* | `0` | `0` | `209` | `9,091` | `carnelian-mf` (`5`), `helios-mf` (`34`), `dsp-mf` Equity FOF & Debt (`166`), `zerodha-case-mf` Liquid/G-Sec/Overnight (`4`); SEBI window open until `2026-12-10` |
| **`2026-10-31`** | `261` | `11,262` | `5,250` | `309,853` | Expanded Oct-26 disclosures (`tata-mf`, `nippon-mf`, `dsp-mf`, `ppfas-mf`, `capitalmind-mf`, `groww-mf`, `zerodha-case-mf`, `old-bridge-mf`, `abakkus-mf`, `the-wealth-company-mf`, `carnelian-mf`, `360-one-mf`, `mirae-mf`, etc.) |
| **`2026-09-30`** | `1,537` | `94,249` | `1,056` | `71,019` | Preserved historical Sep-26 snapshots alongside Oct/Nov updates |
| **`2024-09-30`** | `0` | `0` | `492` | `23,433` | Historical (`274` SBI + `18` Tata `HISTORICAL_DISCLOSURE_ONLY`) |

### Weight Reconciliation Check (`95.0%`–`105.0%` Spec Bounds)

- **Production (`mf_tracker`):** `1,798` snapshots checked -> **`0` outside `95–105%`**, **`0` outside `99–101.5%`** (`min: 99.08%`, `max: 100.005%`).
- **Isolated (`mf_tracker_task4_isolated`):** `7,007` scheme-month snapshots checked -> **`0` outside `95–105%`** (`min: 95.1170%`, `max: 103.5540%`; `37` snapshots fall between `95.117%–98.999%` or `103.554%`, while `6,970` lie inside `99–101.5%`).

---

## 3. Complete 56-AMC Coverage Table (Production vs Isolated)

| # | AMC Code | AMC Name | Total Schemes | Prod Verified | Prod Unavail | Iso Verified | Iso Historical | Iso Unavail | Live Coverage Status |
| :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| 1 | `360-one-mf` | 360 ONE Mutual Fund | 45 | 0 | 45 | 45 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod; `+45` Oct-26) |
| 2 | `abakkus-mf` | Abakkus Mutual Fund | 19 | 0 | 19 | 19 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod; `+19` Oct-26) |
| 3 | `aditya-birla-sun-life-mf` | Aditya Birla Sun Life Mutual Fund | 421 | 0 | 421 | 405 | 0 | 16 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 4 | `alphagrep-mf` | AlphaGrep Mutual Fund | 12 | 0 | 12 | 0 | 0 | 12 | **UNAVAILABLE** |
| 5 | `angel-one-mf` | Angel One Mutual Fund | 16 | 0 | 16 | 16 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 6 | `ask-mf` | ASK Mutual Fund | 8 | 0 | 8 | 0 | 0 | 8 | **UNAVAILABLE** |
| 7 | `axis-mf` | Axis Mutual Fund | 397 | 0 | 397 | 392 | 0 | 5 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 8 | `bajaj-finserv-mf` | Bajaj Finserv Mutual Fund | 108 | 0 | 108 | 108 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 9 | `bandhan-mf` | Bandhan Mutual Fund | 435 | 0 | 435 | 0 | 0 | 435 | **UNAVAILABLE** |
| 10 | `bank-of-india-mf` | Bank of India Mutual Fund | 144 | 0 | 144 | 0 | 0 | 144 | **UNAVAILABLE** |
| 11 | `baroda-bnp-paribas-mf` | Baroda BNP Paribas Mutual Fund | 255 | 240 | 15 | 251 | 0 | 4 | **PROD + ISO VERIFIED** (`+8` companion plans synced) |
| 12 | `canara-robeco-mf` | Canara Robeco Mutual Fund | 130 | 0 | 130 | 0 | 0 | 130 | **UNAVAILABLE** |
| 13 | `capitalmind-mf` | Capitalmind Mutual Fund | 12 | 2 | 10 | 12 | 0 | 0 | **PROD MINIMAL / ISO 100% VERIFIED** (`+10` Oct-26) |
| 14 | `carnelian-mf` | Carnelian Mutual Fund | 5 | 0 | 5 | 5 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod; `+5` Oct/Nov-26) |
| 15 | `choice-mf` | Choice Mutual Fund | 10 | 0 | 10 | 0 | 0 | 10 | **UNAVAILABLE** |
| 16 | `dsp-mf` | DSP Mutual Fund | 361 | 161 | 200 | 357 | 0 | 4 | **PROD + ISO VERIFIED** (`+196` Oct/Nov-26 Equity/Debt) |
| 17 | `edelweiss-mf` | Edelweiss Mutual Fund | 312 | 0 | 312 | 0 | 0 | 312 | **UNAVAILABLE** |
| 18 | `franklin-templeton-mf` | Franklin Templeton Mutual Fund | 321 | 0 | 321 | 197 | 0 | 124 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 19 | `groww-mf` | Groww Mutual Fund | 217 | 209 | 8 | 217 | 0 | 0 | **PROD + ISO 100% VERIFIED** (`+6` Oct-26) |
| 20 | `hdfc-mf` | HDFC Asset Management Company Limited | 579 | 12 | 567 | 359 | 0 | 220 | **PROD + ISO VERIFIED** (`+347` in Iso) |
| 21 | `helios-mf` | Helios Mutual Fund | 34 | 18 | 16 | 34 | 0 | 0 | **PROD + ISO 100% VERIFIED** (`+16` Nov-26) |
| 22 | `hsbc-mf` | HSBC Mutual Fund | 282 | 0 | 282 | 232 | 0 | 50 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 23 | `icici-prudential-mf` | ICICI Prudential Mutual Fund | 2,511 | 1 | 2,510 | 1 | 0 | 2,510 | **PROD + ISO MINIMAL** (`1` scheme) |
| 24 | `il-fs-mf` | IL&FS Mutual Fund | 12 | 0 | 12 | 0 | 0 | 12 | **UNAVAILABLE** |
| 25 | `invesco-mf` | Invesco Mutual Fund | 249 | 0 | 249 | 249 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 26 | `iti-mf` | ITI Mutual Fund | 114 | 0 | 114 | 0 | 0 | 114 | **UNAVAILABLE** |
| 27 | `jio-blackrock-mf` | Jio BlackRock Mutual Fund | 35 | 0 | 35 | 0 | 0 | 35 | **UNAVAILABLE** |
| 28 | `jm-financial-mf` | JM Financial Mutual Fund | 178 | 0 | 178 | 155 | 0 | 23 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 29 | `kotak-mf` | Kotak Mahindra AMC Ltd. | 943 | 0 | 943 | 0 | 0 | 943 | **UNAVAILABLE** |
| 30 | `lakshya-mf` | Lakshya Mutual Fund | 2 | 0 | 2 | 0 | 0 | 2 | **UNAVAILABLE** |
| 31 | `lic-mf` | LIC Mutual Fund | 220 | 0 | 220 | 220 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 32 | `mahindra-manulife-mf` | Mahindra Manulife Mutual Fund | 122 | 0 | 122 | 0 | 0 | 122 | **UNAVAILABLE** |
| 33 | `mirae-mf` | Mirae Asset Investment Managers (India) | 284 | 0 | 284 | 40 | 0 | 244 | **ISOLATED PARTIAL** (`+4` Oct-26 `153105`–`153108`) |
| 34 | `monarch-mf` | Monarch Mutual Fund | 4 | 4 | 0 | 4 | 0 | 0 | **PROD + ISO 100% VERIFIED** |
| 35 | `motilal-oswal-mf` | Motilal Oswal Mutual Fund | 220 | 4 | 216 | 4 | 0 | 216 | **PROD + ISO MINIMAL** (`4` schemes) |
| 36 | `navi-mf` | Navi Mutual Fund | 76 | 0 | 76 | 0 | 0 | 76 | **UNAVAILABLE** |
| 37 | `nippon-mf` | Nippon Life India Asset Management Ltd. | 1,870 | 554 | 1,316 | 593 | 0 | 1,277 | **PROD + ISO PARTIAL** (`+39` Oct-26) |
| 38 | `nj-mf` | NJ Mutual Fund | 25 | 0 | 25 | 25 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 39 | `old-bridge-mf` | Old Bridge Mutual Fund | 12 | 0 | 12 | 12 | 0 | 0 | **ISOLATED 100% VERIFIED** (`+12` Oct-26 ingested) |
| 40 | `pgim-india-mf` | PGIM India Mutual Fund | 199 | 0 | 199 | 199 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 41 | `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | 28 | 18 | 10 | 28 | 0 | 0 | **PROD + ISO 100% VERIFIED** (`+10` Oct-26) |
| 42 | `quant-mf` | quant Mutual Fund | 145 | 0 | 145 | 0 | 0 | 145 | **UNAVAILABLE** |
| 43 | `quantum-mf` | Quantum Mutual Fund | 44 | 44 | 0 | 44 | 0 | 0 | **PROD + ISO 100% VERIFIED** |
| 44 | `samco-mf` | Samco Mutual Fund | 29 | 29 | 0 | 29 | 0 | 0 | **PROD + ISO 100% VERIFIED** |
| 45 | `sbi-mf` | SBI Funds Management Limited | 494 | 276 | 218 | 3 | 274 | 217 | **PROD VERIFIED / ISO MIXED** (`274` marked historical) |
| 46 | `shriram-mf` | Shriram Mutual Fund | 39 | 0 | 39 | 39 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 47 | `sundaram-mf` | Sundaram Mutual Fund | 277 | 0 | 277 | 269 | 0 | 8 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 48 | `tata-mf` | Tata Mutual Fund | 407 | 217 | 190 | 359 | 18 | 30 | **PROD + ISO VERIFIED** (`+357` Oct-26; `18` closed historical remain) |
| 49 | `taurus-mf` | Taurus Mutual Fund | 36 | 0 | 36 | 0 | 0 | 36 | **UNAVAILABLE** |
| 50 | `the-wealth-company-mf` | The Wealth Company Mutual Fund | 49 | 0 | 49 | 49 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod; `+49` Oct-26) |
| 51 | `trust-mf` | Trust Mutual Fund | 48 | 0 | 48 | 0 | 0 | 48 | **UNAVAILABLE** |
| 52 | `unifi-mf` | Unifi Mutual Fund | 6 | 0 | 6 | 6 | 0 | 0 | **ISOLATED 100% VERIFIED** (Not in Prod) |
| 53 | `union-mf` | Union Mutual Fund | 151 | 0 | 151 | 148 | 0 | 3 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 54 | `uti-mf` | UTI Mutual Fund | 1,373 | 0 | 1,373 | 397 | 0 | 976 | **ISOLATED VERIFIED** (Not yet in Prod) |
| 55 | `whiteoak-capital-mf` | WhiteOak Capital Mutual Fund | 80 | 0 | 80 | 0 | 0 | 80 | **UNAVAILABLE** |
| 56 | `zerodha-case-mf` | Zerodha CASE Mutual Fund | 25 | 9 | 16 | 24 | 0 | 1 | **PROD + ISO VERIFIED** (`+12` Oct/Nov-26; only `154813` undisclosed) |
| | **TOTALS** | **56 AMCs** | **14,430** | **1,798** | **12,632** | **5,546** | **292** | **8,592** | **Prod: 16 AMCs \| Iso: 38 AMCs** |

---

## 4. Non-Fabrication & Blocked Scheme Classification

- **Zero Aggregator Substitution:** Third-party portals (`RupeeVest`, `Moneycontrol`, `ValueResearch`, `Tickertape`) are never promoted into `fund_holdings` as verified disclosures (`test_playwright_aggregator.mjs`: `8/8 PASS` — `NOT_STATUTORILY_VERIFIED`).
- **18 Unavailable AMCs in Isolated DB (`2,664` schemes total):** Re-verified live on `2026-12-08` via AMFI's official portfolio directory (`https://www.amfiindia.com/online-center/portfolio-disclosure`) and [sourceRegistry.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/scraper/sourceRegistry.js) without bypassing WAF/CAPTCHA/auth (remaining `5,928` unavailable schemes are closed/matured/undisclosed/FMP/IDCW plans inside the `38` active AMCs):
  - **WAF / Challenge / Non-Portfolio Download (`9`, `1,336` schemes):** `ask-mf` (`8`), `bandhan-mf` (`435`), `canara-robeco-mf` (`130`, WP/WAF/reCAPTCHA), `edelweiss-mf` (`312`, `403 Access Denied`), `iti-mf` (`114`), `navi-mf` (`76`, `wp-json` 404, 0 XLS), `quant-mf` (`145`, WAF / PDF notices / mislabeled HDFC `SchemeDashboard.xls`), `taurus-mf` (`36`, `404` + WAF), `whiteoak-capital-mf` (`80`).
  - **Dynamic SPA / AJAX / Zero Monthly Portfolio XLS (`6`, `1,304` schemes):** `alphagrep-mf` (`12`), `bank-of-india-mf` (`144`, dynamic AJAX dropdown), `jio-blackrock-mf` (`35`, `PENDING_NFO`), `kotak-mf` (`943`, SPA shell `stormcaster.js`), `mahindra-manulife-mf` (`122`, SPA shell), `trust-mf` (`48`, 947B SPA shell).
  - **NFO / Closed / DNS Unreachable (`3`, `24` schemes):** `choice-mf` (`10`, only `CAMS-Branches.xlsx`), `il-fs-mf` (`12`, `404` on `/financials.php` & `/other.php`), `lakshya-mf` (`2`, `PENDING_NFO`, `ENOTFOUND`).
- **SBI & Tata Isolated Vintage Observation:** In `mf_tracker_task4_isolated`, `tata-mf` now has `359` `PORTFOLIO_VERIFIED` (`2026-10-31`) schemes (`+357`, upgrading `199` previously `2024-09-30` historical schemes while preserving `2024-09-30` rows), leaving `292` `HISTORICAL_DISCLOSURE_ONLY` schemes (`274` `sbi-mf` + `18` `tata-mf`). In Production `mf_tracker`, `sbi-mf` (`276`) and `tata-mf` (`217`) carry `2026-09-30` verified schemes (`PRODUCTION_PROMOTION_PLAN.md` still blocks any downgrade on SBI).
