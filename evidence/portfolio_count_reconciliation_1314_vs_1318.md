# Complete Three-Way Scheme Count Reconciliation: 1,314 vs 1,318 vs 1,798

> **Core Audit Finding (All 14,430 Mutual Fund Schemes Mathematically Accounted For)**:
> 1. **1,314 vs 1,318 ($Delta = 4$)**: Both figures come from the **isolated database (`mf_tracker_task4_isolated`)** at different points in time. Earlier test baselines (`backend/scripts/test-reporting-month.js` and `test_api_filters.mjs`) recorded **1,318** `PORTFOLIO_VERIFIED` schemes ($266\text{ Oct 2026} + 1,052\text{ Sep 2026}$). Currently, `mf_tracker_task4_isolated` has **1,314** `PORTFOLIO_VERIFIED` schemes ($266\text{ Oct 2026} + 1,048\text{ Sep 2026}$). The exact **4-scheme difference** is `130496`, `130497`, `130498`, `130499` (HDFC Large & Mid Cap Fund), which have `FAILED` sync logs and `PORTFOLIO_UNAVAILABLE` (0 holdings) in `mf_tracker_task4_isolated`.
> 2. **1,314 vs 1,798 ($Delta = +484$)**: **1,314** (`mf_tracker_task4_isolated`) and **1,798** (`mf_tracker` Production, Read-Only) are **NOT directly comparable** as current 2026 verified counts, because Production `mf_tracker` does not segregate `HISTORICAL_DISCLOSURE_ONLY` schemes. In Production, **490** schemes that hold historical `2024-09-30` data in Isolated DB remain tagged `PORTFOLIO_VERIFIED` with `portfolio_month = 2026-09-30`.
> 3. **Exact Mathematical Bridge ($1,314 \rightarrow 1,798$)**:
>    $$1,314\text{ (Isolated Verified)} + 490\text{ (Historical in ISO, Verified in PROD)} + 4\text{ (HDFC 130496–130499 in PROD)} - 10\text{ (Newly verified in ISO only)} = \mathbf{1,798\text{ (Production Verified)}}$$
>    $$\Delta = +490 + 4 - 10 = \mathbf{+484\text{ schemes}}$$

---

## 1. Status Counts & Holdings Breakdown by Database

| Database Identity | `PORTFOLIO_VERIFIED` | `HISTORICAL_DISCLOSURE_ONLY` | `PORTFOLIO_UNAVAILABLE` | Total Schemes | Reporting Month Breakdown (Verified / Historical) |
|:---|:---:|:---:|:---:|:---:|:---|
| **Isolated DB (Current)** (`mf_tracker_task4_isolated`) | **1,314** | **491** | **12,625** | **14,430** | Oct 2026: 266 (11,930 rows)<br>Sep 2026: 1,048 (70,861 rows)<br>Sep 2024: 491 historical (23,345 rows) + 1 dual-period `149355` (88 rows) = 23,433 rows |
| **Isolated DB (Earlier Snapshot)** (`test-reporting-month.js`) | **1,318** | **491** | **12,621** | **14,430** | Oct 2026: 266<br>Sep 2026: 1,052<br>Historical: 491 |
| **Production DB (Read-Only)** (`mf_tracker`) | **1,798** | **0** | **12,632** | **14,430** | Oct 2026: 261 (11,262 rows)<br>Sep 2026: 1,537 (94,249 rows)<br>Sep 2024: 0 (not segregated) |

---

## 2. Complete Cross-Tabulation of All 14,430 Schemes (Isolated vs Production)

