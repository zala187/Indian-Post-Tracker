# Task 8 — Authentic Portfolio Holdings Report

- **Status:** **`PARTIAL`** (technical ingestion & 13 newly unlocked AMCs verified; 4 external AMCs remain unavailable)
- **Database queried:** `mf_tracker_task4_isolated` (**0 production writes**)

## Reconciled Coverage: Historical Baseline vs. Live Isolated DB

| Metric | Historical Report | Live Reconciled (`mf_tracker_task4_isolated`) | Delta |
| --- | ---: | ---: | ---: |
| Total Registered AMCs | `56` | **`56`** | `0` |
| Current-Only Verified AMCs | `15` | **`50`** | **`+35`** |
| Current & Historical AMCs | `2` | **`2`** | `0` |
| Historical-Only AMCs | `0` | **`0`** | `0` |
| Unavailable (Zero-Verified) AMCs | `39` | **`4`** | **`-35`** |
| `PORTFOLIO_VERIFIED` Schemes | — | **`6,200`** | — |
| `HISTORICAL_DISCLOSURE_ONLY` Schemes | — | **`292`** | — |
| `PORTFOLIO_UNAVAILABLE` Schemes | — | **`7,938`** | — |
| Total Schemes | — | **`14,430`** | — |
| Total Holdings Rows | — | **`454,799`** | — |
| Total Securities | — | **`8,214`** | — |

## External Blocker Register (4 Unavailable AMCs — `969` Schemes)

| AMC Code | AMC Name | Schemes | Blocker / Missing Source | Required External Action |
| --- | --- | ---: | --- | --- |
| `kotak-mf` | Kotak Mahindra AMC | `943` | Radware Bot Manager (`validate.perfdrive.com`) blocks automated access | Manual official workbook download (no WAF bypass) |
| `alphagrep-mf` | AlphaGrep Mutual Fund | `12` | Old URL `alphagrep.com/disclosures` `404`; `alphagrepim.com` unverified for MF `.xlsx` | Verify official MF disclosure feed / manual download |
| `il-fs-mf` | IL&FS Mutual Fund | `12` | Old URL `404`; `ilfsinfrafund.com/financials.html` requires manual/browser check | Obtain official portfolio workbook |
| `lakshya-mf` | Lakshya Mutual Fund | `2` | Old domain `ENOTFOUND`; `lakshyafunds.com` requires manual/browser check | Obtain official portfolio workbook |

## Other Documented Source Exceptions
- **8 Quant quarantined schemes** (`153426–153429`, `153705–153708`): `0` active holdings, awaiting corrected official Quant workbooks (`req13_quant_groww_nfo_reconciliation.json`).
- **Groww MF placeholder `INE12F80PREF`** & **`INEA102873IR`**: `0` active holdings, blocked by runtime `QUARANTINED_ISIN_PLACEHOLDERS` guard in `backend/src/scraper/ingestionService.js`.
- **Historical 48 unpublished NFOs**: zero fabricated holdings prior to first official AMC publication.

## Evidence References
- `backend/data/evidence-notion5/bulk_woc_navi_nov2026_import.json`
- `backend/data/evidence-notion5/bulk_boi_edel_bandhan_nov2026_import.json`
- `backend/data/evidence-notion5/bulk_iti_mahindra_trust_nov2026_import.json`
- `backend/data/evidence-notion5/bulk_taurus_jio_ask_nov2026_import.json`
- `backend/data/evidence-notion5/bulk_choice_nov2026_import.json`
- `backend/data/evidence-notion5/bulk_icici_nov2026_import.json`
- `backend/data/evidence-notion5/req13_quant_groww_nfo_reconciliation.json`
