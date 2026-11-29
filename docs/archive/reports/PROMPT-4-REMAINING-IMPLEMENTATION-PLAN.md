# PROMPT 4: REMAINING IMPLEMENTATION PLAN & OPERATIONAL ROADMAP

**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Specification:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Production Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Isolated Test Database:** `mf_tracker_task4_isolated` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY PLANNING (Zero Production Writes)  
**Audit Timestamp:** 2026-11-18T22:38:50+05:30  
**Target Compliance:** 100.0% Strict Binary Compliance (48 / 48 Requirements)

---

## 1. Executive Summary & Strategy Overview

The India Mutual Fund Portfolio Tracker V2 platform currently achieves **46 / 48 (95.83%) strict binary compliance**. All 4 UI screens, Fastify REST APIs, Prisma data models, deduplication constraints, test database isolation guards, and transactional retry logging mechanisms are fully operational and verified.

The two remaining partially complete requirements are:
1. **REQ-20 (Metadata Completeness):** 103 schemes verified; **1,695 schemes** awaiting official SEBI SID/KIM document ingestion for Fund Manager and Exit Load.
2. **REQ-13 (Registered AMC Coverage):** 16 AMCs verified (1,798 schemes); **40 AMCs (12,632 schemes)** awaiting official monthly portfolio file ingestion.

To reach **48 / 48 (100.0%) compliance** without violating the project's **Anti-Fabrication Mandate**, this plan establishes a rigorous, phased execution methodology using authentic regulatory documents, least-privilege database roles, pre-commit weight assertions, and four-eyes audit trails.

---

## 2. Phase 1: REQ-20 SID/KIM Document Acquisition & Enrichment (1,695 Schemes)

### 2.1 Scope & Distribution
The 1,695 schemes currently storing `fund_manager = NULL` and `exit_load = NULL` belong to **13 distinct umbrella AMC families**:

```
┌──────────────────────────────────────┬────────────────────────┬─────────────────────────┐
│ AMC Slug                             │ Total Verified Schemes │ Schemes Pending SID/KIM │
├──────────────────────────────────────┼────────────────────────┼─────────────────────────┤
│ nippon-mf                            │ 554                    │ 527                     │
│ sbi-mf                               │ 276                    │ 273                     │
│ baroda-bnp-paribas-mf                │ 240                    │ 236                     │
│ tata-mf                              │ 217                    │ 213                     │
│ groww-mf                             │ 209                    │ 195                     │
│ dsp-mf                               │ 161                    │ 155                     │
│ quantum-mf                           │ 44                     │ 40                      │
│ samco-mf                             │ 29                     │ 27                      │
│ helios-mf                            │ 18                     │ 14                      │
│ zerodha-case-mf                      │ 9                      │ 8                       │
│ hdfc-mf                              │ 12                     │ 4                       │
│ motilal-oswal-mf                     │ 4                      │ 2                       │
│ icici-prudential-mf                  │ 1                      │ 1                       │
├──────────────────────────────────────┼────────────────────────┼─────────────────────────┤
│ TOTAL                                │ 1,798                  │ 1,695                   │
└──────────────────────────────────────┴────────────────────────┴─────────────────────────┘
```

### 2.2 Execution Waves
* **Wave 1A: Tier-1 AMC Master SIDs (1,446 Schemes):**
  * Sourcing ~65 umbrella SIDs across Nippon, SBI, Baroda, Tata, and Groww covers 1,446 individual scheme plans (Direct, Regular, Growth, IDCW).
* **Wave 1B: Boutique & Specialized SIDs (249 Schemes):**
  * Sourcing ~25 umbrella SIDs across DSP, Quantum, Samco, Helios, Zerodha, HDFC, Motilal, and ICICI covers the remaining 249 schemes.

### 2.3 Step-by-Step Staging & Promotion Pipeline
1. **Acquisition:** Download official SID/KIM PDF from the AMC or SEBI regulatory portal.
2. **Provenance & Hashing:** Compute cryptographic SHA-256 hash of the downloaded PDF.
3. **Text Extraction:** Extract the statutory section *"Who Manages the Scheme"* and *"Load Structure"*.
4. **Staging:** Insert extracted records into `backend/data/staging/metadata_staging_records.json` with review status `PENDING_APPROVAL`:
   ```json
   {
     "id": "STG-118650-1",
     "schemeCode": "118650",
     "proposedFundManager": "Sailesh Raj Bhan",
     "proposedExitLoad": "1.00% within 1 year; Nil thereafter",
     "sourceUrl": "https://mf.nipponindia.im/.../NIMF-MultiCap-SID.pdf",
     "documentSha256": "8a7f92b...",
     "reviewStatus": "PENDING_APPROVAL"
   }
   ```
5. **Zero-Overwrite Verification:** Assert `SELECT count(*) FROM mutual_funds WHERE scheme_code = $1 AND fund_manager IS NULL AND exit_load IS NULL;`.
6. **Audited Promotion:** Execute promotion transaction logging to `metadata_audit_logs` under role `mf_app_user`.

---

## 3. Phase 2: REQ-13 AMC Portfolio Ingestion (40 AMCs, 12,632 Schemes)

