# PROMPT 2B: REMAINING WORK & OPERATIONAL ROADMAP

**Project:** India Mutual Fund Portfolio Tracker V2  
**Specification Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Production Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Status:** 46 / 48 Requirements Complete (95.83% Strict Binary Compliance)  
**Remaining Requirements:** Exactly 2 (REQ-13 and REQ-20, both classified PARTIAL)  
**Target Goal:** 48 / 48 Complete (100.0% Strict Compliance) without compromising regulatory data authenticity

---

## 1. Executive Summary of Remaining Scope

The India Mutual Fund Portfolio Tracker V2 application architecture, backend APIs, frontend UI screens, test isolation guards, and database referential integrity are **100% complete and fully verified**.

The only remaining incomplete items are two data coverage requirements whose completion depends strictly on official AMC statutory disclosures:
1. **REQ-13 (Page 2, §4 — Registered AMC Coverage):** Expanding portfolio holdings coverage from the current **16 verified AMCs (1,798 schemes)** to all **56 registered AMCs (14,430 schemes)**.
2. **REQ-20 (Page 3, §5 — Fund Manager & Exit Load Metadata):** Enriching the remaining **1,695 verified schemes** with official Fund Manager names and Exit Load terms sourced from SEBI Scheme Information Documents (SIDs).

Under the project's strict **Anti-Fabrication Mandate**, simulated, estimated, or fabricated financial data is categorically prohibited. These two requirements cannot be marked COMPLETE through mock data or synthetic generators; they require authentic, verified regulatory source ingestion.

---

## 2. Work Item 1: REQ-13 — Expanding AMC Coverage (40 Remaining AMCs)

### 2.1 Current State
* **Supported AMCs in Master Database:** **56 / 56 AMCs (100.0%)**
* **AMCs with Verified Portfolio Holdings:** **16 AMCs (1,798 schemes, 105,511 holdings)**
* **AMCs Awaiting Official Disclosures:** **40 AMCs (12,632 schemes)**
* **Current Database Flag:** `portfolio_status = 'PORTFOLIO_UNAVAILABLE'` (accurately communicating to users that official filings have not yet been ingested).

### 2.2 The 40 AMCs Requiring Disclosure Ingestion

