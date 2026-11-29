# PROMPT 6B — TATA HISTORICAL VS CURRENT RECONCILIATION
**Project:** India Mutual Fund Portfolio Tracker V2  
**Scheme Audited:** Tata Corporate Bond Fund (AMFI Code: `149355`, ISIN: `INF277KA1232`)  
**Database:** `mf_tracker_task4_isolated`  
**Execution Standard:** Dual-Snapshot Coexistence & Zero Historical Data Destruction  
**Timestamp:** 2026-11-19T12:20:00+05:30  

---

## 1. Executive Summary & Dual Snapshot Architecture

In accordance with PROMPT 6B instructions, the October 2026 portfolio disclosure was ingested into `mf_tracker_task4_isolated` **without overwriting or deleting** the historical September 2024 snapshot.

The Postgres database schema enforces:
```prisma
@@unique([mutualFundId, securityId, portfolioMonth], name: "unique_fund_security_month")
```
Because the composite uniqueness constraint includes `portfolioMonth`, holdings for distinct reporting months (`2024-09-30` and `2026-10-31`) coexist natively within `fund_holdings` for the same `mutualFundId` (`137`).

---

## 2. Comparative Analysis: Historical (2024) vs. Current (2026)

| Parameter | Historical Snapshot (Wave 1) | Current Snapshot (Prompt 6B Update) | Multi-Year Progression |
|:---|:---:|:---:|:---|
| **Portfolio Disclosure Month** | **2024-09-30** | **2026-10-31** | +25 Months (Historical to Current) |
| **Source Workbook File** | `71_tata_all_schemes_2024_09.xlsx` | `tata_all_schemes_2026_10.xlsx` | Master Monthly Disclosures |
| **Source File Location** | `backend/data/verified-disclosures/` | `backend/data/evidence-closure-task25g/` | Staged Project Workspace |
| **Workbook SHA-256 Hash** | `4846a63e861a0593...` | `895df20f157f6e0e...` | Cryptographically Verified |
| **Total Holdings in Database** | **88 holdings** | **56 holdings** | Portfolio consolidation (fewer, larger positions) |
| **Reported Net Assets (AUM)** | **₹2,241.4819 Cr** | **₹2,628.8005 Cr** | **+₹387.3186 Cr (+17.28% AUM Growth)** |
| **Calculated Valuation Sum** | ₹2,241.4819 Cr | ₹2,628.8005 Cr | **Exact Match (₹0.00 Delta)** |
| **Calculated Weight Sum** | **100.0000%** | **100.0000%** | **Exact 100% Convergence** |
| **Direct Plan NAV** | ₹11.8670 | ₹13.4048 | **+₹1.5378 (+12.96% Cumulative Return)** |
| **Corporate Bonds Count** | 71 holdings | 44 holdings | Consolidated higher-rated corporate debt |
| **Sovereign Debt (G-Secs/SDLs)**| 11 holdings | 5 holdings | Reduced sovereign allocation |
| **Money Market (CDs/CPs)** | 0 holdings | 2 holdings | Added Tier-1 bank CDs (NABARD, Canara Bank) |
| **Securitized Debt / PTCs** | 2 holdings | 4 holdings | SANSAR & India Universal trusts |
| **Repo in Corporate Debt** | 0.65% (₹14.66 Cr) | 7.35% (₹193.28 Cr) | Substantial increase in overnight corporate repo |
| **TREPS** | 3.92% (₹87.97 Cr) | 0.78% (₹20.42 Cr) | Shifted liquidity from TREPS to Repo |
| **Cash & Net Current Assets** | -2.33% (-₹53.86 Cr) | +2.73% (+₹72.38 Cr) | Positive cash balance |
| **Database Sync Log ID** | Log `2279` (SUCCESS) | Log `2282` (SUCCESS) | Both audit logs preserved in database |

---

## 3. Position-Level Reconciliation Matrix for Scheme 149355

### A. Historical Snapshot (2024-09-30) — Preserved
- **Holdings Count:** 88 records
- **Sum of `marketValueInInr`:** ₹22,41,48,19,328.76
- **Sum of `percentageOfNav`:** 100.0000%
- **Status in DB:** Preserved intact with `portfolio_month = '2024-09-30'`.

### B. Current Snapshot (2026-10-31) — Ingested
- **Holdings Count:** 56 records
- **Sum of `marketValueInInr`:** ₹26,28,80,04,761.18
- **Sum of `percentageOfNav`:** 100.0000%
- **Status in DB:** Ingested with `portfolio_month = '2026-10-31'`.

### C. Combined Scheme Record
- **Total Holdings for Fund ID 137:** **144 holdings** (88 historical + 56 current)
- **Duplicate Tuples (`fundId`, `securityId`, `portfolioMonth`):** **0**
- **Orphan Holdings:** **0**
- **Fund Master Record (`mutual_funds` ID 137):**
  - `portfolioStatus = 'PORTFOLIO_VERIFIED'`
  - `aumCrores = 2628.80`
  - `latestNav = 13.4048`
  - `navDate = 2026-10-31`
  - `planType = 'Direct'`
  - `optionType = 'IDCW'`

---

## 4. Architectural Verification of Time-Series Capabilities

1. **Front-End & API Compatibility:**
   - The API endpoint `GET /api/funds/:id` queries holdings ordered by `portfolioMonth DESC`. Consequently, it automatically surfaces the current October 2026 portfolio (`NAV: 13.4048`, `AUM: ₹2,628.80 Cr`, 56 positions) for active tracker displays.
   - Queries with a historical date filter (`WHERE portfolio_month = '2024-09-30'`) retrieve the historical 88-holding snapshot.
2. **Audit Trail Completeness:**
   - Both `batch_sync_logs` records (`2279` and `2282`) are linked to `mutualFundId = 137`, establishing a verifiable audit trail of how the fund transitioned from historical coverage to current coverage.