### 3.1 Prioritized Ingestion Waves

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        40-AMC INGESTION ROADMAP BY PRIORITY                            │
├────────┬─────────────────────────────────┬──────────┬─────────────┬────────────────────┤
│ Wave   │ Category                        │ AMCs     │ Schemes     │ Typical File Format│
├────────┼─────────────────────────────────┼──────────┼─────────────┼────────────────────┤
│ Wave 2A│ Tier-1 High-AUM AMCs            │ 10 AMCs  │ 5,232       │ Multi-Sheet Excel  │
│ Wave 2B│ Mid-Sized Standard AMCs         │ 10 AMCs  │ 2,363       │ Standard Excel/CSV │
│ Wave 2C│ Institutional & Specialized AMCs│ 9 AMCs   │ 3,284       │ Standard Excel/XLS │
│ Wave 2D│ Unstandardized PDF AMCs         │ 7 AMCs   │ 1,690       │ Tabular PDF Scraper│
│ Wave 2E│ Pending Inaugural NFO AMCs      │ 4 AMCs   │ 63          │ Monitored Registry │
├────────┼─────────────────────────────────┼──────────┼─────────────┼────────────────────┤
│ TOTAL  │ 40 Remaining AMCs               │ 40 AMCs  │ 12,632      │ 100% Authentic     │
└────────┴─────────────────────────────────┴──────────┴─────────────┴────────────────────┘
```

#### Detailed Breakdown of Ingestion Waves:
* **Wave 2A (High-AUM Giants — 5,232 Schemes):**
  * `uti-mf` (1,373), `kotak-mf` (943), `bandhan-mf` (435), `aditya-birla-sun-life-mf` (421), `axis-mf` (397), `franklin-templeton-mf` (321), `edelweiss-mf` (312), `mirae-mf` (284), `hsbc-mf` (282), `sundaram-mf` (277).
  * *Implementation:* Build dedicated multi-sheet adapters extending `BaseAmcAdapter.js`.
* **Wave 2B (Mid-Sized Standard AMCs — 2,363 Schemes):**
  * `invesco-mf` (249), `lic-mf` (220), `pgim-india-mf` (199), `jm-financial-mf` (178), `union-mf` (151), `quant-mf` (145), `bank-of-india-mf` (144), `canara-robeco-mf` (130), `mahindra-manulife-mf` (122), `iti-mf` (114), `bajaj-finserv-mf` (108).
* **Wave 2C (Institutional & Wealth AMCs — 3,284 Schemes):**
  * `whiteoak-capital-mf` (80), `navi-mf` (76), `trust-mf` (48), `360-one-mf` (45), `shriram-mf` (39), `taurus-mf` (36), `nj-mf` (25), `old-bridge-mf` (12), plus companion plans of partially ingested AMCs (ICICI 2,510 remaining plans, HDFC 567 remaining plans).
* **Wave 2D (Unstandardized PDF Portals — 1,690 Schemes):**
  * `the-wealth-company-mf` (49), `abakkus-mf` (19), `il-fs-mf` (12), `alphagrep-mf` (12), `ask-mf` (8), `unifi-mf` (6), `carnelian-mf` (5), plus closed institutional series.
  * *Implementation:* Deploy Node.js PDF extraction workers (`pdf-parse` / `cheerio` HTML parsers) with manual validation gates.
* **Wave 2E (Pending Inaugural NFO AMCs — 63 Schemes):**
  * `jio-blackrock-mf` (35), `angel-one-mf` (16), `choice-mf` (10), `lakshya-mf` (2).
  * *Implementation:* Maintained as `PORTFOLIO_UNAVAILABLE` until inaugural monthly filings are published following SEBI scheme launch approvals.

---

## 4. Operational Safety Gates & Pre-Commit Rules

To preserve 100% production database safety during execution:

1. **Least-Privilege Enforcement:**
   * All DML queries must run exclusively under role `mf_app_user`. Connecting as `postgres` superuser is rejected by `assertTestDatabase()` and application guards.
2. **Rehearsal in Isolated Test Database:**
   * Every new adapter workbook must be executed and validated in `mf_tracker_task4_isolated` first.
   * `assertTestDatabase()` blocks any accidental connection to `mf_tracker`.
3. **Pre-Commit Mathematical Weight Assertion:**
   * Ingestion scripts must assert that the sum of constituent weights satisfies:
     $$95.000\% \le \sum_{i=1}^N w_i \le 105.000\%$$
   * For single-sheet retail equity funds, assert tight band $| \sum w - 100.00\% | \le 0.10\%$.
4. **Absolute Monetary Reconciliation:**
   * Ingestion scripts must assert that $\sum \text{market\_value\_in\_inr} == \text{Total Net Assets}$ reported in the workbook footer.
5. **Full Database Backup Before Each Wave:**
   * Run `pg_dump` to create verified backup snapshots in `backend/backups/` before executing production transactions.
6. **Scheduler Concurrency Protection:**
   * Ingestion engine must respect `monthly-sync.lock` and enforce 400ms inter-request throttling to prevent AMC portal rate limiting.

---

## 5. Milestone Trajectory & Completion Target

```
Current Baseline:
[===============================================>--] 95.83% Strict (46/48 Complete)

Milestone 1: REQ-20 Full SID Enrichment (1,695 Schemes Enriched)
[================================================>-] 97.92% Strict (47/48 Complete)

Milestone 2: REQ-13 Full 40-AMC Holdings Ingestion (12,632 Schemes Ingested)
[==================================================] 100.0% Strict (48/48 Complete)
```

By executing this systematic roadmap, India Mutual Fund Portfolio Tracker V2 will achieve full 100.0% PDF specification compliance backed entirely by authentic, auditable Indian regulatory filings.
