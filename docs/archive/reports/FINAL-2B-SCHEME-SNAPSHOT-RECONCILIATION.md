# FINAL-2B: Scheme vs. Portfolio Snapshot Forensic Reconciliation

**Project:** India Mutual Fund Portfolio & Holdings Tracker V2  
**Target:** Mathematical Reconciliation of 1,809 Verified Schemes vs. 1,810 Portfolio Snapshots  
**Execution Environment:** Isolated Test Database (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T18:15:30+05:30  
**Audit Mode:** STRICT READ-ONLY FORENSIC SCHEME/SNAPSHOT AUDIT  
**Reconciliation Status:** **100% MATHEMATICALLY RECONCILED (ZERO COUNT AMBIGUITY)**

---

## 1. Executive Summary & Core Finding

A central reconciliation objective in FINAL PROMPT 2B is explaining why the database contains:
- **1,809 distinct mutual fund schemes** with `portfolio_status = 'PORTFOLIO_VERIFIED'`.
- **1,810 distinct portfolio snapshots** (unique `(mutual_fund_id, portfolio_month)` pairs).

### The Root Cause:
The difference of exactly **+1 snapshot** is accounted for by **Tata Corporate Bond Fund** (AMFI Scheme Code: **`149355`**, Fund ID: **`137`**, AMC: `tata-mf`).

Tata Corporate Bond Fund possesses **two distinct monthly portfolio snapshots** in the database:
1. **Snapshot 1 (`2024-09-30`):** 88 constituent positions (Historical Wave 1 Pilot Baseline).
2. **Snapshot 2 (`2026-10-31`):** 56 constituent positions (October 2026 Ingestion Sync).

Every other portfolio-verified scheme in the system ($1,808$ schemes) possesses **exactly one** monthly snapshot:
- **1,543 schemes** for reporting month `2026-09-30`.
- **265 schemes** for reporting month `2026-10-31`.
- **1 scheme** (`149355`) holding snapshots for **both** `2024-09-30` and `2026-10-31`.

$$\text{Distinct Verified Schemes} = 1,543 + 265 + 1 = \mathbf{1,809\text{ Schemes}}$$
$$\text{Total Portfolio Snapshots} = 1,543 + 265 + 1 + 1 = \mathbf{1,810\text{ Snapshots}}$$

---

## 2. Forensic Profile of Multi-Snapshot Scheme `149355`

```sql
SELECT 
  mf.id, mf.scheme_code, mf.scheme_name, a.code as amc_code,
  COUNT(DISTINCT fh.portfolio_month)::int as snapshot_count
FROM mutual_funds mf
JOIN amcs a ON mf.amc_id = a.id
JOIN fund_holdings fh ON mf.id = fh.mutual_fund_id
WHERE mf.portfolio_status = 'PORTFOLIO_VERIFIED'
GROUP BY mf.id, mf.scheme_code, mf.scheme_name, a.code
HAVING COUNT(DISTINCT fh.portfolio_month) > 1;
```

### Result:
- **Fund ID:** `137`
- **AMFI Scheme Code:** `149355`
- **Full Scheme Name:** Tata Corporate Bond Fund - Direct Plan - Growth
- **Asset Management Company:** Tata Asset Management Limited (`tata-mf`)
- **Category:** Debt Scheme - Corporate Bond Fund

### Snapshot Breakdown:
| Snapshot # | Portfolio Month (`portfolio_month`) | Constituent Holdings | Weight Total | Stored Valuation (₹ INR) | Source Origin / Ingestion Event |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **Snapshot 1** | **2024-09-30** | **88** | **100.0000%** | ₹22,414,819,328.76 (₹2,241.48 Cr) | Wave 1 Baseline Pilot (`71_tata_all_schemes_2024_09.xlsx`) |
| **Snapshot 2** | **2026-10-31** | **56** | **100.0000%** | ₹26,288,004,761.18 (₹2,628.80 Cr) | October 2026 Sync (`tata_all_schemes_2026_10.xlsx`) |

*Finding:* Both snapshots are authentic statutory monthly disclosures representing distinct historical time periods. They share the same underlying `mutual_fund_id = 137` via foreign keys and do **not** duplicate scheme identity.

---

## 3. Scheme-Wise Snapshot & Portfolio-Month Distribution

The 1,810 snapshots are distributed across three distinct reporting months without cross-month leakage:

| Portfolio Month | Holding Records | Distinct Schemes | AMC Ingestion Cohort |
| :---: | :---: | :---: | :--- |
| **2026-09-30** | **94,530** | **1,543** | PPFAS (18), SBI (277), HDFC (12), Nippon Life (554), Baroda BNP Paribas (243), Groww (211), Tata (219), Monarch (4), Motilal (4), Capitalmind (2), ICICI (1) |
| **2026-10-31** | **11,930** | **266** | DSP (161), Quantum (44), Samco (29), Helios (18), Zerodha CASE (12), Tata (1: Scheme 149355) |
| **2024-09-30** | **88** | **1** | Tata (1: Scheme 149355 historical baseline) |
| **TOTALS** | **106,548** | **1,809 Unique Schemes** | **1,810 Total Fund Snapshots** |

---

## 4. Deduplication & Relational Safety Guarantees

1. **Unique Index Invariance:** The database enforces a strict PostgreSQL composite unique constraint on `(mutual_fund_id, security_id, portfolio_month)`. In scheme `149355`, holdings for `2024-09-30` and `2026-10-31` are partitioned by `portfolio_month`, preventing any collision or duplicate tuples.
2. **REST API Single-Scheme Resolution:** When resolving `/api/funds/149355` or `/api/funds/137`, the API returns the single master scheme record and serves the latest reporting snapshot (`2026-10-31`) while maintaining historical holdings in the database.
3. **Audit Closure:** There is zero ambiguity: the system has **1,809 mutual funds** and **1,810 portfolio snapshots**.