| AMC Slug | AMC Legal Name | Master Scheme Count | Target Filing Type |
| :--- | :--- | :---: | :--- |
| `360-one-mf` | 360 ONE Mutual Fund | 45 | Monthly Portfolio Excel |
| `abakkus-mf` | Abakkus Mutual Fund | 19 | Monthly Portfolio Excel |
| `aditya-birla-sun-life-mf` | Aditya Birla Sun Life Mutual Fund | 421 | Monthly Portfolio Excel/CSV |
| `alphagrep-mf` | AlphaGrep Mutual Fund | 12 | Monthly Portfolio Excel |
| `angel-one-mf` | Angel One Mutual Fund | 16 | Monthly Portfolio Excel |
| `ask-mf` | ASK Mutual Fund | 8 | Monthly Portfolio Excel |
| `axis-mf` | Axis Mutual Fund | 397 | Monthly Portfolio Excel |
| `bajaj-finserv-mf` | Bajaj Finserv Mutual Fund | 108 | Monthly Portfolio Excel |
| `bandhan-mf` | Bandhan Mutual Fund | 435 | Monthly Portfolio Excel |
| `bank-of-india-mf` | Bank of India Mutual Fund | 144 | Monthly Portfolio Excel |
| `canara-robeco-mf` | Canara Robeco Mutual Fund | 130 | Monthly Portfolio Excel |
| `carnelian-mf` | Carnelian Mutual Fund | 5 | Monthly Portfolio Excel |
| `choice-mf` | Choice Mutual Fund | 10 | Monthly Portfolio Excel |
| `edelweiss-mf` | Edelweiss Mutual Fund | 312 | Monthly Portfolio Excel |
| `franklin-templeton-mf` | Franklin Templeton Mutual Fund | 321 | Monthly Portfolio Excel/CSV |
| `hsbc-mf` | HSBC Mutual Fund | 282 | Monthly Portfolio Excel |
| `il-fs-mf` | IL&FS Mutual Fund | 12 | Monthly Portfolio Excel |
| `invesco-mf` | Invesco Mutual Fund | 249 | Monthly Portfolio Excel |
| `iti-mf` | ITI Mutual Fund | 114 | Monthly Portfolio Excel |
| `jio-blackrock-mf` | Jio BlackRock Mutual Fund | 35 | Monthly Portfolio Excel |
| `jm-financial-mf` | JM Financial Mutual Fund | 178 | Monthly Portfolio Excel |
| `kotak-mf` | Kotak Mahindra Asset Management Company Limited | 943 | Monthly Portfolio Excel/CSV |
| `lakshya-mf` | Lakshya Mutual Fund | 2 | Monthly Portfolio Excel |
| `lic-mf` | LIC Mutual Fund | 220 | Monthly Portfolio Excel |
| `mahindra-manulife-mf` | Mahindra Manulife Mutual Fund | 122 | Monthly Portfolio Excel |
| `mirae-mf` | Mirae Asset Investment Managers (India) Pvt. Ltd. | 284 | Monthly Portfolio Excel |
| `navi-mf` | Navi Mutual Fund | 76 | Monthly Portfolio Excel |
| `nj-mf` | NJ Mutual Fund | 25 | Monthly Portfolio Excel |
| `old-bridge-mf` | Old Bridge Mutual Fund | 12 | Monthly Portfolio Excel |
| `pgim-india-mf` | PGIM India Mutual Fund | 199 | Monthly Portfolio Excel |
| `quant-mf` | quant Mutual Fund | 145 | Monthly Portfolio Excel |
| `shriram-mf` | Shriram Mutual Fund | 39 | Monthly Portfolio Excel |
| `sundaram-mf` | Sundaram Mutual Fund | 277 | Monthly Portfolio Excel |
| `taurus-mf` | Taurus Mutual Fund | 36 | Monthly Portfolio Excel |
| `the-wealth-company-mf` | The Wealth Company Mutual Fund | 49 | Monthly Portfolio Excel |
| `trust-mf` | Trust Mutual Fund | 48 | Monthly Portfolio Excel |
| `unifi-mf` | Unifi Mutual Fund | 6 | Monthly Portfolio Excel |
| `union-mf` | Union Mutual Fund | 151 | Monthly Portfolio Excel |
| `uti-mf` | UTI Mutual Fund | 1,373 | Monthly Portfolio Excel/CSV |
| `whiteoak-capital-mf` | WhiteOak Capital Mutual Fund | 80 | Monthly Portfolio Excel |

### 2.3 Operational Execution Plan for AMC Ingestion
For each AMC batch:
1. **Source Discovery:** Download official monthly portfolio Excel/CSV filings from the AMC statutory disclosure portal (mandated under SEBI Circular `SEBI/HO/IMD/DF2/CIR/P/2018/92`).
2. **Adapter Construction:** Develop or configure standardized format adapters in `backend/src/adapters/` matching the AMC's specific workbook layout (e.g. column headers, multi-sheet structures, summary row locations).
3. **ISIN & Instrument Validation:**
   - Verify every instrument ISIN against ISO 6166 check-digit algorithms.
   - For Cash, TREPS, Reverse Repo, and Net Current Assets, assign standard synthetic identifiers (`SYN-TREPS-*`, `SYN-NET-RECEIVABLES`).
4. **Pre-Commit Tolerance Verification:**
   - Execute dry-run parsing in an isolated test database (`mf_tracker_task4_isolated`).
   - Assert statutory weight sum: $95.0\% \le \sum w_i \le 105.0\%$.
   - Assert absolute valuation reconciliation: $\sum \text{market\_value\_in\_inr} == \text{Total Net Assets}$.
