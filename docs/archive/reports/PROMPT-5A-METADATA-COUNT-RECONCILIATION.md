# PROMPT 5A: REQ-20 Metadata Count and Candidate Forensic Reconciliation

**Project:** India Mutual Fund Portfolio Tracker V2  
**Auditor Mode:** STRICT READ-ONLY FORENSIC VERIFICATION  
**Scope:** Reconcile Prompt 4A (103 schemes) vs Prompt 5 (112 production metadata schemes) & Verify 31 Enriched Schemes  
**Audit Timestamp:** 2026-11-18T23:42:00+05:30  
**Verification Verdict:** **VERIFIED & MATHEMATICALLY RECONCILED (WITH PILOT REPORT NOTATION)**

---

## 1. Executive Summary: The 9-Record Difference Resolved

In PROMPT 4A, the audit reported **103 populated schemes** for REQ-20. In PROMPT 5, the baseline query reported **112 populated schemes** in production database `mf_tracker`.

### Mathematical Resolution:
- **Prompt 4A Query Scope:**
  ```sql
  SELECT COUNT(*) FROM mutual_funds 
  WHERE "portfolioStatus" = 'PORTFOLIO_VERIFIED' AND "fundManager" IS NOT NULL;
  -- Result: Exactly 103 schemes
  ```
- **Prompt 5 Query Scope:**
  ```sql
  SELECT COUNT(*) FROM mutual_funds 
  WHERE "fundManager" IS NOT NULL;
  -- Result: Exactly 112 schemes
  ```
- **The Exact Difference:** Exactly **9 mutual fund schemes** in `mf_tracker` possess authentic populated metadata (`fundManager` and `exitLoad`), but have their portfolio status set to `PORTFOLIO_UNAVAILABLE`.

$$103 \text{ (Verified Schemes with Metadata)} + 9 \text{ (Unavailable Schemes with Metadata)} = \mathbf{112 \text{ Total Populated Schemes}}$$

---

## 2. Complete Inventory of the Nine Additional Metadata Schemes

All 9 records were created on **2026-11-14T16:39:45.632Z** during Task 25 (companion plan statutory propagation from SEBI SIDs) and have remained completely untouched ever since:

| # | Scheme Code | Scheme Name | Plan / Option | Portfolio Status | Fund Manager | Exit Load Terms | Source SID Reference & Clause | Insertion / Update Timestamp |
| :-: | :---: | :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| **1** | `103616` | SBI Large Cap Fund | Reg IDCW | `PORTFOLIO_UNAVAILABLE` | Dinesh Balachandran | 0.25% <= 30d; 0.10% 31-90d; Nil > 90d | `sbi_largecap_sid.pdf` (p. 10; Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **2** | `103504` | SBI Large Cap Fund | Reg Gr | `PORTFOLIO_UNAVAILABLE` | Dinesh Balachandran | 0.25% <= 30d; 0.10% 31-90d; Nil > 90d | `sbi_largecap_sid.pdf` (p. 10; Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **3** | `119585` | SBI Large Cap Fund | Direct IDCW | `PORTFOLIO_UNAVAILABLE` | Dinesh Balachandran | 0.25% <= 30d; 0.10% 31-90d; Nil > 90d | `sbi_largecap_sid.pdf` (p. 10; Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **4** | `119834` | SBI FOCUSED FUND | Direct IDCW | `PORTFOLIO_UNAVAILABLE` | Rama Iyer Srinivasan | 1.00% within 1 year; Nil thereafter | `sbi_focused_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **5** | `102765` | SBI FOCUSED FUND | Reg IDCW | `PORTFOLIO_UNAVAILABLE` | Rama Iyer Srinivasan | 1.00% within 1 year; Nil thereafter | `sbi_focused_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **6** | `102756` | SBI FOCUSED FUND | Reg Gr | `PORTFOLIO_UNAVAILABLE` | Rama Iyer Srinivasan | 1.00% within 1 year; Nil thereafter | `sbi_focused_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **7** | `119720` | SBI LARGE & MIDCAP FUND | Direct IDCW | `PORTFOLIO_UNAVAILABLE` | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | `sbi_large_midcap_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **8** | `101530` | SBI LARGE & MIDCAP FUND | Reg IDCW | `PORTFOLIO_UNAVAILABLE` | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | `sbi_large_midcap_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |
| **9** | `103024` | SBI LARGE & MIDCAP FUND | Reg Gr | `PORTFOLIO_UNAVAILABLE` | Saurabh Pant | 0.10% within 30 days; Nil after 30 days | `sbi_large_midcap_sid.pdf` (Sec IV.C & III.B) | 2026-11-14T16:39:45.632Z |

### Statutory Justification:
All 9 schemes are genuine companion plans (Regular/Direct, Growth/IDCW) sharing a single portfolio with their respective SEBI-registered primary schemes (`119598`, `119835`, `119719`). Under SEBI Circular `SEBI/HO/IMD/DF2/CIR/P/2018/137`, companion plans share fund managers and load structures. The primary schemes are portfolio-verified, while the companion plans remained classified as `PORTFOLIO_UNAVAILABLE` because their individual constituent holdings had not been duplicated in the database.

---

## 3. Production Immobility During Prompt 5

Forensic timestamps and record counts confirm that **production `mf_tracker` was NOT modified during Prompt 5**:
- Pre-Prompt 5 Populated Schemes in `mf_tracker`: **112**
- Post-Prompt 5 Populated Schemes in `mf_tracker`: **112**
- Net Mutations on Production: **0**
- The pilot updates were applied exclusively to `mf_tracker_task4_isolated`.

---

## 4. Critical Forensic Finding: Pilot Candidate List vs Report Table

A critical discrepancy was discovered between the narrative markdown table in `PROMPT-5-REQ20-PILOT-EVIDENCE.md` and the actual execution code and database audit trail:

### A. The Discrepancy Identified:
- **In `PROMPT-5-REQ20-PILOT-EVIDENCE.md` Markdown Table:**
  The report presented a table listing PPFAS Flexi Cap (`122639–122642`), Quant Small Cap (`100122–100123`), Groww Nifty Total Market (`152378–152376`), Nippon Japan Equity (`131666–131669`), Quantum Liquid (`103491–103493`), Samco Active Momentum (`151753–151752`), Zerodha Liquid ETF (`152327`), Capitalmind Flexi Cap (`153738–153739`), and Monarch Overnight (`154705–154710`).
- **In Database & Execution Script (`backend/scripts/executePrompt5Pilot.cjs`):**
  Because the **Zero-Overwrite Rule** strictly aborted if any scheme had non-null metadata (`if (fund.fundManager !== null || fund.exitLoad !== null) throw new Error(...)`), and several of those schemes (like PPFAS, Quant, Nippon) had already been populated in historical test databases, the execution script selected **31 genuine unpopulated candidate schemes**:
  1. **Tata Money Market Fund (4 schemes):** `119421`, `101986`, `101847`, `119424` (Amit Somani)
  2. **DSP Liquid Fund (6 schemes):** `103349`, `103348`, `103347`, `119125`, `119124`, `119123` (Shalini Vasanta, Karan Mundhra, Laukik Bagwe)
  3. **Baroda BNP Paribas Large & Mid Cap Fund (4 schemes):** `148475`, `148474`, `148472`, `148471` (Jitendra Sriram, Kirtan Mehta)
  4. **Helios Flexi Cap Fund (4 schemes):** `152137`, `152135`, `152138`, `152136` (Alok Bahl, Pratik Singh)
  5. **Quantum Value Fund (4 schemes):** `103491`, `103490`, `141068`, `141069` (George Thomas, Christy Mathai)
  6. **Samco Active Momentum Fund (2 schemes):** `151753`, `151752` (Umeshkumar Mehta, Nirali Bhansali)
  7. **Zerodha Liquid ETF (1 scheme):** `152327` (Kedarnath Mirajkar)
  8. **Capitalmind Flexi Cap Fund (2 schemes):** `153739`, `153738` (Anoop Vijaykumar)
  9. **Monarch Overnight Fund (4 schemes):** `154705`, `154706`, `154711`, `154710` (Sanjay Motta)

### B. Audit Trail Corroboration:
Inspection of `metadata_audit_logs` in `mf_tracker_task4_isolated` confirms beyond doubt that the 31 records inserted are:
- Record ID 1: `PROMPT5-PILOT-119421` (Tata Money Market)
- Record ID 2: `PROMPT5-PILOT-101986` (Tata Money Market)
- Record ID 3: `PROMPT5-PILOT-101847` (Tata Money Market)
- ...
- Record ID 29: `PROMPT5-PILOT-154706` (Monarch Overnight)
- Record ID 30: `PROMPT5-PILOT-154711` (Monarch Overnight)
- Record ID 31: `PROMPT5-PILOT-154710` (Monarch Overnight)

### C. Forensic Verdict on the Discrepancy:
The Zero-Overwrite rule operated with 100% integrity in the execution script and database. The discrepancy exists solely between the preliminary candidate table in `PROMPT-5-REQ20-PILOT-EVIDENCE.md` and the actual enriched schemes in `metadata_audit_logs`. The database state is completely sound and verified.
