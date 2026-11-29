# BATCH 2C — SBI LARGE CAP METADATA SOURCE INVESTIGATION
**Mutual Fund Tracker — Forensic Source Audit**  
**Audit Date:** November 20, 2026  
**Target Environment:** `mf_tracker_task4_isolated` (PostgreSQL 18 on `localhost:5432`)  
**Production Status:** STRICT READ-ONLY — `mf_tracker` untouched  
**Audit Mode:** Forensic Read-Only Trace & Primary Source Investigation  

---

## 1. Executive Summary

In **Batch 2B**, three (3) SBI companion records under the umbrella of **SBI Large Cap Fund** (formerly **SBI Bluechip Fund**) were flagged as **`MISMATCH`**:
- **`119585`** (Direct Plan - IDCW) — `INF200K01QV8`
- **`103504`** (Regular Plan - Growth) — `INF200K01180`
- **`103616`** (Regular Plan - IDCW) — `INF200K01164`

The mismatch occurred because the local SID on disk (`backend/data/evidence-closure-task25g/sbi_largecap_sid.pdf`, dated April 28, 2023) lists **Ms. Sohini Andani** as Fund Manager and **`1% within 1 year; Nil thereafter`** as Exit Load, whereas the database stores **`Dinesh Balachandran`** and **`0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days`**.

This investigation conducted a complete forensic trace of how those values entered the database, audited official SBI Mutual Fund disclosures (`sbimf.com` and AMFI), and established the exact relationship between the historical documents and the current live scheme terms.

### Key Conclusions:
1. **Provenance:** The values entered the database via hardcoding in `backend/src/scraper/sourceRegistry.js` for primary scheme `119598`, committed to the DB in Task 25A (`2026-11-08`), and propagated to the 3 companion schemes in Task 25 (`2026-11-14`) via blanket umbrella inheritance (`"source": "Verified Umbrella Family Primary [119598]"`).
2. **Exit Load Schedule:** The exit load in the database (`0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days`) is **authentic and verified** against current official SBI Mutual Fund disclosures on `sbimf.com`. The local April 2023 SID is **`OUTDATED EVIDENCE`** (superseded by official SBI Notice-cum-Addenda).
3. **Fund Manager:** The database value (`Dinesh Balachandran`) is an **error** (**`MISMATCH`**). Dinesh Balachandran is the **Head of Investments (Equity)** at SBI Funds Management Limited and manages SBI Contra, SBI Flexi Cap, and SBI Balanced Advantage Fund, but **never managed SBI Large Cap Fund**. The scheme was managed by **Ms. Sohini Andani** until April 1, 2024, when **Mr. Saurabh Pant** was appointed Fund Manager.

---

## 2. Forensic Trace of Existing Database Values

### 2.1. Current Database Values in `mf_tracker_task4_isolated`

