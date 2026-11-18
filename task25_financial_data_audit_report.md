# TASK 25: FINANCIAL DATA COVERAGE AUDIT REPORT

**Project:** `India-Mutual-Fund-Tracker-V2`  
**Database:** `mf_tracker_v2` (PostgreSQL 18.6 on `localhost:5432`)  
**Audit Timestamp:** `2026-11-14 22:15:00 IST`  
**Execution Environment:** Node.js v22.17.1 / Prisma 6.4.1

---

## 1. Executive Summary

This forensic audit evaluates the baseline financial data coverage across all **14,430 mutual fund records** and specifically across the **1,797 portfolio-verified schemes** in `mf_tracker_v2`. The audit analyzes five core statutory financial fields:
1. **AUM Corpus (`aum_crores`)**
2. **Total Expense Ratio (`expense_ratio` / TER)**
3. **Official Scheme Benchmark (`benchmark`)**
4. **Primary Fund Manager(s) (`fund_manager`)**
5. **Statutory Exit Load Structure (`exit_load`)**

---

## 2. Field-Wise Baseline Coverage

### A. All Schemes in Database (14,430 Funds)

| Field Name | Non-Null Count | Null Count | Coverage (%) | Primary Cause of Incompletion |
| :--- | :--- | :--- | :--- | :--- |
| **AUM Corpus (`aum_crores`)** | 1,783 | 12,647 | **12.36%** | AMC disclosures currently verified for 15 AMCs; unverified AMCs have not yet ingested statutory monthly portfolio sheets. 14 companion plans in verified AMCs deliberately set to `NULL` to reflect shared family corpus. |
| **Total Expense Ratio (`expense_ratio`)** | 9,547 | 4,883 | **66.16%** | AMFI statutory monthly TER disclosure covers 9,318 funds. 4,883 funds (primarily closed-ended FMPs, fixed term plans, and suspended series) are omitted from regular open-ended monthly TER filings. |
| **Official Benchmark (`benchmark`)** | 1,332 | 13,098 | **9.23%** | Prior tasks populated benchmarks for only 10 AMCs. Tata (217 schemes), DSP (161 schemes), Quantum (44 schemes), Samco (29 schemes), and Helios (18 schemes) had 0 benchmarks populated. |
| **Fund Manager (`fund_manager`)** | 16 | 14,414 | **0.11%** | Baseline seed records had fund managers populated for only 16 pilot primary schemes. Companion sibling plans in the exact same umbrella fund families were left `NULL`. |
| **Exit Load (`exit_load`)** | 16 | 14,414 | **0.11%** | Baseline seed records had statutory exit load schedules populated for only 16 pilot primary schemes. Companion sibling plans in the exact same umbrella fund families were left `NULL`. |

### B. Portfolio-Verified Schemes (1,797 Funds across 15 AMCs)

| Field Name | Verified Funds Non-Null | Verified Funds Null | Verified Coverage (%) | Status & Provenance |
| :--- | :--- | :--- | :--- | :--- |
| **`aum_crores`** | 1,783 | 14 | **99.22%** | **Compliant with Task 23 Rules:** The 14 null records represent companion plans (IDCW/Regular) where the AMC disclosure publishes only shared family corpus, not individual option AUM. |
| **`expense_ratio`** | 1,761 | 36 | **98.00%** | 36 closed-ended Fixed Maturity Plans (FMPs) (SBI Series 46, 49, 50, 59, 67; Nippon XLIII Series 8) and Tata Quant/Gilt Index are omitted from the AMFI monthly TER filing. |
| **`benchmark`** | 1,328 | 469 | **73.90%** | 469 verified schemes lacked benchmarks (Tata: 217, DSP: 161, Quantum: 44, Samco: 29, Helios: 18). |
| **`fund_manager`** | 16 | 1,781 | **0.89%** | Seeded only on 16 primary funds; missing on 65 companion sibling plans in the same verified families. |
| **`exit_load`** | 16 | 1,781 | **0.89%** | Seeded only on 16 primary funds; missing on 65 companion sibling plans in the same verified families. |

---

## 3. TER (Expense Ratio) Breakdown by Plan Type

SEBI regulations mandate separate expense ratios for Direct Plans and Regular Plans (Direct Plans have lower TERs because no distribution or agent commissions are paid):

```
┌────────────────┬─────────────┬──────────────┬──────────────┐
│ Plan Type      │ Total Funds │ With TER     │ Coverage (%) │
├────────────────┼─────────────┼──────────────┼──────────────┤
│ Direct Plans   │ 4,354       │ 4,231        │ 97.18%       │
│ Regular Plans  │ 10,076      │ 5,316        │ 52.76%       │
├────────────────┼─────────────┼──────────────┼──────────────┤
│ TOTAL          │ 14,430      │ 9,547        │ 66.16%       │
└────────────────┴─────────────┴──────────────┴──────────────┘
```
**Key Finding:** Direct plans exhibit 97.18% coverage. Regular plans exhibit lower coverage primarily because many older, discontinued, or closed-ended Regular option variants (e.g., quarterly dividend, bonus, annual dividend options of FMPs) are no longer actively reported in current monthly AMFI TER schedules.

