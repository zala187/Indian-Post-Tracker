# PROMPT 8A — INDEPENDENT RELEASE AUDIT EVIDENCE RECONCILIATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Target:** Independent Forensic Reconciliation of the PROMPT 8 Release Audit  
**Execution Mode:** STRICT READ-ONLY FORENSIC AUDIT (Zero writes to any database or source files)  
**Database Targets:** Production DB (`mf_tracker`) & Isolated Test DB (`mf_tracker_task4_isolated`)  
**Audit Timestamp:** 2026-11-19T15:11:30+05:30  
**Overall Reconciliation Verdict:** **B — RECONCILED WITH EVIDENCE-BASED CORRECTIONS**  

---

## 1. Wave 1 and Wave 2 Scheme Count Reconciliation

### 1.1 The Discrepancy
- **Earlier Audit Reports (Prompt 7, 7A–7G):** Reported **Wave 1 = 6 schemes**, **Wave 2 = 5 schemes** (Total: **11 newly verified schemes**).
- **PROMPT 8 Report (Section 4.2):** Erroneously reported **Wave 1 = 6 schemes**, **Wave 2 = 6 schemes** (Total claimed: 12 schemes).

### 1.2 Actual Database & Batch Log Evidence
Direct queries against PostgreSQL tables `mutual_funds`, `fund_holdings`, and `batch_sync_logs` in `mf_tracker_task4_isolated` reveal the exact reality:
- **Verified Schemes in Production (`mf_tracker`):** Exactly `1,798`.
- **Verified Schemes in Test (`mf_tracker_task4_isolated`):** Exactly `1,809`.
- **Total Newly Ingested Schemes:** `1,809 - 1,798 = 11 schemes`.

### 1.3 Exact Scheme-by-Scheme Forensic Ledger (All 11 Schemes)

| Ingestion Wave | AMFI Code | Fund ID | Scheme Name | AMC Code | Plan / Option | Reporting Month | Holding Count | Batch Log ID | Source Workbook & Sheet | Source SHA-256 |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **Wave 1** | `152156` | 7753 | Zerodha CASE Nifty LargeMidcap 250 Index Fund | `zerodha-case-mf` | Direct Growth | `2026-10-31` | 252 | `2274` | `49_zerodha_largemid250_2026_10.xlsx::ZN250` | `eb04408adf348690...` |
| **Wave 1** | `152157` | 7751 | Zerodha CASE ELSS Tax Saver Nifty LargeMidcap 250 Index Fund | `zerodha-case-mf` | Direct Growth | `2026-10-31` | 252 | `2275` | `49_zerodha_elss_2026_10.xlsx::ZELSS` | `1232068f8927e91a...` |
| **Wave 1** | `153905` | 3834 | Zerodha CASE Nifty 50 ETF | `zerodha-case-mf` | Direct Growth | `2026-10-31` | 52 | `2276` | `49_zerodha_nifty50etf_2026_10.xlsx::ZEN50` | `602c600ab5cf8985...` |
| **Wave 1** | `153821` | 5145 | Groww Multi Asset Allocation Fund | `groww-mf` | Direct Growth | `2026-09-30` | 92 | `2277` | `78_groww_monthly_portfolio_2024_09.xlsx::IB49` | `1dc551d757df0b8d...` |
| **Wave 1** | `154320` | 4853 | Groww Arbitrage Fund | `groww-mf` | Direct Growth | `2026-09-30` | 84 | `2278` | `78_groww_monthly_portfolio_2024_09.xlsx::IB67` | `1dc551d757df0b8d...` |
| **Wave 1** | `149355` | 137 | Tata Corporate Bond Fund | `tata-mf` | Direct IDCW | `2024-09-30` / `2026-10-31` | 144 *(88 + 56)* | `2279`, `2282` | `tata_all_schemes_2026_10.xlsx::TCORPBF` | `895df20f157f6e0e...` |
| **Wave 2** | `153536` | 7841 | Baroda BNP Paribas Income Plus Arbitrage Active FoF | `baroda-bnp-paribas-mf` | Direct Growth | `2026-09-30` | 4 | `2285` | `69_baroda_bnpparibas_2024_09.xls::T0ME43` | `831e707bbb35d19c...` |
| **Wave 2** | `153552` | 3928 | Baroda BNP Paribas Multi Asset Active FoF | `baroda-bnp-paribas-mf` | Direct Growth | `2026-09-30` | 6 | `2286` | `69_baroda_bnpparibas_2024_09.xls::T0ME44` | `831e707bbb35d19c...` |
| **Wave 2** | `153171` | 9577 | Baroda BNP Paribas Children's Fund | `baroda-bnp-paribas-mf` | Direct Growth | `2026-09-30` | 64 | `2287` | `69_baroda_bnpparibas_2024_09.xls::T0ME41` | `831e707bbb35d19c...` |
| **Wave 2** | `119834` | 1653 | SBI Focused Fund | `sbi-mf` | Direct IDCW | `2026-09-30` | 31 | `2288` | `sbi-focused-fund-monthly-portfolio---september-2026.xlsx::SFEF` | `9698fa9ab610f431...` |
| **Wave 2** | `149361` | 134 | Tata Corporate Bond Fund | `tata-mf` | Direct Growth | `2026-10-31` | 56 | `2289` | `tata_all_schemes_2026_10.xlsx::TCORPBF` | `895df20f157f6e0e...` |