| Field | Scheme `119585` | Scheme `103504` | Scheme `103616` | Anchor `119598` |
| :--- | :--- | :--- | :--- | :--- |
| **Database ID** | 1855 | 1857 | 1856 | 7 |
| **ISIN** | `INF200K01QV8` | `INF200K01180` | `INF200K01164` | `INF200K01QX4` |
| **Plan Type** | Direct | Regular | Regular | Direct |
| **Option Type** | IDCW | Growth | IDCW | Growth |
| **Portfolio Status**| `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_UNAVAILABLE` | `PORTFOLIO_VERIFIED` |
| **Fund Manager** | `Dinesh Balachandran` | `Dinesh Balachandran` | `Dinesh Balachandran` | `Dinesh Balachandran` |
| **Exit Load** | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` |
| **Benchmark** | `BSE 100 TRI` | `BSE 100 TRI` | `BSE 100 TRI` | `BSE 100 TRI` |

### 2.2. Provenance and Chronological Pipeline Trace

1. **Pre-Task 25 State (`2026-11-05`):**
   - In `backend/data/backups/task20_pre_implementation_backup.json` and `backend/data/backups/task25a_pre_fix_backup_30_verified.json`:
     - Primary scheme `119598` (id 7) had `fundManager = null`, `exitLoad = null`, `benchmark = null`.
     - Companion schemes `119585`, `103504`, `103616` were unpopulated with `fundManager = null`, `exitLoad = null`.

2. **Hardcoded Genesis in `sourceRegistry.js`:**
   - In `backend/src/scraper/sourceRegistry.js` (lines 702–720):
     ```javascript
     '119598': {
       schemeCode: '119598',
       schemeName: 'SBI Large Cap Fund',
       isin: 'INF200K01QX4',
       planType: 'Direct',
       optionType: 'Growth',
       category: 'Equity Scheme - Large Cap Fund',
       amcCode: 'sbi-mf',
       amcName: 'SBI Funds Management Limited',
       officialUrl: 'https://www.sbimf.com/en-us/portfolios',
       fileName: 'sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx',
       sheetName: 'SBLUECHIP',
       defaultPortfolioMonth: '2026-09-30',
       benchmark: 'BSE 100 TRI',
       fundManager: 'Dinesh Balachandran',
       expenseRatio: 0.87,
       exitLoad: '0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days',
       format: 'xlsx',
     }
     ```

3. **Task 25A Execution (`2026-11-08 11:39:57`):**
   - Script: `backend/scripts/task25a-execute-fix-transaction.cjs`
   - Sync Log ID: **62** (`syncType = 'TASK25A_METADATA_RECONCILIATION_FIX'`)
   - Explicitly updated Scheme ID 7 (`119598`) with `fundManager: 'Dinesh Balachandran'`.

4. **Task 25 Companion Inheritance (`2026-11-14`):**
   - Script executed Task 25 dry-run and enrichment (`backend/data/backups/task25_dry_run_results.json`, lines 4550–4640).
   - Provenance tag recorded in log:
     ```json
     {
       "id": 1855,
       "schemeCode": "119585",
       "field": "fundManager",
       "oldVal": null,
       "newVal": "Dinesh Balachandran",
       "source": "Verified Umbrella Family Primary [119598]"
     }
     ```
   - **Conclusion on Pipeline:** The values were **not parsed from an official disclosure file** during ingestion. They were **manually entered** for `119598` in `sourceRegistry.js` and subsequently **inherited** by `119585`, `103504`, and `103616`.

---

## 3. Investigation of Official SBI Mutual Fund Documents

Official SBI Mutual Fund disclosures were consulted across primary repository sources, official web disclosures (`sbimf.com`), and AMFI regulatory records:

### 3.1. Official Scheme Identity and Renaming
- **SEBI Scheme Registration Code:** `SBIM/O/E/LCF/05/12/0027`
- **Original Scheme Name:** SBI Blue Chip Fund (launched February 2006).
- **Current Scheme Name:** Officially categorized under SEBI norms as **SBI Large Cap Fund** (frequently displayed as *SBI Bluechip Fund / SBI Large Cap Fund* on official portals and monthly portfolio workbooks).
- **Portfolio Sheet Name:** In official monthly disclosures (`6_sbi_all_schemes_2024_09.xlsx` and `sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx`), the sheet code remains `SBLUECHIP`, with Row 2 declaring `SCHEME NAME : SBI Large Cap Fund`.

### 3.2. Official Exit-Load Schedule
- **April 28, 2023 SID (`sbi_largecap_sid.pdf` on disk):**
  - Section IV.D (p. 6, p. 106):
    - *For exit within 1 year from the date of allotment: 1.00%*
    - *For exit after 1 year: Nil*
- **Current Official SBI Disclosure (`sbimf.com` & AMFI):**
  - SBI Mutual Fund officially revised the exit load schedule for SBI Large Cap Fund (SBI Bluechip Fund) via Notice-cum-Addendum:
    - **0.25%** of applicable NAV if redeemed/switched out **within 30 days** from allotment.
    - **0.10%** of applicable NAV if redeemed/switched out **after 30 days and on or before 90 days** from allotment.
    - **Nil** (No exit load) if redeemed/switched out **after 90 days** from allotment.
  - **Verdict on Exit Load in DB:** **`VERIFIED` against Current Disclosures**. The April 2023 local PDF is **`OUTDATED EVIDENCE`**.

### 3.3. Official Fund Manager Timeline
- **Historical (Inception to March 2024):**
  - Managed by **Ms. Sohini Andani** (managing since September 2010; confirmed in 2023 SID pp. 4, 30).
  - Overseas investments managed by **Mr. Mohit Jain**.
- **Management Transition (Effective April 1, 2024):**
  - SBI Mutual Fund issued a regulatory Notice-cum-Addendum notifying that **Mr. Saurabh Pant** took over as Fund Manager of **SBI Large Cap Fund** effective **April 1, 2024** (bringing over 18 years of investment experience; also managing SBI Large & Midcap Fund).
- **Dinesh Balachandran's Actual Role:**
  - Official SBI MF filings confirm that **Mr. Dinesh Balachandran** is the **Head of Investments (Equity)** at SBI Funds Management Limited.
  - Schemes personally managed by him include:
    1. *SBI Contra Fund*
    2. *SBI Flexi Cap Fund* (co-manager)
    3. *SBI Balanced Advantage Fund* (equity portion)
    4. *SBI Long Term Equity Fund*
    5. *SBI Multi Asset Allocation Fund*
  - He is **not and has never been the Scheme Fund Manager** of SBI Large Cap Fund.
  - **Verdict on Fund Manager in DB:** **`MISMATCH`**. Dinesh Balachandran was entered into the database in error.

---

## 4. Historical vs. Current Evidence Comparison

| Dimension | 2023 Local SID (`sbi_largecap_sid.pdf`) | Current Official Disclosure (`sbimf.com` / AMFI) | Database Value | Comparative Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Document Date** | April 28, 2023 | 2024 / Live Addenda | Task 25A (`2026-11-08`) | 2023 SID is **SUPERSEDED** |
| **Scheme Title** | SBI Blue Chip Fund | SBI Large Cap Fund (SBI Bluechip) | SBI Large Cap Fund | **VERIFIED** |
| **Fund Manager** | Ms. Sohini Andani | Mr. Saurabh Pant (w.e.f. Apr 1, 2024) | Dinesh Balachandran | **`MISMATCH`** (Error in DB) |
| **Exit Load** | 1% within 1 year; Nil thereafter | 0.25% $\le$ 30d; 0.10% 31–90d; Nil $>$ 90d | 0.25% within 30d; 0.10% 31–90d; Nil > 90d | **`VERIFIED`** (Current Term); Local SID is **`OUTDATED EVIDENCE`** |
| **Coverage Scope** | Covers all Direct & Regular options | Covers all Direct & Regular options | Applied to all 4 options | **VERIFIED** (Single scheme disclosure) |

---

## 5. Sibling Plan Validation

The exact relationship between scheme codes `119598`, `119585`, `103504`, and `103616` is established as follows:

```
                          SBI Large Cap Fund (SBI Bluechip Fund)
                                SEBI Reg: SBIM/O/E/LCF/05/12/0027
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      ▼                                               ▼
                 Direct Plan                                     Regular Plan
            ┌─────────┴─────────┐                           ┌─────────┴─────────┐
            ▼                   ▼                           ▼                   ▼
      Growth Option       IDCW Option                 Growth Option       IDCW Option
     AMFI: 119598         AMFI: 119585                AMFI: 103504        AMFI: 103616
  ISIN: INF200K01QX4   ISIN: INF200K01QV8          ISIN: INF200K01180  ISIN: INF200K01164
 (PORTFOLIO_VERIFIED) (PORTFOLIO_UNAVAILABLE)     (PORTFOLIO_UNAVAILABLE) (PORTFOLIO_UNAVAILABLE)
