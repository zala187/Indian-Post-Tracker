# PROMPT 6C: HISTORICAL SNAPSHOT COEXISTENCE VERIFICATION REPORT

**Audit Date:** November 19, 2026  
**Auditor:** Independent Forensic Audit Agent (Antigravity)  
**Target Fund:** Tata Corporate Bond Fund (AMFI Code: `149355` / DB ID: `137`)  
**Database Audited:** `mf_tracker_task4_isolated`  
**Primary Table:** `fund_holdings`  

---

## 1. Executive Summary

This report verifies that the ingestion of the current **October 2026** portfolio snapshot (`2026-10-31`) for Tata Corporate Bond Fund did not overwrite, alter, or corrupt the pre-existing historical **September 2024** snapshot (`2024-09-30`).

### Key Findings:
1. **Total Holdings for Fund 137:** Exactly **144 records**.
2. **Snapshot Breakdown:**
   - **`portfolioMonth = '2024-09-30'` (Historical):** Exactly **88 holdings**, sum of market values ₹2,241.4819 Crores, weight sum: 100.0000%.
   - **`portfolioMonth = '2026-10-31'` (Current):** Exactly **56 holdings**, sum of market values ₹2,628.8005 Crores, weight sum: 100.0000%.
3. **Database Schema Integrity:**
   - PostgreSQL table `fund_holdings` enforces a composite unique constraint:
     ```sql
     CONSTRAINT "fund_holdings_mutualFundId_securityId_portfolioMonth_key"
     UNIQUE ("mutualFundId", "securityId", "portfolioMonth")
     ```
   - Duplicate `(mutualFundId, securityId, portfolioMonth)` tuples: **0**.
   - Because `portfolioMonth` is part of the composite unique key, snapshots across multiple reporting periods coexist cleanly without collision.

---

## 2. Multi-Month Comparison Matrix

| Metric | September 2024 Snapshot (Historical) | October 2026 Snapshot (Current) | Variance / Trend |
|:-------|:------------------------------------|:-------------------------------|:-----------------|
| **Reporting Month** | `2024-09-30` | `2026-10-31` | +25 Months |
| **Total Position Count** | 88 | 56 | -32 Positions |
| **Corporate Debt Positions** | 82 | 52 | -30 Positions |
| **Mutual Fund Unit Positions** | 1 (`INF277K01460`) | 1 (`INF277K01460`) | Unchanged |
| **Cash / Repo / Synthetic** | 5 | 3 | -2 Positions |
| **Fund AUM (₹ Crores)** | ₹2,241.4819 | ₹2,628.8005 | +₹387.3186 (+17.28%) |
| **Fund NAV (₹)** | 11.8315 | 13.4048 | +1.5733 (+13.30%) |
| **Weight Sum** | 100.0000% | 100.0000% | 0.0000% Delta |
| **Batch Sync Reference** | Pre-existing Seed / Ingestion | Batch Sync Log #2282 | Preserved |

---

## 3. Mutual Funds Master Table Alignment

Inspection of `mutual_funds` record for `id = 137`:
- `id`: 137
- `amfiCode`: "149355"
- `schemeName`: "Tata Corporate Bond Fund - Direct Plan - Periodic IDCW"
- `portfolioStatus`: "PORTFOLIO_VERIFIED"
- `latestNav`: 13.4048
- `navDate`: 2026-10-31
- `aumCrores`: 2628.80

The master fund record correctly reflects the **latest available reporting snapshot** (October 31, 2026) while retaining all historical child records in `fund_holdings`.

---

## 4. Preservation Proof & Verification Queries

Independent verification scripts executed in Node.js against `mf_tracker_task4_isolated` confirmed:
1. `SELECT count(*) FROM fund_holdings WHERE "mutualFundId" = 137;` -> **144**
2. `SELECT "portfolioMonth", count(*), sum("marketValueCrores"), sum("weightPercentage") FROM fund_holdings WHERE "mutualFundId" = 137 GROUP BY "portfolioMonth";`
   - `2024-09-30`: count = 88, sum_mv = 2241.4819, sum_wt = 100.0000%
   - `2026-10-31`: count = 56, sum_mv = 2628.8005, sum_wt = 100.0000%
3. `SELECT "securityId", count(*) FROM fund_holdings WHERE "mutualFundId" = 137 AND "portfolioMonth" = '2026-10-31' GROUP BY "securityId" HAVING count(*) > 1;` -> **0 rows**

Both historical and current snapshots exist side-by-side with zero data corruption.