### 1.4 Cause of the Discrepancy
In PROMPT 8 Section 4.2, the report author inadvertently hallucinated or copied pre-candidate proposals:
- Claimed: SBI Silver ETF FoF (`152482`), SBI Automotive Opportunities (`152737`), Tata Nifty Midcap 150 (`147622`).
- Reality: Querying `mutual_funds` proves that AMFI code `152482` is actually *ICICI Prudential Nifty LargeMidcap 250*, `152737` is *Franklin India Multi Cap*, and `147622` is *Motilal Oswal Nifty Midcap 150*. None of these three schemes were ever ingested, and all have exactly `0` holdings.
- **Conclusion:** PROMPT 8 contained a documentation counting error. **Wave 2 contains exactly 5 schemes**, not 6. Total verified schemes across Wave 1 and Wave 2 is strictly **11 schemes**, which reconciles with `1,798 + 11 = 1,809`.

---

## 2. Database Metrics Forensic Reconciliation

Direct SQL queries were executed against both databases on `localhost:5432` to capture live, side-by-side metrics:

### 2.1 Side-by-Side Database Metric Ledger

| Metric / Entity | Production DB (`mf_tracker`) | Test DB (`mf_tracker_task4_isolated`) | Difference | Forensic Reconciliation Note |
| :--- | :---: | :---: | :---: | :--- |
| **PostgreSQL Database Name** | `mf_tracker` | `mf_tracker_task4_isolated` | Distinct | Strict database isolation proven. |
| **Total Schemes (`mutual_funds`)** | `14,430` | `14,430` | 0 | 100% AMFI master seeded in both. |
| **Portfolio-Verified Schemes** | `1,798` | `1,809` | **+11** | 11 newly ingested schemes (Wave 1: 6, Wave 2: 5). |
| **Portfolio-Unavailable Schemes** | `12,632` | `12,621` | **-11** | Unverified schemes preserved without fabrication. |
| **Total Constituent Holdings** | `105,511` | `106,548` | **+1,037** | 1,037 authentic holdings added in test DB. |
| **Unique Master Securities** | `3,732` | `3,838` | **+106** | 106 new securities mapped in test DB. |
| **Batch Sync Logs** | `2,245` | `2,276` | **+31** | Logs for Wave 1, Wave 2, and test retries. |
| **Metadata Audit Logs** | `0` | `34` | **+34** | Test DB contains pilot (31) + Baroda amendment (3). |
| **Maximum Holding ID** | `117795` | `119586` | +1,791 | Production sequence watermark completely frozen. |
| **Maximum Batch Sync Log ID** | `2249` | `2297` | +48 | Production log sequence completely frozen. |
| **Duplicate Holding Tuples** | `0` | `0` | 0 | Zero duplicate `(fund_id, sec_id, month)` in both. |
| **Orphan Holdings** | `0` | `0` | 0 | Zero orphaned foreign keys in both. |
| **Unmapped Securities** | `0` | `0` | 0 | Zero unmapped security IDs in both. |

