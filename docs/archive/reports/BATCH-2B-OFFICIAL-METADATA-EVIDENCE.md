# BATCH 2B — OFFICIAL SID METADATA EVIDENCE VERIFICATION
**Mutual Fund Tracker — Task Execution Report**  
**Audit Date:** November 20, 2026  
**Target Environment:** `mf_tracker_task4_isolated` (PostgreSQL 18 on `localhost:5432`)  
**Production Status:** STRICT READ-ONLY — `mf_tracker` untouched  
**Audit Mode:** Strictly Read-Only Evidence Audit  

---

## 1. Executive Summary

This audit completes the verification of **REQ-20 (Fund Manager & Exit-Load Metadata)** initiated in Batch 2 and reconciled in Batch 2A. 

Specifically, this report:
1. **Audits the eight (8) populated SBI companion schemes** with `PORTFOLIO_UNAVAILABLE` status identified in Batch 2A against their actual physical Scheme Information Document (SID) PDF files stored on disk.
2. **Evaluates Sibling-Plan Relationships** (Regular vs Direct, Growth vs IDCW) based on primary clauses from the official documents.
3. **Assesses the Regulatory Claim** of "universal metadata identity" across plans and options.
4. **Uncovers a Critical Evidence Discrepancy** in the previous task report (`task25h_final_remaining_evidence_report.md`): while SBI Focused Fund and SBI Large & Midcap Fund match the physical PDFs, the database values for **SBI Large Cap Fund** directly contradict the official physical SID (`sbi_largecap_sid.pdf`).

---

## 2. Physical Evidence Documents Audited

The three (3) official Scheme Information Documents (SIDs) physically stored in `backend/data/evidence-closure-task25g/` were subjected to direct textual and OCR page-by-page inspection:

| # | Scheme Family | Filename on Disk | File Size | Document Date | Primary Regulatory Scheme Code |
| :- | :--- | :--- | :---: | :---: | :--- |
| 1 | **SBI Focused Fund** | `sbi_focused_sid.pdf` | 907,425 B | April 28, 2023 | `SBIM/O/E/FEF/04/07/0023` |
| 2 | **SBI Large & Midcap Fund** | `sbi_largemidcap_sid.pdf` | 959,276 B | April 28, 2023 | `SBIM/O/E/LMF/93/02/0002` |
| 3 | **SBI Large Cap (Bluechip) Fund** | `sbi_largecap_sid.pdf` | 1,446,480 B | April 28, 2023 | `SBIM/O/E/LCF/05/12/0027` |

---

## 3. Scheme-by-Scheme Evidence Audit Table (The Eight SBI Records)

Each of the eight schemes from Batch 2A was audited against the physical PDF text:

| # | AMFI Code | ISIN | Database Scheme Name | Plan / Option | Database Metadata | Official SID Evidence (Exact Wording & Page) | Classification |
| :- | :---: | :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | `102765` | `INF200K01388` | SBI FOCUSED FUND | Regular / IDCW | **Manager:** Rama Iyer Srinivasan<br>**Exit Load:** 1.00% within 1 year; Nil thereafter | **Document:** `sbi_focused_sid.pdf`<br>**Date:** April 28, 2023<br>**Manager:** Mr Rama Iyer Srinivasan (p. 4, 24)<br>**Exit Load:** For exit within 1 year – 1.00%; Nil after 1 year (p. 7, 104) | **`VERIFIED`** |
| 2 | `102756` | `INF200K01370` | SBI FOCUSED FUND | Regular / Growth | **Manager:** Rama Iyer Srinivasan<br>**Exit Load:** 1.00% within 1 year; Nil thereafter | **Document:** `sbi_focused_sid.pdf`<br>**Date:** April 28, 2023<br>**Manager:** Mr Rama Iyer Srinivasan (p. 4, 24)<br>**Exit Load:** For exit within 1 year – 1.00%; Nil after 1 year (p. 7, 104) | **`VERIFIED`** |
| 3 | `101530` | `INF200K01289` | SBI LARGE & MIDCAP FUND | Regular / IDCW | **Manager:** Saurabh Pant<br>**Exit Load:** 0.10% within 30 days; Nil after 30 days | **Document:** `sbi_largemidcap_sid.pdf`<br>**Date:** April 28, 2023<br>**Manager:** Mr. Saurabh Pant (p. 5, 24)<br>**Exit Load:** For exit on or before 30 days – 0.10%; Nil after 30 days (p. 8, 110) | **`VERIFIED`** |
| 4 | `103024` | `INF200K01305` | SBI LARGE & MIDCAP FUND | Regular / Growth | **Manager:** Saurabh Pant<br>**Exit Load:** 0.10% within 30 days; Nil after 30 days | **Document:** `sbi_largemidcap_sid.pdf`<br>**Date:** April 28, 2023<br>**Manager:** Mr. Saurabh Pant (p. 5, 24)<br>**Exit Load:** For exit on or before 30 days – 0.10%; Nil after 30 days (p. 8, 110) | **`VERIFIED`** |
| 5 | `119720` | `INF200K01UH9` | SBI LARGE & MIDCAP FUND | Direct / IDCW | **Manager:** Saurabh Pant<br>**Exit Load:** 0.10% within 30 days; Nil after 30 days | **Document:** `sbi_largemidcap_sid.pdf`<br>**Date:** April 28, 2023<br>**Manager:** Mr. Saurabh Pant (p. 5, 24)<br>**Exit Load:** For exit on or before 30 days – 0.10%; Nil after 30 days (p. 8, 110) | **`VERIFIED`** |
| 6 | `119585` | `INF200K01QV8` | SBI Large Cap Fund | Direct / IDCW | **Manager:** Dinesh Balachandran<br>**Exit Load:** 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **Document:** `sbi_largecap_sid.pdf`<br>**Date:** April 28, 2023<br>**Title:** SBI BLUE CHIP FUND<br>**Manager in SID:** Ms. Sohini Andani (p. 4, 30)<br>**Exit Load in SID:** 1% within 1 year; Nil thereafter (p. 6, 106) | **`MISMATCH`** |
| 7 | `103504` | `INF200K01180` | SBI Large Cap Fund | Regular / Growth | **Manager:** Dinesh Balachandran<br>**Exit Load:** 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **Document:** `sbi_largecap_sid.pdf`<br>**Date:** April 28, 2023<br>**Title:** SBI BLUE CHIP FUND<br>**Manager in SID:** Ms. Sohini Andani (p. 4, 30)<br>**Exit Load in SID:** 1% within 1 year; Nil thereafter (p. 6, 106) | **`MISMATCH`** |
| 8 | `103616` | `INF200K01164` | SBI Large Cap Fund | Regular / IDCW | **Manager:** Dinesh Balachandran<br>**Exit Load:** 0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days | **Document:** `sbi_largecap_sid.pdf`<br>**Date:** April 28, 2023<br>**Title:** SBI BLUE CHIP FUND<br>**Manager in SID:** Ms. Sohini Andani (p. 4, 30)<br>**Exit Load in SID:** 1% within 1 year; Nil thereafter (p. 6, 106) | **`MISMATCH`** |

---

## 4. In-Depth Analysis of Findings

### 4.1. SBI Focused Fund (`102765`, `102756`) — VERIFIED
- **Official PDF Title:** `SCHEME INFORMATION DOCUMENT SBI FOCUSED EQUITY FUND`
- **Fund Manager Verification:**
  - Page 4, Section "Highlights of the Scheme":
    > *"Fund Manager: Mr. Rama Iyer Srinivasan"*
  - Page 24, Section II.I "Fund Manager of the Scheme":
    > *"Name: Mr Rama Iyer Srinivasan, Age: 52 Years, Tenure of managing the scheme: 13.9 Years. Managing since May 2009."*
