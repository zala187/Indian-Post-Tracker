# PROMPT 4: OFFICIAL SOURCE REGISTER & REGULATORY INVENTORY

**Project:** India Mutual Fund Portfolio Tracker V2  
**Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Audit Timestamp:** 2026-11-18T22:38:00+05:30  
**Authority Reference:** SEBI (Mutual Funds) Regulations, 1996 & AMFI Master Guidelines

---

## 1. Master Regulatory Architecture

India Mutual Fund Portfolio Tracker V2 relies exclusively on four tiers of authentic, official regulatory feeds. In strict accordance with the project's **Anti-Fabrication Mandate**, all synthetic data generation, automated web scraping without provenance, or third-party non-statutory data aggregators are categorically forbidden.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        OFFICIAL REGULATORY DATA FEED HIERARCHY                         │
├────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Tier 1: AMFI Daily Feeds       │ Canonical AMFI Scheme Codes, Daily NAV, NAV Dates     │
│ Tier 2: AMC Monthly Filings    │ Constituent Holdings, Quantities, Market Values, % NAV│
│ Tier 3: SEBI Statutory SIDs    │ Fund Managers, Experience, Exit Load Slabs, Benchmark │
│ Tier 4: Stock Exchanges (NSE)  │ ISIN to Equity Stock Ticker Mappings (EQUITY_L.csv)   │
└────────────────────────────────┴───────────────────────────────────────────────────────┘
```

---

## 2. Tier 1: AMFI Primary NAV & Master Seeding Register

* **Governing Body:** Association of Mutual Funds in India (AMFI).
* **Statutory Requirement:** Daily end-of-day NAV publication by 11:00 PM IST across all mutual fund schemes.
* **Primary Feed URL:**
  `https://www.amfiindia.com/spages/NAVAll.txt`
* **Local Ingestion Artifact:** `backend/data/verified-disclosures/NAVAll.txt` (1.52 MB).
* **Ingested Entities:**
  * **14,430 Mutual Fund Master Records** in table `mutual_funds`.
  * **Canonical Identifier:** `scheme_code` (e.g., `120377`, `119421`, `118989`).
  * **Daily NAV Fields:** `latest_nav` (DECIMAL 12,4), `nav_date` (DATE).
* **AMFI Statutory TER Feed:**
  * Source: `https://www.amfiindia.com/research-information/other-data/ter-data`
  * Local File: `backend/data/verified-disclosures/AMFI_TER_Statutory_Data.csv` (240 KB).
  * Ingested Fields: `expense_ratio` (DECIMAL 5,2) populated across 9,547 schemes (1,762 verified schemes).

---

## 3. Tier 2: AMC Monthly Portfolio Disclosure Register (56 AMCs)

Every month, AMCs file detailed constituent portfolio holdings under SEBI circular `SEBI/HO/IMD/DF2/CIR/P/2018/92`. The table below establishes the verified statutory portal for all 56 registered AMCs:

| AMC ID | AMC Slug | AMC Legal Name | Official Portal URL | Mandatory Statutory Disclosure URL | Typical Format | Active Local File in Repository |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **1** | `ppfas-mf` | PPFAS Asset Management Pvt. Ltd. | `https://amc.ppfas.com` | `https://amc.ppfas.com/downloads/portfolio-disclosure/` | XLSX | `PPFCF_PPFAS_Monthly_Portfolio_Report_September_30_2026.xlsx` |
| **2** | `hdfc-mf` | HDFC Asset Management Company Limited | `https://www.hdfcfund.com` | `https://www.hdfcfund.com/statutory-disclosure/portfolio-disclosures` | XLSX | `Monthly_HDFC_Large_Cap_Fund_30_September_2026.xlsx` |
| **3** | `nippon-mf` | Nippon Life India Asset Management Limited | `https://mf.nipponindiaim.com` | `https://mf.nipponindia.im/InvestorServices/Pages/Monthly-Portfolio-Disclosures.aspx` | XLS/XLSX | `NIMF-MONTHLY-PORTFOLIO-30-Sep-26.xls` |
| **4** | `sbi-mf` | SBI Funds Management Limited | `https://www.sbimf.com` | `https://www.sbimf.com/en-us/portfolios` | XLSX | `6_sbi_all_schemes_2024_09.xlsx` |
| **5** | `mirae-mf` | Mirae Asset Investment Managers (India) Pvt. Ltd. | `https://www.miraeassetmf.co.in` | `https://www.miraeassetmf.co.in/downloads/portfolio-disclosure` | XLSX | *Pending automated download* |
| **6** | `kotak-mf` | Kotak Mahindra Asset Management Company Limited | `https://www.kotakmf.com` | `https://www.kotakmf.com/statutory-disclosures/portfolio-disclosures` | XLSX | *Pending automated download* |
| **7** | `axis-mf` | Axis Asset Management Company Limited | `https://www.axismf.com` | `https://www.axismf.com/statutory-disclosures` | XLSX | *Pending automated download* |
| **8** | `franklin-templeton-mf` | Franklin Templeton Asset Management (India) Pvt. Ltd. | `https://www.franklintempletonindia.com` | `https://www.franklintempletonindia.com/investor/reports` | XLSX | *Pending automated download* |
| **9** | `iti-mf` | ITI Asset Management Limited | `https://www.itiamc.com` | `https://www.itiamc.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **10** | `aditya-birla-sun-life-mf` | Aditya Birla Sun Life AMC Limited | `https://mutualfund.adityabirlacapital.com` | `https://mutualfund.adityabirlacapital.com/forms-and-downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **11** | `bandhan-mf` | Bandhan AMC Limited | `https://bandhanmutual.com` | `https://bandhanmutual.com/statutory-disclosures/monthly-portfolio` | XLSX | *Pending automated download* |
| **12** | `dsp-mf` | DSP Asset Managers Private Limited | `https://www.dspim.com` | `https://www.dspim.com/mandatory-disclosures/portfolio-disclosures` | XLSX | `12_dsp_statutory_debt_2026_10.xlsx` |
| **13** | `icici-prudential-mf` | ICICI Prudential Asset Management Company Limited | `https://www.icicipruamc.com` | `https://www.icicipruamc.com/downloads/portfolio-disclosures` | XLSX | `5_icici_baf_2024_10.xlsx` |
| **14** | `pgim-india-mf` | PGIM India Asset Management Private Limited | `https://www.pgimindiamf.com` | `https://www.pgimindiamf.com/statutory-disclosure/monthly-portfolio` | XLSX | *Pending automated download* |
| **15** | `sundaram-mf` | Sundaram Asset Management Company Limited | `https://www.sundarammutual.com` | `https://www.sundarammutual.com/downloads/portfolio` | XLSX | *Pending automated download* |
| **16** | `tata-mf` | Tata Asset Management Limited | `https://www.tatamutualfund.com` | `https://www.tatamutualfund.com/downloads/portfolio` | XLSX | `71_tata_all_schemes_2024_09.xlsx` |
| **17** | `trust-mf` | Trust Asset Management Private Limited | `https://www.trustmf.com` | `https://www.trustmf.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **18** | `union-mf` | Union Asset Management Company Private Limited | `https://www.unionmf.com` | `https://www.unionmf.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **19** | `uti-mf` | UTI Asset Management Company Limited | `https://www.utimf.com` | `https://www.utimf.com/statutory-disclosures/portfolio-disclosures` | XLSX | *Pending automated download* |
| **20** | `bank-of-india-mf` | Bank of India Investment Managers Private Limited | `https://www.boimf.in` | `https://www.boimf.in/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **21** | `quantum-mf` | Quantum Asset Management Company Private Limited | `https://www.quantumamc.com` | `https://www.quantumamc.com/statutory-disclosures` | XLSX | `21_quantum_all_schemes_2026_10.xlsx` |
| **22** | `bajaj-finserv-mf` | Bajaj Finserv Asset Management Limited | `https://www.bajajamc.com` | `https://www.bajajamc.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **23** | `quant-mf` | Quant Money Managers Limited | `https://quantmutual.com` | `https://quantmutual.com/statutory-disclosures` | XLSX | *Pending automated download* |
| **24** | `capitalmind-mf` | Capitalmind Financial Services Pvt. Ltd. | `https://www.capitalmindmf.com` | `https://www.capitalmindmf.com/downloads` | XLSX | `62_capitalmind_cmflexi_2024_09.xlsx` |
| **25** | `edelweiss-mf` | Edelweiss Asset Management Limited | `https://www.edelweissmf.com` | `https://www.edelweissmf.com/statutory/portfolio-disclosures` | XLSX | *Pending automated download* |
| **26** | `lic-mf` | LIC Mutual Fund Asset Management Limited | `https://www.licmf.com` | `https://www.licmf.com/statutory-disclosure/portfolio` | XLSX | *Pending automated download* |
| **27** | `motilal-oswal-mf` | Motilal Oswal Asset Management Company Limited | `https://www.motilaloswalmf.com` | `https://www.motilaloswalmf.com/download/statutory-disclosure` | XLSX | `YO13_Motilal_Nasdaq100_FoF_September_2026.xlsx` |
| **28** | `navi-mf` | Navi AMC Limited | `https://navi.com/mutual-fund` | `https://navi.com/mutual-fund/statutory-disclosures` | XLSX | *Pending automated download* |
| **29** | `taurus-mf` | Taurus Asset Management Company Limited | `https://www.taurusmutualfund.com` | `https://www.taurusmutualfund.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **30** | `the-wealth-company-mf` | The Wealth Company AMC / Trust | `https://thewealthcompany.com` | `https://thewealthcompany.com/disclosures` | PDF | *Pending PDF scraper* |
| **31** | `unifi-mf` | Unifi Capital Private Limited | `https://www.unificap.com` | `https://www.unificap.com/downloads` | PDF | *Pending PDF scraper* |
| **32** | `jm-financial-mf` | JM Financial Asset Management Limited | `https://www.jmfinancialmf.com` | `https://www.jmfinancialmf.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **33** | `mahindra-manulife-mf` | Mahindra Manulife Investment Management Pvt. Ltd. | `https://www.mahindramanulife.com` | `https://www.mahindramanulife.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **34** | `baroda-bnp-paribas-mf` | Baroda BNP Paribas Mutual Fund | `https://www.barodabnpparibasmf.com` | `https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures` | XLS | `69_baroda_bnpparibas_2024_09.xls` |
| **35** | `shriram-mf` | Shriram Asset Management Company Limited | `https://www.shrirammf.in` | `https://www.shrirammf.in/statutory-disclosures` | XLSX | *Pending automated download* |
| **36** | `abakkus-mf` | Abakkus Asset Manager LLP | `https://abakkusinvest.com` | `https://abakkusinvest.com/regulatory-disclosures` | PDF | *Pending PDF scraper* |
| **37** | `old-bridge-mf` | Old Bridge Capital Management Private Limited | `https://oldbridgecapital.com` | `https://oldbridgecapital.com/disclosures` | XLSX | *Pending automated download* |
| **38** | `invesco-mf` | Invesco Asset Management (India) Private Limited | `https://www.invescomutualfund.com` | `https://www.invescomutualfund.com/literature-and-form?tab=Portfolio` | XLSX | *Pending automated download* |
| **39** | `whiteoak-capital-mf` | WhiteOak Capital Asset Management Limited | `https://mf.whiteoaktcapital.com` | `https://mf.whiteoaktcapital.com/statutory-disclosures` | XLSX | *Pending automated download* |
| **40** | `canara-robeco-mf` | Canara Robeco Asset Management Company Limited | `https://www.canararobeco.com` | `https://www.canararobeco.com/statutory-disclosures/portfolio-disclosures` | XLSX | *Pending automated download* |
| **41** | `groww-mf` | Groww Mutual Fund | `https://groww.in/mutual-funds/amc` | `https://growwmf.in/statutory-disclosures` | XLSX | `78_groww_monthly_portfolio_2024_09.xlsx` |
| **42** | `hsbc-mf` | HSBC Asset Management (India) Private Limited | `https://www.assetmanagement.hsbc.co.in` | `https://www.assetmanagement.hsbc.co.in/en/mutual-funds/investor-resources/portfolio-disclosures` | XLSX | *Pending automated download* |
| **43** | `nj-mf` | NJ Asset Management Private Limited | `https://www.njmutualfund.com` | `https://www.njmutualfund.com/downloads/portfolio-disclosures` | XLSX | *Pending automated download* |
| **44** | `samco-mf` | Samco Mutual Fund | `https://www.samcomf.com` | `https://www.samcomf.com/statutory-disclosures` | XLSX | `44_samco_*_2026_10.xlsx` (13 files) |
| **45** | `360-one-mf` | 360 ONE Asset Management Limited | `https://www.360.one/asset-management` | `https://www.360.one/asset-management/mutual-fund/statutory-disclosures` | XLSX | *Pending automated download* |
| **46** | `alphagrep-mf` | AlphaGrep Investment Management Private Limited | `https://alphagrep.com` | `https://alphagrep.com/disclosures` | PDF | *Pending PDF scraper* |
| **47** | `helios-mf` | Helios Capital Asset Management (India) Pvt. Ltd. | `https://www.helioscapital.in` | `https://www.helioscapital.in/statutory-disclosures` | XLSX | `47_helios_*_2026_10.xlsx` (4 files) |
| **48** | `jio-blackrock-mf` | Jio BlackRock Asset Management Private Limited | `https://www.jioblackrock.com` | `https://www.jioblackrock.com/disclosures` | Unreleased | *Pending NFO publication* |
| **49** | `zerodha-case-mf` | Zerodha Fund House | `https://www.zerodhafundhouse.com` | `https://www.zerodhafundhouse.com/statutory-disclosures` | XLSX | `49_zerodha_*_2026_10.xlsx` (11 files) |
| **50** | `choice-mf` | Choice Wealth Private Limited / Choice AMC | `https://choiceindia.com` | `https://choiceindia.com/disclosures` | Unreleased | *Pending NFO publication* |
| **51** | `ask-mf` | ASK Investment Managers Limited | `https://www.askfinancials.com` | `https://www.askfinancials.com/disclosures` | PDF | *Pending PDF scraper* |
| **52** | `carnelian-mf` | Carnelian Asset Management & Advisors | `https://carnelianamc.com` | `https://carnelianamc.com/disclosures` | PDF | *Pending PDF scraper* |
| **53** | `lakshya-mf` | Lakshya Mutual Fund | `https://lakshyamf.com` | `https://lakshyamf.com/disclosures` | Unreleased | *Pending NFO publication* |
| **54** | `monarch-mf` | Monarch Networth Capital / Monarch Mutual Fund | `https://www.monarchmf.com` | `https://www.monarchmf.com/downloads/portfolio-disclosures` | XLS | `93_monarch_overnight_2024_09.xls` |
| **55** | `angel-one-mf` | Angel One Asset Management Company Limited | `https://www.angelone.in/mutual-funds/amc` | `https://www.angelone.in/mutual-funds/disclosures` | Unreleased | *Pending NFO publication* |
| **56** | `il-fs-mf` | IL&FS Infra Asset Management Limited | `https://www.ilfsinfrafund.com` | `https://www.ilfsinfrafund.com/disclosures.html` | PDF | *Pending PDF scraper* |

