# Task 3 — REQ-13 AMC Portfolio Disclosure Coverage (Final Evidence)

- **Previous Status:** `PARTIAL`
- **Final Status:** **`PARTIAL`** *(All local official archives verified; remaining `8,161` unavailable schemes are externally blocked)*
- **Production Writes (`mf_tracker`):** **`0`**

## 1. Scheme Counts (Reconciled to 14,430)
- **Isolated DB (`mf_tracker_task4_isolated`):**
  - `PORTFOLIO_VERIFIED`: **`5,977`** (`441,084` holdings)
  - `HISTORICAL_DISCLOSURE_ONLY`: **`292`**
  - `PORTFOLIO_UNAVAILABLE`: **`8,161`**
  - **Total:** **`14,430`**
- **Production DB (`mf_tracker`):** `1,798` verified, `12,632` unavailable (`105,511` holdings, `0` writes).

## 2. Local Archive & External Blocker Disposition
- **Already ingested local workbooks:** `49`
- **Unprocessed/quarantined local workbooks (`5`):** `dsp_fund_performance_oct2026.xlsx`, `1_ppfas_flexicap_2024_10.xlsx`, `3_nippon_smallcap_2024_10.xlsx`, `4_motilal_fof_2024_10.xlsx`, `5_icici_baf_2024_10.xlsx` — all quarantined/stale/unmapped from prior audits (`0` safe uningested local files remain).
- **Actual code fix applied (`backend/src/scraper/sourceRegistry.js`):** Fixed 4 broken/typo official AMC URLs:
  - `kotak-mf` (`943` schemes): `404` -> `https://www.kotakmf.com/Information/statutory-disclosure` (**`HTTP 200`**, `547,355` bytes)
  - `navi-mf` (`76` schemes): `404` -> `https://navi.com/mutual-fund/downloads/portfolio` (**`HTTP 200`**, `101,457` bytes)
  - `jio-blackrock-mf` (`35` schemes): `404` -> `https://www.jioblackrockamc.com` (**`HTTP 200`**, `422,601` bytes)
  - `whiteoak-capital-mf` (`80` schemes): typo `whiteoaktcapital.com` (`NETWORK_ERROR`) -> `https://mf.whiteoakamc.com/regulatory-disclosures/scheme-portfolios` (**`HTTP 403`**, WAF-protected official host)
- **External AMC probes (`17` unique blocked AMCs in `task3_external_amc_source_matrix.json`, matching `amcsWithZeroVerified: 17` in `req13_amc_exception_report.json`):** `NETWORK_ERROR: 3`, `HTTP_404_NOT_FOUND: 6`, `WAF_OR_BOT_CHALLENGE: 5`, `SPA_OR_DYNAMIC_NO_STATIC_XLSX_LINKS: 3` (`4,884` unavailable schemes across those `17` AMCs; note the 4 registry URL fixes above resolve 3 `404`s and 1 domain typo). Historical prose cited `15`, and historical-vs-current AMC-level diff is explicitly marked `UNRESOLVED` in [task3_historical_15_vs_current_17_reconciliation.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/task3_historical_15_vs_current_17_reconciliation.json) because no machine-readable 15-AMC list exists.
- **Remaining External Dependencies:** `17` probed inaccessible AMC portals (historical baseline: `15`), `48` unpublished NFOs, `8` Quant quarantined workbooks, `22` Groww `INE12F80PREF` sheets, `ICICI 120377` missing Sep-2026 workbook.