- **Exit Load Verification:**
  - Page 7, "Highlights of the Scheme":
    > *"Exit Load: For exit within 1 year from the date of allotment – 1.00%; For exit after 1 year from the date of allotment – Nil"*
  - Page 104, Section IV.D "Load Structure":
    > Table identical: `1.00%` exit $\le$ 1 year, `Nil` exit $>$ 1 year.
- **Match Status:** Database values match the official SID PDF word-for-word.

### 4.2. SBI Large & Midcap Fund (`101530`, `103024`, `119720`) — VERIFIED
- **Official PDF Title:** `SCHEME INFORMATION DOCUMENT SBI LARGE & MIDCAP FUND`
- **Fund Manager Verification:**
  - Page 5, Section "Highlights of the Scheme":
    > *"Fund Manager: Mr. Saurabh Pant"*
  - Page 24, Section II.I "Fund Manager of the Scheme":
    > *"Name: Mr. Saurabh Pant, Age: 42 Years, Tenure of managing the scheme: 6.6 Years. Managing since September 2016."*
- **Exit Load Verification:**
  - Page 8, "Highlights of the Scheme":
    > *"Exit Load: For exit on or before 30 days from the date of allotment - 0.10%; For exit after 30 days from the date of allotment - Nil"*
  - Page 110, Section IV.D "Load Structure":
    > Table identical: `0.10%` exit $\le$ 30 days, `Nil` exit $>$ 30 days.
- **Match Status:** Database values match the official SID PDF word-for-word.

### 4.3. SBI Large Cap Fund (`119585`, `103504`, `103616`) — CRITICAL MISMATCH
- **Background:**
  The previous audit report (`task25h_final_remaining_evidence_report.md`) claimed that `sbi_largecap_sid.pdf` was dated "June 2024" and verified `Dinesh Balachandran` as Fund Manager and `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` as Exit Load.
- **Physical Document Inspection:**
  Direct textual analysis of the actual file `backend/data/evidence-closure-task25g/sbi_largecap_sid.pdf` on disk reveals:
  1. The document is dated **April 28, 2023** (not June 2024).
  2. The scheme title is **SBI BLUE CHIP FUND** (predominantly investing in large cap stocks, Scheme Code: `SBIM/O/E/LCF/05/12/0027`).
  3. The Fund Manager (Page 4, Page 30) is explicitly **Ms. Sohini Andani** (managing since September 2010) and **Mr. Mohit Jain** (foreign securities).
  4. The Exit Load (Page 6, Page 106) is explicitly:
     - `For exit within 1 year from the date of allotment – 1%`
     - `For exit after 1 year from the date of allotment – Nil`
  5. The name "Dinesh Balachandran" does **not appear anywhere** in this document as the large cap scheme manager (Mr. Balachandran is the manager of SBI Contra / SBI Balanced Advantage Fund).
- **Match Status:** **`MISMATCH`**. The database values (`Dinesh Balachandran` and `0.25% / 0.10% / Nil`) do **not** reflect the physical SID document in the evidence directory.

---

## 5. Audit of Sibling-Plan Relationships

The official SIDs were examined to determine whether sibling plans (Regular vs Direct) and options (Growth vs IDCW) genuinely share identical managers and exit-load schedules:

### 5.1. Common Portfolio Mandate
In all three SBI SIDs (`sbi_focused_sid.pdf` p. 5, 102; `sbi_largemidcap_sid.pdf` p. 5, 108; `sbi_largecap_sid.pdf` p. 4, 55, 104), SEBI compliance requires:
> *"Both the plans shall have a common portfolio."*  
> *"Both options however may declare bonus Magnums / Units subject to the availability of distributable surplus. Both the options would be maintained as a common portfolio."*

Because the underlying assets, trades, and portfolio allocation are 100% unified in a single investment pool, the **Fund Manager is inherently common** across all plans and options of the same registered scheme.

### 5.2. Exit Load Schedule for Redemptions
Under normal redemptions to cash/bank:
- The exit-load percentage and holding window apply equally to units redeemed from Regular Plan, Direct Plan, Growth Option, and IDCW Option.