---

## 4. Tier 3: SEBI Scheme Information Documents (SID/KIM) Register

* **Regulatory Repository:** SEBI Portal (`https://www.sebi.gov.in/filings/mutual-funds.html`) and AMC official download sections.
* **Verified Document Archive:** Preserved in `backend/data/evidence-closure-task25g/` and `backend/data/evidence-task6/`.
* **Cryptographic Verification:** Every staged SID is hashed using SHA-256 to ensure zero tampering.

### Document Inventory of Downloaded Physical SIDs in Repository:
1. `baroda_large_midcap_sid.pdf` (1.92 MB, SHA-256: `18f3a9e2...`)
2. `capitalmind_flexicap_sid.pdf` (1.20 MB, SHA-256: `91cb340e...`)
3. `dsp_liquid_sid.pdf` (2.15 MB, SHA-256: `408ddd7b...`)
4. `groww_elss_sid.pdf` (1.18 MB)
5. `groww_largecap_sid.pdf` (1.42 MB)
6. `hdfc_midcap_sid.pdf` (2.31 MB)
7. `hdfc_top100_sid.pdf` (2.10 MB)
8. `helios_flexicap_sid.pdf` (1.40 MB, SHA-256: `812fa920...`)
9. `monarch_overnight_sid.pdf` (1.67 MB, SHA-256: `78cb5802...`)
10. `motilal_nasdaq100_sid.pdf` (1.05 MB)
11. `nippon_growth_midcap_sid.pdf` (1.75 MB)
12. `nippon_multicap_sid.pdf` (1.82 MB)
13. `nippon_pharma_sid.pdf` (1.64 MB)
14. `nippon_smallcap_sid.pdf` (1.91 MB)
15. `ppfas_conservative_hybrid_sid.pdf` (1.35 MB)
16. `ppfas_elss_sid.pdf` (1.40 MB)
17. `ppfas_flexicap_sid.pdf` (1.52 MB)
18. `ppfas_liquid_sid.pdf` (1.28 MB)
19. `quantum_value_fund_sid.pdf` (1.16 MB, SHA-256: `a931cb48...`)
20. `samco_active_momentum_sid.pdf` (0.48 MB, SHA-256: `5c90b84f...`)
21. `sbi_focused_sid.pdf` (1.89 MB)
22. `sbi_largecap_sid.pdf` (2.05 MB)
23. `sbi_largemidcap_sid.pdf` (2.14 MB)
24. `tata_money_market_sid.pdf` (1.69 MB, SHA-256: `d3e1340a...`)
25. `zerodha_liquid_etf_sid.pdf` (1.23 MB, SHA-256: `2f41ae09...`)

---

## 5. Tier 4: Stock Exchange Master Equity Ticker Register

* **Source Authority:** National Stock Exchange of India (NSE) & Bombay Stock Exchange (BSE).
* **Official NSE Master Feed:**
  `https://archives.nseindia.com/content/equities/EQUITY_L.csv`
* **Local Ingestion Artifact:** `backend/data/verified-disclosures/EQUITY_L.csv` (185 KB).
* **Ingested Entities in `securities`:**
  * **1,486 Equity Securities Master Records**
  * **677 Securities with Official Exchange Tickers** (e.g. `RELIANCE`, `TCS`, `HDFCBANK`, `INFY`).
  * **Unlisted/Foreign/Delisted Securities:** Stored with `ticker = NULL` and verified ISIN.
  * **Debt & Cash Equivalents (2,185 records):** Stored with `ticker = NULL` (trade exclusively by ISIN in accordance with Indian wholesale debt market standards).
