# PROMPT 7: REMAINING AMC WAVES & STRATEGIC ROADMAP

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit & Ingestion Cycle:** Wave 2 Controlled Ingestion (Prompt 7)  
**Execution Timestamp:** 2026-11-19T13:00:00+05:30  
**Mode:** Architectural Planning & Multi-Wave Roadmap  

---

## 1. Portfolio Coverage Progress Overview

With the successful execution of Wave 1 (Prompts 6/6A/6B/6C) and Wave 2 (Prompt 7), genuine statutory portfolio coverage has expanded progressively under strict fail-closed isolation:

```
========================================================================================
CYCLE / MILESTONE               NEW SCHEMES INGESTED    TOTAL VERIFIED FUNDS    TOTAL HOLDINGS
========================================================================================
Production Baseline (Prompt 2A) —                       1,798                   105,511
Wave 1 (Zerodha, Groww, Tata)   +6                      1,804                   106,387
Wave 2 (Baroda BNP, SBI, Tata)  +5                      1,809                   106,548
========================================================================================
```

### Cumulative AMC Engagement Status
- **Total AMCs Registered:** 56
- **AMCs with Active Verified Portfolios:** 19 AMCs
- **AMCs in Ingestion Pipeline / Unavailable:** 37 AMCs
- **Total Active Schemes in Database:** 14,430
- **Total Portfolio-Verified Schemes (Isolated DB):** 1,809 (12.54%)
- **Total Portfolio-Unavailable Schemes (Isolated DB):** 12,621 (87.46%)

---

## 2. Ingestion Pipeline for Wave 3

Wave 3 will focus on high-priority AMCs with existing multi-scheme physical disclosure workbooks on disk or accessible statutory repositories:

### Candidate AMC 1: Bandhan Mutual Fund (AMC ID: 22)
- **Status:** Verified monthly workbook available in local repository (`bandhan_all_schemes_*.xlsx`).
- **Target Schemes:**
  - Bandhan Core Equity Fund (Direct Growth / IDCW)
  - Bandhan Sterling Value Fund (Direct Growth)
  - Bandhan Large Cap Fund (Direct Growth)
- **Estimated Position Count:** ~150 to 180 holdings.

### Candidate AMC 2: DSP Mutual Fund (AMC ID: 15)
- **Status:** Standardized monthly disclosures available.
- **Target Schemes:**
  - DSP Flexi Cap Fund (Direct Growth)
  - DSP Midcap Fund (Direct Growth)
- **Estimated Position Count:** ~110 to 140 holdings.

### Candidate AMC 3: Invesco Mutual Fund (AMC ID: 27)
- **Status:** Official disclosures available in Excel format.
- **Target Schemes:**
  - Invesco India Growth Opportunities Fund (Direct Growth)
  - Invesco India Multicap Fund (Direct Growth)
- **Estimated Position Count:** ~100 to 130 holdings.

---

## 3. Classification of Remaining Unavailable Schemes (12,621 Schemes)

The remaining 12,621 schemes in `PORTFOLIO_UNAVAILABLE` status fall into three distinct structural categories:

### Category A: Eligible Active Open-Ended Schemes (Actionable for Waves 3–8)
- **Estimated Count:** ~1,200 to 1,500 distinct underlying investment portfolios (~6,000 to 7,500 plan/option variants).
- **Strategy:** Ingest via automated multi-scheme workbook parsers in controlled batches of 3 AMCs per wave.

### Category B: Closed-Ended & Matured Schemes (Maturity Archive)
- **Estimated Count:** ~4,200 schemes (Fixed Maturity Plans - FMPs, Capital Protection Funds, Interval Funds).
- **Reason:** Many of these series have matured or ceased publishing monthly open portfolio updates.
- **Strategy:** Retain in `PORTFOLIO_UNAVAILABLE` or classify as `MATURED_ARCHIVED` in accordance with SEBI lifecycle standards.

### Category C: Blocked / NFO / Ineligible Schemes
- **Documented Count:** 63 schemes (formally audited in Prompt 4/4A).
- **Reason:** NFO schemes in initial subscription periods without deployed portfolios, or schemes merged into parent funds.
- **Strategy:** Exclude from active retry sweeps via fail-closed audit logs (`RETRY_BLOCKED` status).

---

## 4. Production Promotion Gate Criteria

Before any Wave 1 or Wave 2 records are promoted from `mf_tracker_task4_isolated` to `mf_tracker`:
1. **Zero Regression Guarantee:** All test suites must pass 100%.
2. **Schema & Migration Lock:** Zero schema alterations or unverified Prisma migrations.
3. **Dual-Audit Sign-Off:** Independent forensic verification must confirm exact matching of:
   - ISINs, security types, quantities, and market values against AMC source workbooks.
   - Published NAVs and AUMs.
   - 100.0000% weight totals with zero arithmetic truncation.
4. **Controlled Migration Script:** Promotion must be performed via an idempotent, auditable SQL script wrapped in a single transaction with pre- and post-flight validation checks.

---

## 5. Strategic Recommendation

- **Stop Condition:** Wave 2 is fully complete. Wave 3 should be executed in a dedicated, isolated execution cycle following independent verification.
- **Zero Production Mutations:** `mf_tracker` remains strictly isolated until formal deployment sign-off.