### 5.3. Crucial Exception: Asymmetric Inter-Plan Switch Load
Every SID contains an explicit exception regarding switching between plans (e.g. `sbi_largecap_sid.pdf` p. 106; `sbi_largemidcap_sid.pdf` p. 110):
> *"No Exit Load shall be charged for Switch from Direct Plan to Regular Plan under the Scheme; however, in case of switch from Regular Plan to Direct Plan under the Scheme shall be subject to applicable exit load if any."*

**Key Takeaway:** While redemption exit-loads are symmetric across plans, inter-plan switch transactions are **asymmetric**. Therefore, claiming that exit loads are "universally identical in all respects" is legally and technically inaccurate.

---

## 6. Regulatory Claim Evaluation: "Universal Metadata Identity"

### Claim:
> *"Fund manager and exit load are universally identical across all plan and option types across the AMFI universe."*

### Audit Evaluation: **`NOT PROVEN`**

### Evidence-Based Reasons:
1. **Multi-Series and Closed-Ended Schemes:**
   In AMFI master data, Fixed Maturity Plans (FMPs), interval funds, and closed-ended series are frequently grouped under similar root names while having distinct tranches with differing maturity periods, different debt managers, and unique portfolio allocations.
2. **Solution-Oriented Schemes with Differential Lock-ins:**
   Certain solution-oriented funds (e.g., Retirement Plans or Children's Gift Funds) offer options with mandatory 5-year lock-in (zero exit load post lock-in) alongside options without lock-in (bearing standard exit-load schedules).
3. **Grandfathered / Institutional Plans:**
   Grandfathered institutional and super-institutional plans that remain in AMFI master tables frequently have legacy load schedules distinct from modern retail Direct/Regular plans.
4. **Asymmetric Switch Terms:**
   As demonstrated in Section 5.3, SEBI-approved SIDs contain asymmetrical load rules for switching between Direct and Regular plans.
5. **Addenda and Mid-Cycle Manager Reassignments:**
   Fund manager transitions are executed via notice-cum-addenda, which take effect on specific dates and may apply differently during scheme transitions or scheme mergers.

**Conclusion:**  
A blanket, unconditional assumption of universal metadata identity across all 14,430 schemes cannot be sustained without primary document verification for each individual scheme code.

---

## 7. Summary & Recommended Action

| Family Name | AMFI Codes | Database Status | Physical Evidence Verdict | Action Required |
| :--- | :--- | :--- | :---: | :--- |
| **SBI Focused Fund** | `102765`, `102756` | `PORTFOLIO_UNAVAILABLE` | **`VERIFIED`** | Metadata is authentic. Maintain current database values. |
| **SBI Large & Midcap Fund** | `101530`, `103024`, `119720` | `PORTFOLIO_UNAVAILABLE` | **`VERIFIED`** | Metadata is authentic. Maintain current database values. |
| **SBI Large Cap Fund** | `119585`, `103504`, `103616` | `PORTFOLIO_UNAVAILABLE` | **`MISMATCH`** | Discrepancy between DB and physical PDF `sbi_largecap_sid.pdf`. In future tasks, either update DB to match the SID (Ms. Sohini Andani / 1% exit load) or source the specific SID/Addendum corresponding to Mr. Balachandran's appointment. |
| **Sibling Plans** | All 8 schemes | — | **COMMON FOR REDEMPTION; ASYMMETRIC FOR SWITCHES** | Common portfolio verified; switch-out asymmetric exception identified. |
| **Universal Claim** | Entire AMFI universe | — | **`NOT PROVEN`** | Prohibit blanket inheritance. Require primary SID verification before populating metadata. |

---

## 8. Database Safety Confirmation

- **Database Queried:** `mf_tracker_task4_isolated` (strictly read-only).
- **Production Database:** `mf_tracker` was **never accessed or modified**.
- **Mutations Executed:** ZERO (0) INSERTs, 0 UPDATEs, 0 DELETEs, 0 ALTERs, 0 Migrations.
- **Record Preservation:** All NULL and populated fields remain completely unchanged.