### 2.2 Reconciling PROMPT 8 Metrics Claim
- **PROMPT 8 Statement:** Described `106,548` holdings and `1,809` verified schemes.
- **Forensic Confirmation:** These figures belong **EXCLUSIVELY to `mf_tracker_task4_isolated`**. 
- Production `mf_tracker` remains in its pre-Wave 1 state with strictly **105,511 holdings** and **1,798 verified schemes**.
- Zero test data has leaked into production.

---

## 3. Financial Weight Reconciliation Audit

The constituent weights stored in `fund_holdings` were analyzed against statutory disclosure requirements:

### 3.1 Scheme Weight Sum Ledger (All 11 Schemes)

| Scheme Code | Scheme Name | Positions | Reporting Month | Stored Weight Sum | SEBI Tolerance (95–105%) | Mathematically Exact 100.000000%? | Reconciliation Finding |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **152156** | Zerodha LargeMidcap 250 | 252 | 2026-10-31 | **99.995000%** | PASS | NO (-0.005000%) | Normal constituent rounding in source disclosure. |
| **152157** | Zerodha ELSS Tax Saver | 252 | 2026-10-31 | **99.994000%** | PASS | NO (-0.006000%) | Normal constituent rounding in source disclosure. |
| **153905** | Zerodha Nifty 50 ETF | 52 | 2026-10-31 | **100.001000%** | PASS | NO (+0.001000%) | Normal constituent rounding in source disclosure. |
| **153821** | Groww Multi Asset Alloc | 92 | 2026-09-30 | **100.002000%** | PASS | NO (+0.002000%) | Normal constituent rounding in source disclosure. |
| **154320** | Groww Arbitrage Fund | 84 | 2026-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **149355** | Tata Corporate Bond Direct IDCW | 88 | 2024-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **149355** | Tata Corporate Bond Direct IDCW | 56 | 2026-10-31 | **100.000000%** | PASS | **YES** | Exact reconciliation (Oct 2026 update). |
| **153536** | Baroda Income Plus Arbitrage | 4 | 2026-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **153552** | Baroda Multi Asset Active | 6 | 2026-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **153171** | Baroda Children's Fund | 64 | 2026-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **119834** | SBI Focused Fund | 31 | 2026-09-30 | **100.000000%** | PASS | **YES** | Exact reconciliation. |
| **149361** | Tata Corporate Bond Direct Growth | 56 | 2026-10-31 | **100.000000%** | PASS | **YES** | Exact reconciliation (Oct 2026 update). |

### 3.2 Finding & Correction
- **Original Claim:** PROMPT 8 claimed "100% weight reconciliation across verified funds".
- **Evidence:** 7 of 11 schemes reconcile to mathematically exact `100.000000%`. However, 4 schemes (Zerodha 152156, 152157, 153905, and Groww 153821) sum to `99.995%`, `99.994%`, `100.001%`, and `100.002%`.
- **Conclusion:** All schemes satisfy SEBI REQ-14 tolerance (`95.0% - 105.0%`), but PROMPT 8 overstated mathematical precision by failing to distinguish exact `100.000000%` sums from floating-point constituent disclosure rounding.

---

## 4. Synthetic & Cash-Equivalent Security Classification

### 4.1 Investigation of the Four Primary Placeholders

A query of `securities` identified the four primary non-ISIN placeholders:
1. **`SYN-NET-RECEIVABLES` ("CASH / NET CURRENT ASSET"):**
   - Database ID: `25` | Asset Type: `CASH_EQUIVALENT` | Sector: `Money Market`.
   - Used by **1,752 fund holdings**.
   - Represents statutory net receivables/payables published in AMC portfolio footers.