| Isolated DB Status | Production DB Status | Scheme Count | Explanation |
|:---|:---|:---:|:---|
| `PORTFOLIO_VERIFIED` | `PORTFOLIO_VERIFIED` | **1,304** | Verified in both databases |
| `HISTORICAL_DISCLOSURE_ONLY` | `PORTFOLIO_VERIFIED` | **490** | Segregated as 2024-09-30 historical in Isolated DB; still marked `PORTFOLIO_VERIFIED` (2026-09-30) in Production DB |
| `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_VERIFIED` | **4** | HDFC Large & Mid Cap Fund (`130496`, `130497`, `130498`, `130499`) — `FAILED`/0 holdings in Isolated DB; `SUCCESS`/81 holdings each in Production DB |
| `PORTFOLIO_VERIFIED` | `PORTFOLIO_UNAVAILABLE` | **10** | Newly ingested/verified in Isolated DB during testing; untouched (`PORTFOLIO_UNAVAILABLE`) in frozen Production DB |
| `HISTORICAL_DISCLOSURE_ONLY` | `PORTFOLIO_UNAVAILABLE` | **1** | SBI Focused Fund Direct IDCW (`119834`) — 31 historical holdings (2024-09-30) in Isolated DB; 0 holdings in Production DB |
| `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` | **12,621** | Unavailable in both databases |
| **Total** | | **14,430** | **$1,304 + 490 + 4 + 10 + 1 + 12,621 = 14,430$** |

---

## 3. Exact Scheme Lists for Reconciling Groups

### 3.1 Four Schemes Unavailable in Isolated DB, Verified in Production (4)
Explains both `1,314 vs 1,318` and the $+4$ component of `1,314 vs 1,798`:
- **130496**: HDFC Large & Mid Cap Fund (Regular - Growth) — Isolated: `PORTFOLIO_UNAVAILABLE` (0 rows, `FAILED` log `2026-11-09T18:49:49Z`) | Prod: `PORTFOLIO_VERIFIED` (81 rows, `2026-09-30`)
- **130497**: HDFC Large & Mid Cap Fund (Regular - IDCW) — Isolated: `PORTFOLIO_UNAVAILABLE` (0 rows) | Prod: `PORTFOLIO_VERIFIED` (81 rows, `2026-09-30`)
- **130498**: HDFC Large & Mid Cap Fund (Direct - Growth) — Isolated: `PORTFOLIO_UNAVAILABLE` (0 rows) | Prod: `PORTFOLIO_VERIFIED` (81 rows, `2026-09-30`)
- **130499**: HDFC Large & Mid Cap Fund (Direct - IDCW) — Isolated: `PORTFOLIO_UNAVAILABLE` (0 rows) | Prod: `PORTFOLIO_VERIFIED` (81 rows, `2026-09-30`)

### 3.2 Ten Schemes Verified Only in Isolated DB, Unavailable in Production (10)
Explains the $-10$ component of `1,314 vs 1,798`:
1. **149355** — Tata Corporate Bond Fund (ISO: `2024-09-30` & `2026-10-31`)
2. **149361** — Tata Corporate Bond Fund (ISO: `2026-10-31`)
3. **152156** — Zerodha CASE Nifty LargeMidcap 250 Index Fund (ISO: `2026-10-31`)
4. **152157** — Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund (ISO: `2026-10-31`)
5. **153171** — Baroda BNP Paribas Children's Fund (ISO: `2026-09-30`)
6. **153536** — Baroda BNP Paribas Income Plus Arbitrage Active Fund of Funds (ISO: `2026-09-30`)
7. **153552** — Baroda BNP Paribas Multi Asset Active Fund of Funds (ISO: `2026-09-30`)
8. **153821** — Groww Multi Asset Allocation Fund (ISO: `2026-09-30`)
9. **153905** — Zerodha CASE Nifty 50 ETF (ISO: `2026-10-31`)
10. **154320** — Groww Arbitrage Fund (ISO: `2026-09-30`)

### 3.3 One Scheme Historical-Only in Isolated DB, Unavailable in Production (1)
- **119834** — SBI FOCUSED FUND (Direct - IDCW) — Isolated: `HISTORICAL_DISCLOSURE_ONLY` (31 rows, `2024-09-30`) | Prod: `PORTFOLIO_UNAVAILABLE` (0 rows)

### 3.4 Full Machine-Readable Scheme-Code Lists
All 1,304 verified-in-both codes, all 490 historical-in-ISO/verified-in-PROD codes, the 4 HDFC codes, the 10 ISO-only codes, and `119834` are exported in:
- [evidence/scheme_reconciliation_1314_vs_1318_vs_1798.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/evidence/scheme_reconciliation_1314_vs_1318_vs_1798.json)
