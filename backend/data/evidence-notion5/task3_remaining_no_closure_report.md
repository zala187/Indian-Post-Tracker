# Task 3 Remaining NO Closure Batch — Report

- **Generated:** `2026-12-20`
- **Branch:** `backup-before-prisma-fix`
- **Database Writes:** `0` (strictly read-only against `mf_tracker_task4_isolated`; `mf_tracker` untouched)
- **Git Destructive Ops / Commits / Pushes:** None
- **Downloader Tests Repeated:** No (already `12/12 PASS`)

## Summary Matrix

| # | Workstream | Status | Records Resolved | Remaining External Action |
|---|---|---|---|---|
| 1 | **ICICI `120377` Derivative & Cash** | **PARTIAL** (all workbook/DB rows reconciled; no derivative rows stored in DB) | All `4/4` synthetic `CASH_EQUIVALENT` rows match `BAF` sheet (`mvDiffLakhs: 0`). All `100` `Derivative` rows parsed (`57` position/transaction rows, `0` ISIN cells). | Optional parser/schema decision if SEBI annexure derivative rows should be ingested separately from ISIN-bearing holdings. |
| 2 | **Quant (8 quarantined schemes)** | **NO** | DB metadata confirmed for all `8` (`153426–153429` quant Arbitrage Fund, `153705–153708` quant Equity Savings Fund, all `PORTFOLIO_UNAVAILABLE`, `navDate: 2026-12-04`). | Obtain revised official quant MF workbooks from `https://quantmutual.com/statutory-disclosures` resolving duplicate TREPS/NCA rows. |
| 3 | **Groww (22 `INE12F80PREF` sheets)** | **NO** | Tracked + untracked search confirmed `INE12F80PREF` exists only in summary/evidence prose (`INE12F801023` / `KISSHT` is a different ISIN in `EQUITY_L.csv`). `78_groww_monthly_portfolio_2024_09.xlsx` NOT substituted. | Provide the original Groww workbook(s) containing `INE12F80PREF` from the source archive/branch. |
| 4 | **48 Unpublished NFOs** | **NO** | `0` rows have `portfolioStatus = 'NOT_YET_PUBLISHED'` in DB (`PORTFOLIO_UNAVAILABLE` column). `37` attributed from `OFFICIAL_HOLDINGS_COVERAGE_REPORT.md` (`jio-blackrock-mf`: `35`, `lakshya-mf`: `2`); remaining `11` classified `D. Unknown`. | Provide the complete 48-row NFO manifest and verify first monthly portfolio publication. |
| 5 | **Kotak, WhiteOak, Navi** | **NO** | Official public disclosure URLs re-verified via web search; no static direct `.xlsx`/`.xls` links exposed without SPA/WAF. | Manual browser download from official portals into `backend/data/verified-disclosures/`. |

## Evidence Files Created in This Batch

- `backend/data/evidence-notion5/task3_icici_120377_derivative_and_cash_reconciliation.json`
- `backend/data/evidence-notion5/task3_db_nyp_and_quant_snapshot.json`
- `backend/data/evidence-notion5/task3_remaining_no_closure_report.md`

## ICICI `120377` Verification Highlights

- **Source workbook:** `ICICI Prudential Balanced Advantage Fund.xlsx` (`SHA-256: 79b93a165bc43fae5992ea7e3147c86d99b2f81d30d073f365ef97c5711825ce`, statement date `Portfolio as on Sep 30,2026`).
- **4 Synthetic `CASH_EQUIVALENT` rows (`mvDiffLakhs: 0`):**
  1. `SYN-RBI-REV-REPO` ↔ `BAF` row `252` (`Reverse Repo`): `49,999.71` lakhs (`pctDiff: -0.0003%`)
  2. `SYN-TREPS-MKT` ↔ `BAF` row `262` (`TREPS`): `210,710.75` lakhs (`pctDiff: -0.0001%`)
  3. `SYN-CASHMARGINDE` ↔ `BAF` row `265` (`Cash Margin - Derivatives`): `20,403.7444` lakhs (`pctDiff: +0.0003%`)
  4. `SYN-NET-RECEIVABLES` ↔ `BAF` row `267` (`Net Current Assets`): `-10,157.5704` lakhs (`pctDiff: +0.0002%`)
- **Why DB reported 0 ISIN-bearing derivative rows:** The `Derivative` sheet uses SEBI annexure format (`EQDWTO`, underlying security name, Long/(Short), prices, margin/notional/P&L in ₹ Lakhs) with `0` ISIN cells across all `100` rows. Isolated DB holds `EQUITY: 114`, `DEBT: 96`, `CASH_EQUIVALENT: 7` (`0` `DERIVATIVE` assetType rows).