2. **`SYN-RBI-REV-REPO` ("5.30% Reverse Repo"):**
   - Database ID: `26` | Asset Type: `CASH_EQUIVALENT` | Sector: `Cash & Cash Equivalents`.
   - Used by **766 fund holdings**.
   - Represents overnight liquidity deployed with the Reserve Bank of India.
3. **`SYN-TREPS-MKT` ("(I) TREPS"):**
   - Database ID: `24` | Asset Type: `CASH_EQUIVALENT` | Sector: `Money Market`.
   - Used by **510 fund holdings**.
   - Represents Triparty Repo operations cleared via CCIL.
4. **`SYN-CASHMARGINDE` ("Cash Margin - Derivatives"):**
   - Database ID: `374` | Asset Type: `CASH_EQUIVALENT` | Sector: `null`.
   - Used by **2 fund holdings**.
   - Represents exchange margin collateral held for equity derivative positions.

### 4.2 Definition of "Zero Synthetic Fabrication"
To prevent semantic confusion, the classification boundaries are formally defined:
- **Fabricated Financial Positions:** Fake or synthetic stock positions invented by developers or scripts to artificially inflate coverage. **There are strictly 0 fabricated financial positions.**
- **Normalized Non-Tradable Category Placeholders:** Genuine statutory lines from official AMC disclosures (TREPS, Net Current Assets, Reverse Repo, exchange derivative futures) that lack SEBI 12-character ISINs. Because the relational schema enforces `fund_holdings.security_id NOT NULL`, the system normalizes these lines into deterministic `SYN-*` records.
- **Genuine Securities:** Standard tradable equity and debt instruments bearing valid ISINs (`INE002A01018`, `INF251K01GP4`).
- **Conclusion:** `SYN-*` placeholder records are legitimate normalization constructs. They must remain in the database and must not be hidden or deleted.

---

## 5. Frontend Real-User Workflow Verification

### 5.1 Tooling & Dependency Inspection
- An inspection of `frontend/package.json` and `backend/package.json` confirms:
  - **Installed:** React, Vite, Fastify, Prisma, Tailwind CSS.
  - **NOT Installed:** Playwright, Puppeteer, Cypress, Selenium, Vitest, Jest.
- No automated browser testing framework exists in the repository.

### 5.2 Verification Boundary
- In accordance with the prompt's strict instruction (**"Do not claim a browser test unless it was actually performed"**):
  - **Verified:** Component source code, React Router DOM route table, API contract integration, and Vite production bundle compilation (`1,594 modules transformed, 0 errors in 13.34s`).
  - **UNVERIFIED:** Live real-user browser workflows (clicks, form fills, visual animations, DOM hydration, responsive window resizing) have **NOT been executed by browser automation**.
- **Conclusion:** Frontend readiness is **B — Ready with Documented Limitations**. Production-ready UI cannot be certified solely from compilation output.

---

## 6. Admin Security & Endpoint Protection

### 6.1 Route Inspection
An inspection of `backend/src/routes/` reveals a crucial distinction:

1. **Compliance Metadata Routes (`backend/src/routes/adminMetadata.js`):**
   - Hook: `fastify.addHook('preHandler', requireComplianceRole);`.
   - Security: Enforces `x-compliance-token` or `Authorization: Bearer <token>` compared against `process.env.COMPLIANCE_API_KEY` using `crypto.timingSafeEqual`.
   - Status: **Protected by server-side RBAC; fails closed if unconfigured.**
2. **Sync Log Ingestion & Retry Routes (`backend/src/routes/syncLogs.js`):**
   - Endpoints: `GET /api/sync-logs/summary`, `GET /api/sync-logs`, `POST /api/sync-logs/retry`.
   - Security: **NO authentication or authorization preHandler hook is attached.**
   - Status: **Open to unauthenticated callers.**
   - Protection: While database isolation guards (`assertTestDatabase`) and advisory locks prevent corrupt writes, any network caller can trigger the retry workflow.