5. **Atomic Production Ingestion:**
   - Ingest holdings via Dijkstra lock-ordered transaction.
   - Update scheme status to `portfolio_status = 'PORTFOLIO_VERIFIED'`.
   - Log batch completion in `batch_sync_logs`.

---

## 3. Work Item 2: REQ-20 — Metadata Completeness (Fund Manager & Exit Load)

### 3.1 Current State
* **Total Portfolio Verified Schemes:** **1,798**
* **Schemes with Populated Fund Manager & Exit Load:** **103 schemes (5.73%)**
  * Sourced and cross-verified from official Scheme Information Documents (SIDs).
* **Schemes with NULL Fund Manager & Exit Load:** **1,695 schemes (94.27%)**
  * In monthly portfolio disclosure workbooks (Excel/CSV), AMCs publish holdings, NAV, and AUM, but omit qualitative manager biographies and exit load tier schedules.
  * In strict adherence to anti-fabrication rules, unverified schemes are left `NULL`, rendering clean `Not Disclosed` indicators in the UI.

### 3.2 Operational Execution Plan for Metadata Enrichment
To safely achieve 100% metadata coverage without synthetic fabrication:

1. **Source Identification:**
   - Collect official SEBI-filed Scheme Information Documents (SIDs) and Key Information Memorandums (KIMs) for the 1,695 verified schemes.
   - Target Tier-1 AMCs with highest AUM first (SBI, Nippon, Baroda, Tata, Groww, DSP).
2. **Four-Eyes Staging & Audit Pipeline:**
   - Use the pre-existing `metadata_audit_logs` schema to stage candidate updates:
     ```sql
     INSERT INTO metadata_audit_logs (
       staging_record_id, scheme_code, reviewer_id, reviewer_role,
       action, source_url, source_sha256, old_values, new_values, promotion_result
     ) ...
     ```
   - Record SHA-256 hash and official source URL for every SID document.
3. **Controlled Promotion Script:**
   - Run automated pre-promotion sanity checks ensuring non-empty manager strings and valid exit load textual slabs.
   - Apply updates to `mutual_funds.fund_manager` and `mutual_funds.exit_load` within an audited transaction.
4. **Validation:**
   - Assert 0 synthetic records.
   - Re-run `test-api.js` to ensure API payloads reflect newly enriched metadata without regressions.

---

## 4. Verification & Testing Checklist Before Deployment

Before deploying changes for either work item, the following regression checklist must be executed:

- [ ] **Test Database Isolation:** Run all scripts with `assertTestDatabase()` to ensure zero production contamination.
- [ ] **Lockfile Concurrency:** Verify `monthly-sync.lock` prevents overlapping scheduler invocations.
- [ ] **Advisory Lock Deduplication:** Verify `logIneligibleFailure()` avoids redundant failure logs on repeated runs.
- [ ] **Regression Suite Pass:** Execute `node backend/scripts/test-retry-safety-regression.cjs` (31/31 assertions).
- [ ] **API Suite Pass:** Execute `node backend/scripts/test-api.js` (95/95 assertions).
- [ ] **Retry Suite Pass:** Execute `node backend/scripts/test-retry-functionality.cjs` (65/65 assertions).
- [ ] **Frontend Build Verification:** Execute `npm.cmd --prefix frontend run build` (0 build errors).

---

## 5. Milestone & Compliance Trajectory

```
Current Baseline:
[===============================================>--] 95.83% Strict (46/48 Complete)

Milestone 1: Metadata Enrichment (REQ-20 Complete)
[================================================>-] 97.92% Strict (47/48 Complete)

Milestone 2: 40 AMC Portfolio Filings Ingestion (REQ-13 Complete)
[==================================================] 100.0% Strict (48/48 Complete)
```

By completing these two authentic ingestion workflows, the project will achieve full 100% compliance with zero synthetic compromises.