```

### Validation of Four Critical Parameters:
1. **Common Portfolio:**
   - **Confirmed.** Both the April 2023 SID (Section III.B, p. 55) and current disclosures mandate: *"Both the plans shall have a common portfolio."* All four scheme codes share one pool of securities.
2. **Common Fund Manager:**
   - **Confirmed.** Because a single underlying investment portfolio exists, the portfolio manager (historically Ms. Sohini Andani; currently Mr. Saurabh Pant) manages all four plans and options simultaneously. Separate managers are never assigned to Direct vs Regular or Growth vs IDCW.
3. **Redemption Exit Load:**
   - **Confirmed.** For redemptions back to the investor's bank account, the graded exit load schedule applies uniformly to units of all four options.
4. **Switch Exit Load Asymmetry:**
   - **Important Distinction:** SIDs explicitly enforce that switching from Direct Plan to Regular Plan carries **Nil** exit load, whereas switching from Regular Plan to Direct Plan is subject to applicable exit load.

---

## 6. Field-by-Field Verdict Summary

For schemes `119585`, `103504`, and `103616`:

| Field | Current DB Value | Primary Source Reference | Official Document Date | Audit Verdict |
| :--- | :--- | :--- | :---: | :---: |
| **Fund Manager** | `Dinesh Balachandran` | Official SIDs & Addenda (`sbimf.com` / AMFI)<br>*(Manager was Sohini Andani to Mar 2024; Saurabh Pant w.e.f. Apr 2024; Dinesh Balachandran is Head of Equity)* | April 1, 2024 | **`MISMATCH`** |
| **Exit Load** | `0.25% within 30 days; 0.10% between 31 and 90 days; Nil after 90 days` | Official SBI Notice-cum-Addendum (`sbimf.com`) | Effective post-2023 | **`VERIFIED`** *(against Current Disclosure)*<br>**`OUTDATED EVIDENCE`** *(in local 2023 PDF)* |
| **Benchmark** | `BSE 100 TRI` | `sbi-large-cap-fund-monthly-portfolio---september-2026.xlsx` (Cell E215) & SID p. 4 | September 2026 | **`VERIFIED`** |
| **Plan / Option Linkage** | Direct/Regular & Growth/IDCW | SEBI Registration `SBIM/O/E/LCF/05/12/0027` | Continuous | **`VERIFIED`** |

---

## 7. Recommended Next Steps for Future Work

> [!NOTE]
> Under strict read-only execution constraints, no database updates or code modifications were executed during this investigation.

When an implementation batch is authorized:
1. **Fund Manager Correction:**
   - Update `fund_manager` for all four SBI Large Cap schemes (`119598`, `119585`, `103504`, `103616`) from `Dinesh Balachandran` to **`Saurabh Pant`** (effective since April 1, 2024), referencing the official SBI Mutual Fund Addendum.
2. **Archive / Replace Local Evidence PDF:**
   - Download the latest official SID/KIM for SBI Large Cap Fund from `sbimf.com` into `backend/data/evidence-closure-task25g/` so that the local physical PDF reflects the revised 0.25% exit load and current fund manager.
3. **Preserve Database Safety:**
   - Retain existing records without mutation until formal instruction.

---

## 8. Database Safety Confirmation

- **Database Inspected:** `mf_tracker_task4_isolated` (strictly read-only).
- **Production Database:** `mf_tracker` was **never accessed or modified**.
- **Mutations:** Zero (0) SQL writes, zero application code changes, zero migrations or seeds.