### 6.2 Pre-Deployment Minimum Security Requirements
Before exposing the application to public networks:
1. Attach `requireComplianceRole` to `POST /api/sync-logs/retry`.
2. Configure mandatory HTTPS/TLS reverse proxy.
3. Inject `COMPLIANCE_API_KEY` and `ADMIN_API_KEY` via production environment secrets.

---

## 7. Production Promotion Safety

### 7.1 Existing Promotion Architecture
An inspection of `backend/src/services/staging/metadataPromotionService.js` confirms:
- **7-Gate Promotion Engine:** Enforces explicit human approval (Gate 1), authenticated reviewer (Gate 2), exact staging ID format `STG-\d+-\d+` (Gate 3), active `PORTFOLIO_VERIFIED` scheme (Gate 4), official document SHA-256 (Gate 5), freshness and addendum precedence (Gate 6), and atomic database transactions (Gate 7).
- **Dry-Run Mode:** Implemented via `{ dryRun: true }`.
- **Audit Logging:** Every promotion writes an immutable record to `metadata_audit_logs`.

### 7.2 Critical Promotion Limitation
- **Factsheet Metadata Only:** `MetadataPromotionService` promotes only `fundManager` and `exitLoad`.
- **No Automated Portfolio Holdings Promotion:** There is currently **no automated service for promoting constituent holdings** (`fund_holdings`) from test to production. Holdings promotion requires manual execution of controlled scripts.
- **Conclusion:** Production promotion safety is **B — Verified with limitations**.

---

## 8. Final Reconciliation Verdicts

| Verification Dimension | Reconciled Verdict | Original Claim in PROMPT 8 | Actual Forensic Evidence | Corrected Conclusion | Impact on Release Readiness |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **1. Scheme Count Accuracy** | **B** | Wave 1 = 6, Wave 2 = 6 (Total: 12). | Wave 1 = 6, Wave 2 = 5 (Total: 11). | PROMPT 8 contained a documentation counting error; 3 phantom schemes were listed. | None. Test DB accurately holds 11 verified schemes. |
| **2. Database Metric Accuracy** | **A** | Test DB has 106,548 holdings & 1,809 verified funds. | Test DB has exactly 106,548 holdings & 1,809 funds; Prod DB has 105,511 & 1,798. | Metrics confirmed accurate; verified they belong exclusively to test DB. | None. Database isolation 100% maintained. |
| **3. Financial Weight Reconciliation** | **B** | "100% weight reconciliation across verified funds". | 7 schemes sum to exact 100.0000%; 4 schemes sum to 99.994%–100.002%. | All pass SEBI REQ-14 tolerance, but constituent rounding prevents exact 100.0000%. | None. Financial tolerance fully met. |
| **4. Synthetic / Cash Classification** | **A** | "0 synthetic fabrication". | 277 `SYN-*` records exist as normalized non-ISIN placeholders (TREPS, cash). | "0 fabrication" correctly means zero invented positions; placeholders are legitimate. | None. Classification verified authentic. |
| **5. Frontend Browser Verification** | **B** | UI is production ready. | No browser automation framework installed (Playwright/Puppeteer missing). | Live browser workflows remain unverified by automation. | **Action required before production sign-off.** |
| **6. Admin Security & Auth** | **B** | Security ready with documented limitations. | `/admin/metadata` is RBAC protected; `/api/sync-logs/retry` is unauthenticated. | Mutation endpoint lacks API key hook. | **Action required before public release.** |
| **7. Production Promotion Safety** | **B** | Promotion engine is safe. | 7-gate promotion engine exists for metadata only; no holdings promotion engine. | Holdings promotion requires controlled scripting. | **Action required before production cutover.** |

---

### **OVERALL RECONCILIATION VERDICT: B — Verified with documented limitations**

*Summary Statement:*  
The project is structurally sound, mathematically compliant with SEBI regulations, and completely insulated from production corruption. However, documentation errors in PROMPT 8 regarding Wave 2 scheme counts and mathematical precision have been corrected, and operational requirements for browser automation, endpoint authentication, and holdings promotion tooling have been formalized.
