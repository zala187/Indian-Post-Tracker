# PROMPT 5: Next Implementation Waves Roadmap (REQ-13 & REQ-20)

**Project:** India Mutual Fund Portfolio Tracker V2  
**Specification:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf`  
**Scope:** Complete Strategy for Ingesting Remaining Official Holdings (REQ-13) and SID Metadata (REQ-20)  
**Governance:** Controlled Phased Rollout with Zero-Production-Pollution and Fail-Closed Verification Gates

---

## 1. Executive Implementation Roadmap

Following the successful execution of the PROMPT 5 pilot (Scheme 120377 holdings + 31 scheme SID enrichments), this roadmap outlines the structured execution plan to address the remaining data backlog across Indian mutual fund disclosures.

```
+-----------------------------------------------------------------------------------+
| PROMPT 5 PILOT (COMPLETED)                                                        |
| • 1 Scheme Holdings (217 positions) + 31 Scheme SIDs in mf_tracker_task4_isolated |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼
+-----------------------------------------------------------------------------------+
| WAVE 1: Tier-1 Direct-Disclosure AMCs & Flagship SIDs                             |
| • Holdings: SBI, HDFC, ICICI, Nippon, Kotak, Axis, ABSL (Top 8 AMCs)              |
| • REQ-20: Top 25 Flagship SIDs (~450 companion plans)                             |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼
+-----------------------------------------------------------------------------------+
| WAVE 2: Mid-Tier & Passive Index/ETF AMCs                                         |
| • Holdings: UTI, DSP, Mirae, Motilal, Edelweiss, Bandhan, Tata (~15 AMCs)         |
| • REQ-20: Mid-Tier & Passive Schemes (~600 companion plans)                       |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼
+-----------------------------------------------------------------------------------+
| WAVE 3: Portal-Gated & Boutique AMCs                                              |
| • Holdings: Boutique AMCs, specialized debt/liquid disclosures                    |
| • REQ-20: Remaining Verified Schemes (~636 companion plans)                       |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼
+-----------------------------------------------------------------------------------+
| WAVE 4: Blocked Schemes Governance & Official Audit Freeze                        |
| • Formal classification of 63 blocked schemes (FMPs, Interval funds, NFOs)        |
| • Production promotion gate via checksum-rehearsed DDL/DML script                 |
+-----------------------------------------------------------------------------------+
```

---

## 2. REQ-13: Portfolio Holdings Backlog & Wave Strategy

### Current Status
- **Total Registered Schemes:** 14,430
- **Portfolio-Verified Schemes:** 1,798
- **Remaining Unavailable Schemes:** 12,632 (across 40 AMCs with non-standard/gated disclosure portals + remaining scheme series)
- **Documented Blocked Schemes:** 63 schemes (54 closed-ended Fixed Maturity Plans/Interval funds + 9 NFOs without completed first-month disclosures)

### Wave Allocation for REQ-13
| Wave | Target AMCs / Categories | Target Scheme Count | Official Disclosure Source Format | Acquisition Strategy |
| :---: | :--- | :---: | :--- | :--- |
| **Wave 1** | **Top 8 High-AUM AMCs**<br>SBI, HDFC, ICICI, Nippon, Kotak, Axis, ABSL, Mirae Asset | ~4,500 schemes | Direct monthly Excel (.xlsx) and CSV files published on statutory disclosure pages | Automated parser using existing ICICI/HDFC normalization template with synthetic cash mapping |
| **Wave 2** | **Mid-Tier & Index Specialists**<br>UTI, DSP, Motilal Oswal, Edelweiss, Bandhan, Invesco, Tata, PPFAS, Groww, Zerodha | ~3,800 schemes | Tabular Excel & structured CSV downloads | Secondary normalization parser; automated cross-holding ISIN resolver |
| **Wave 3** | **Boutique & Debt Specialists**<br>Quantum, Samco, 360 ONE, Helios, Old Bridge, Trust, WhiteOak, Taurus, Sundaram | ~2,200 schemes | Web forms, monthly PDF portfolio disclosures, portal-gated downloads | Controlled headless table extraction pipeline with strict precision validators |
| **Wave 4** | **Remaining Tail & Blocked Schemes**<br>Institutional, closed-ended, and interval series | ~2,132 schemes | SID disclosures, statutory NFO filings, AMFI monthly NAV registries | Formal audit sign-off; mark genuine blocked schemes as `PORTFOLIO_BLOCKED` with evidence |

---

## 3. REQ-20: Fund Manager & Exit Load Metadata Backlog

### Current Status
- **Total Verified Schemes in Need of Metadata:** 1,798
- **Enriched Prior to Pilot:** 81 schemes
- **Enriched in Prompt 5 Pilot:** 31 schemes
- **Total Enriched in Test DB:** 112 schemes
- **Remaining Backlog to Enrich:** **1,686 verified schemes**

### Single-Portfolio Companion Plan Multiplier
Under SEBI circular `SEBI/HO/IMD/DF2/CIR/P/2018/137`, companion plans share a single investment team and statutory exit load structure. Enriching **1 physical SID** simultaneously resolves an average of **4 to 6 companion schemes** (Direct Growth, Direct IDCW, Regular Growth, Regular IDCW).

### Wave Allocation for REQ-20
| Wave | Target SIDs / Cohorts | Primary Schemes | Companion Schemes Resolved | Total Schemes Enriched | Target Cumulative Enriched |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **Baseline + Pilot** | Completed in Prompt 2 + Prompt 5 | 22 primary | 90 companions | 112 | 112 (6.2%) |
| **Wave 1** | Top 80 Flagship Equity & Hybrid Funds (HDFC, SBI, ICICI, Nippon, Kotak, Axis) | 80 primary | ~400 companions | ~480 | ~592 (32.9%) |
| **Wave 2** | Top 100 Debt & Liquid Funds (Short Term, Corporate Bond, Liquid, Money Market) | 100 primary | ~500 companions | ~600 | ~1,192 (66.3%) |
| **Wave 3** | Remaining 150 Passive, Thematic, and Boutique Schemes | 150 primary | ~494 companions | ~606 | **1,798 (100.0%)** |

---

## 4. Controlled Execution Protocol & Safety Gates

For all subsequent implementation waves, the team must adhere strictly to the following 5-point safety protocol:

1. **Test-First Isolation Gate:**
   - All acquisitions, extractions, DDL migrations, and DML updates must be rehearsed and verified exclusively inside `mf_tracker_task4_isolated` (or equivalent verified isolated test container).
   - `testDatabaseGuard.cjs` must remain mandatory and fail-closed across all scripts.

2. **Audit Logging & Zero-Overwrite Verification:**
   - Every metadata enrichment must be recorded in `metadata_audit_logs` with SHA-256 of the source SID, physical page reference, reviewer ID, old values, and new values.
   - Any attempt to overwrite existing non-null metadata without explicit supervisory approval will trigger an immediate transaction abort.

3. **Financial Precision Invariants:**
   - Portfolio weight sums must fall strictly within `[99.9900%, 100.0100%]`. Any holding extraction yielding `< 99.5%` or `> 100.5%` must be rejected as an incomplete extraction.
   - Cash and Net Current Assets must be categorized into standard synthetic ISINs (`SYN-RBI-REV-REPO`, `SYN-TREPS-MKT`, `SYN-CASHMARGINDE`, `SYN-NET-RECEIVABLES`).

4. **Automated Regression Suite Sign-Off:**
   - Before any wave is considered complete, the full test suite must pass with 100.0% clean status:
     - `test-retry-safety-regression.cjs` (Guard & concurrency)
     - `test-retry-functionality.cjs` (Retry idempotency)
     - `test-api.js` (End-to-end REST endpoints)
     - `npm run build` (Frontend production compilation)

5. **Production Migration Rehearsal:**
   - Promotion of verified records from test to production `mf_tracker` will only be executed via a dedicated, idempotently sealed promotion script that verifies database fingerprints before and after execution.