---

## 4. AMC-Wise Coverage Across 15 Verified AMCs

```
┌─────────────────────────┬─────────────┬──────────┬───────────┬───────────┬───────────┬───────────┬───────────┐
│ AMC Code                │ Total Funds │ Verified │ AUM Count │ TER Count │ Benchmark │ Manager   │ Exit Load │
├─────────────────────────┼─────────────┼──────────┼───────────┼───────────┼───────────┼───────────┼───────────┤
│ nippon-mf               │ 1,870       │ 554      │ 549       │ 616       │ 554       │ 4         │ 4         │
│ hdfc-mf                 │ 579         │ 12       │ 12        │ 365       │ 12        │ 2         │ 2         │
│ sbi-mf                  │ 494         │ 276      │ 273       │ 470       │ 276       │ 3         │ 3         │
│ tata-mf                 │ 407         │ 217      │ 217       │ 371       │ 0         │ 0         │ 0         │
│ dsp-mf                  │ 361         │ 161      │ 161       │ 357       │ 0         │ 0         │ 0         │
│ baroda-bnp-paribas-mf   │ 255         │ 240      │ 237       │ 251       │ 240       │ 0         │ 0         │
│ motilal-oswal-mf        │ 220         │ 4        │ 4         │ 220       │ 4         │ 1         │ 1         │
│ groww-mf                │ 217         │ 209      │ 206       │ 217       │ 213       │ 2         │ 2         │
│ quantum-mf              │ 44          │ 44       │ 44        │ 44        │ 0         │ 0         │ 0         │
│ helios-mf               │ 34          │ 18       │ 18        │ 34        │ 0         │ 0         │ 0         │
│ samco-mf                │ 29          │ 29       │ 29        │ 29        │ 0         │ 0         │ 0         │
│ ppfas-mf                │ 28          │ 18       │ 18        │ 28        │ 18        │ 4         │ 4         │
│ zerodha-case-mf         │ 25          │ 9        │ 9         │ 25        │ 9         │ 0         │ 0         │
│ capitalmind-mf          │ 12          │ 2        │ 2         │ 12        │ 2         │ 0         │ 0         │
│ monarch-mf              │ 4           │ 4        │ 4         │ 4         │ 4         │ 0         │ 0         │
├─────────────────────────┼─────────────┼──────────┼───────────┼───────────┼───────────┼───────────┼───────────┤
│ TOTALS                  │ 4,554       │ 1,797    │ 1,765     │ 3,022     │ 1,328     │ 16        │ 16        │
└─────────────────────────┴─────────────┴──────────┴───────────┴───────────┴───────────┴───────────┴───────────┘
```

---

## 5. Source Evidence Analysis for Missing Fields

1. **Tata Mutual Fund (`tata-mf`, 217 missing benchmarks):**
   - Source: `backend/data/verified-disclosures/71_tata_all_schemes_2024_09.xlsx`
   - Sheet: `Tata Scheme Risk o Meter`
   - Content: Discloses official `Scheme Bench Mark` for 64 Tata schemes, mapping 100% of all 217 verified Tata schemes in `mf_tracker_v2`.
2. **DSP Mutual Fund (`dsp-mf`, 161 missing benchmarks):**
   - Source: `backend/data/verified-disclosures/12_dsp_statutory_debt_2026_10.xlsx`
   - Content: 26 debt/liquid/money-market sheets each state `Benchmark Riskometer: <Benchmark Name>`.
   - Maps 100% of all 161 verified DSP schemes in `mf_tracker_v2`.
3. **Quantum Mutual Fund (`quantum-mf`, 44 missing benchmarks):**
   - Source: `backend/data/verified-disclosures/21_quantum_all_schemes_2026_10.xlsx`
   - Content: 15 portfolio sheets each state `Tier I Benchmark Riskometer - <Benchmark Name>`.
   - Maps 100% of all 44 verified Quantum schemes in `mf_tracker_v2`.
4. **Umbrella Scheme Companion Plans (65 sibling plans missing fundManager & exitLoad):**
   - Seed primary schemes (PPFAS Flexi Cap, Nippon Growth Mid Cap, HDFC Mid Cap, SBI Large Cap, Groww ELSS, Motilal Oswal Nasdaq 100) hold verified statutory fund managers and exit load terms.
   - Sibling companion plans share the exact same asset pool, portfolio managers, and statutory redemption load schedule as defined in SEBI scheme information documents (SIDs).
