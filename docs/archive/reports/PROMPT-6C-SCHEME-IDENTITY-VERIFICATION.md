# PROMPT 6C: TATA CORPORATE BOND FUND SCHEME IDENTITY VERIFICATION

**Audit Date:** November 19, 2026  
**Auditor:** Independent Forensic Audit Agent (Antigravity)  
**Target Schemes:**
- AMFI Code: `149355` — Tata Corporate Bond Fund - Direct Plan - Periodic IDCW (DB ID: `137`)
- AMFI Code: `149361` — Tata Corporate Bond Fund - Direct Plan - Growth (DB ID: `134`)
**Statutory Source:** `tata_all_schemes_2026_10.xlsx` (Worksheet: `TCORPBF`)  

---

## 1. Executive Summary

This audit rigorously inspects the legal, operational, and database distinctions between AMFI Scheme Code `149355` and AMFI Scheme Code `149361`.

### Key Verification Findings:
1. **Direct IDCW vs. Direct Growth Distinction:**
   - AMFI Scheme Code `149355` represents **Direct Plan - IDCW Option (Periodic IDCW)** (ISIN: `INF277KA1232`).
   - AMFI Scheme Code `149361` represents **Direct Plan - Growth Option** (ISIN: `INF277KA1224`).
2. **Co-existence in Statutory Disclosure:**
   - The monthly statutory workbook `tata_all_schemes_2026_10.xlsx` (sheet `TCORPBF`) discloses a **single consolidated portfolio** of 56 underlying instruments.
   - Rows 128 and 129 of worksheet `TCORPBF` explicitly report the NAV for both plans:
     - **Row 128:** `DIRECT - PERIODIC IDCW` — NAV: **13.4048**
     - **Row 129:** `DIRECT - GROWTH` — NAV: **13.4048**
3. **Database Representation & Isolation:**
   - `mutualFundId = 137` (`149355`) holds the ingested October 2026 portfolio (56 holdings) and historical September 2024 portfolio (88 holdings).
   - `mutualFundId = 134` (`149361`) retains `portfolioStatus = 'PORTFOLIO_UNAVAILABLE'` with 0 holdings, preventing unverified or duplicate records from being assigned without explicit ingestion.
   - The documentation correction in PROMPT 6B correctly re-classified `149355` as Direct IDCW, curing the previous documentation bug.

---

## 2. Forensic Reconciliation Matrix

| Parameter | AMFI Code 149355 (DB ID 137) | AMFI Code 149361 (DB ID 134) |
|:----------|:----------------------------|:----------------------------|
| **Scheme Name in AMFI Master** | Tata Corporate Bond Fund - Direct Plan - Periodic IDCW | Tata Corporate Bond Fund - Direct Plan - Growth |
| **ISIN** | `INF277KA1232` | `INF277KA1224` |
| **Plan Type** | `Direct` | `Direct` |
| **Option Type** | `IDCW` (Periodic IDCW) | `Growth` |
| **NAV in Sheet `TCORPBF`** | **13.4048** (Row 128: `DIRECT - PERIODIC IDCW`) | **13.4048** (Row 129: `DIRECT - GROWTH`) |
| **AUM (₹ Crores)** | 2,628.8005 | 2,628.8005 (Umbrella Fund AUM) |
| **Database `portfolioStatus`** | `PORTFOLIO_VERIFIED` | `PORTFOLIO_UNAVAILABLE` |
| **Database Holdings Count** | **144 total** (56 current + 88 historical) | **0** |
| **Batch Sync History** | Batch Sync Log #2282 (2026-10-31, 56 recs) | None (Preserved intact) |

---

## 3. SEBI Regulatory & Portfolio Structure Analysis

Under SEBI Master Circular for Mutual Funds (SEBI/HO/IMD/DF3/CIR/P/2020/197) and AMFI disclosure norms:
1. **Umbrella Portfolio Principle:** Different options within the same scheme (Growth, IDCW, Periodic IDCW, Reinvestment) invest in a common pool of assets managed by the same fund managers.
2. **NAV Divergence:** Under normal operations, Growth and IDCW options may exhibit different NAVs if dividends have been declared and distributed. In the October 2026 Tata disclosure, both options show an identical NAV of **13.4048**, indicating identical unit economics up to this accounting period.
3. **Database Integrity Compliance:**
   - Ingesting the portfolio under Scheme Code `149355` (ID 137) is fully authentic and backed by Row 128.
   - Leaving Scheme Code `149361` (ID 134) unpopulated adheres to strict fail-closed governance: no synthetic copying of holdings occurred across scheme codes without an explicit batch sync run.

---

## 4. Documentation Resolution Audit

In Prompt 6, Scheme `149355` was mistakenly referenced in some narrative summaries as "Direct Growth" instead of "Direct IDCW".
PROMPT 6B resolved this discrepancy by updating:
- `PROMPT-6-AMC-SOURCE-EVIDENCE.md` Section 3.1
- `PROMPT-6-WAVE1-IMPLEMENTATION-SUMMARY.md` Section 2

Both documents now accurately specify:
`149355 — Tata Corporate Bond Fund - Direct Plan - IDCW Option (Periodic IDCW)`

The audit confirms this resolution is complete and accurate.
