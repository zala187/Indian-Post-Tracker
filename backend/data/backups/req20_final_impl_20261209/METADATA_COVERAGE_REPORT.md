# Metadata Coverage Report (REQ-20 — All 5 Categories & Governance Review Package)

- **Initial Audit Date:** `2026-12-04` | **Blocker Update & Re-Verification Date:** `2026-12-08`
- **Databases Audited:** Production `mf_tracker` (`mf_readonly`) & Isolated `mf_tracker_task4_isolated` (`mf_isolated_dev`) on PostgreSQL `18.6` (`localhost:5435`)
- **Zero Auto-Approval Policy Enforced:** **YES** (`0` records auto-approved or promoted during this audit)
- **Production changes performed:** NO (`0` writes to `mf_tracker`)

---

## 1. Per-Category Metadata Audit (`14,430` Eligible Master Schemes)

Per SEBI/AMFI anti-fabrication controls, missing values remain strictly `NULL` / `"Not Disclosed"`. Counts below separate the **Full Master Scheme Universe (`14,430`)** from **`PORTFOLIO_VERIFIED` Schemes (`1,798` Prod / `5,546` Isolated)**. After Dec 6 AMFI NAV refresh (`max_nav_date: 2026-12-06`) and Dec 8 workbook ingestion (`tata-mf`, `nippon-mf`, `dsp-mf`, `helios-mf`, `ppfas-mf`, `capitalmind-mf`, `groww-mf`, `zerodha-case-mf`) + extended [enrich_workbook_metadata_all_isolated.cjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/enrich_workbook_metadata_all_isolated.cjs) execution (`30` official AMC workbook folders, `WHERE field IS NULL`, without copying shared corpus to companion `aum_crores`), plus [metadataPromotionService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/metadataPromotionService.js) Gate 7 non-overwriting `benchmark` backfill fix:

### Category 0: Net Asset Value (`NAV` / `latest_nav` & `nav_date`)

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Notes |
| :--- | :---: | :---: | :--- |
| Total Master Eligible Schemes | `14,430` | `14,430` | AMFI daily NAV master |
| Verified / Populated Records (All) | **`14,430`** (`100.00%`) | **`14,430`** (`100.00%`) | Latest `nav_date`: `2026-11-05` (Prod) / `2026-12-06` (Iso) |
| Populated Inside `PORTFOLIO_VERIFIED` | **`1,798 / 1,798`** (`100.00%`) | **`5,546 / 5,546`** (`100.00%`) | `0` missing in either DB |

### Category 1: Total Expense Ratio (`TER` / `expense_ratio`)

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Notes |
| :--- | :---: | :---: | :--- |
| Total Master Eligible Schemes | `14,430` | `14,430` | All AMFI-registered schemes |
| Verified / Populated Records (All) | **`9,547`** (`66.16%`) | **`9,547`** (`66.16%`) | Identical statutory AMFI TER baseline in both DBs |
| Populated Inside `PORTFOLIO_VERIFIED` | **`1,762 / 1,798`** (`98.00%`) | **`5,541 / 5,546`** (`99.91%`) | `36` missing (Prod) / `5` missing (Iso) |
| Missing Records (All Eligible) | `4,883` (`33.84%`) | `4,883` (`33.84%`) | Left `NULL` (non-fabricated) |

### Category 2: Assets Under Management (`AUM` / `aum_crores`)

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Notes |
| :--- | :---: | :---: | :--- |
| Total Master Eligible Schemes | `14,430` | `14,430` | Plan AUM `planAumCrores` only set where explicitly disclosed |
| Verified / Populated Records (All) | **`1,784`** (`12.36%`) | **`2,766`** (`19.17%`) | Option-level / primary-plan workbook AUM vs shared family corpus (`+60` on Dec 8 across 30 folders + Zerodha) |
| Populated Inside `PORTFOLIO_VERIFIED` | **`1,784 / 1,798`** (`99.22%`) | **`2,477 / 5,546`** (`44.66%`) | `14` missing (Prod) / companion plans left `NULL` (`test-task23b.js` `32/32 PASS`) |
| Missing Records (All Eligible) | `12,646` (`87.64%`) | `11,664` (`80.83%`) | `NULL` per Task 23B anti-fabrication rule |

*\*Note: Shared family corpus is intentionally not copied into plan-level `aum_crores` per Task 23B (`test-task23b.js` PASS).*

### Category 3: Benchmark (`benchmark`), Riskometer (`risk_level`) & Turnover (`turnover_ratio`)

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Notes |
| :--- | :---: | :---: | :--- |
| Total Master Eligible Schemes | `14,430` | `14,430` | Tier-1 TRI benchmark strings |
| Verified Benchmark Records (All) | **`1,763`** (`12.22%`) | **`4,113`** (`28.50%`) | `+202` on Dec 8 (`3,813 / 5,546` inside `PORTFOLIO_VERIFIED`, `68.75%`) |
| Verified Riskometer (`risk_level`, All / Verified) | — | **`1,352`** (`1,352 / 5,546`, `24.38%`) | `+363` on Dec 8; hardcoded `'Moderate'` fallback removed (`null` / `'Not Disclosed'`) |
| Verified Turnover (`turnover_ratio`, All / Verified) | — | **`1,912`** (`1,912 / 5,546`, `34.48%`) | `+793` on Dec 8; `turnoverRatio === 0` falsy UI omission fixed |

### Category 4 & 5: Fund Manager (`fund_manager`) & Exit Load (`exit_load`)

| Metric | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Notes |
| :--- | :---: | :---: | :--- |
| Total Master Eligible Schemes | `14,430` | `14,430` | Statutory SID / Addendum named managers & exit load |
| Verified / Populated Records (All) | **`112`** (`0.78%`) | **`112`** (`0.78%`) | Identical in Prod & Isolated DBs |
| Populated Inside `PORTFOLIO_VERIFIED` | **`103 / 1,798`** (`5.73%`) | **`103 / 5,546`** (`1.86%`) | `9` populated in remaining historical/other schemes (`5,443` verified schemes missing) |
| Missing Records (All Eligible) | `14,318` (`99.22%`) | `14,318` (`99.22%`) | Displays `"Not Disclosed"` on UI |
| Staging Ledger Status | `0` audit logs in Prod | `38` total (`1 APPROVED`, `4 REJECTED`, `9 QUARANTINED_DUPLICATE`, `24 PENDING_APPROVAL`) | Zero unapproved records promoted (`12/12` + `15/15 PASS`) |

---

## 2. Official SID Extraction Expansion Verification (`TASK-REM-06` & Phase 1 Nippon Batch)

1. **`SidExpansionVerifier.js` ([SidExpansionVerifier.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/adapters/factsheet/SidExpansionVerifier.js)):** **`11 / 11` local SHA-256-verified SIDs** pass read-only extraction (`109472`, `118632`, `118668`, `118759`, `118778`, `119721`, `122639`, `147481`, `143269`, `148958`, `145552`; `280KB–1.18MB` ASCII text, Load Structure, and Fund Manager sections).
2. **Nippon Public SID Ingestion Batch (`REQ20-NIPPON-SID-EXPANSION-20261208` — Isolated Pending Review Integrated in API):**
   - **Live Index Verified:** `https://mf.nipponindiaim.com/InvestorServices/Pages/SID.aspx` (`HTTP 200`) exposes **`676` unique PDF links (`666` SID PDFs)** publicly without WAF, CAPTCHA, or encryption.
   - **100% Accounting Across All `593` `PORTFOLIO_VERIFIED` Nippon Schemes:**
     - **Staged, Normalized & Integrated in Approval Queue ([nippon_sid_expansion_staging_batch.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/staging/nippon_sid_expansion_staging_batch.json)):** **`555` schemes** (`PENDING_APPROVAL`, Gate-3 IDs `STG-153274-39`..`STG-151711-593` with legacy `STG-EXP-*` IDs preserved in `sourceAuditNotes` and `sourceBatch` traceability) parsed from **`95` valid `2026` SID PDFs** (`0` SHA-256 mismatches, `0` plan/option mismatches against `mf_tracker_task4_isolated`, `0` overlap with primary 38-row ledger; `0` auto-approved/promoted). [metadataStagingService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/metadataStagingService.js) + [secondaryBatchValidator.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/secondaryBatchValidator.js) now expose **`579` combined `PENDING_APPROVAL` records (`24 + 555`)** via `/api/admin/metadata/pending` and `/api/admin/metadata/review/:id` (`16/16` + `8/8 PASS`) while leaving [metadata_staging_records.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/staging/metadata_staging_records.json) separate and protected (only `STG-103349-3.reviewedAt` refreshes when `test_dsp_adapter.cjs` executes). Live `:5001` RBAC stays fail-closed (`401`/`403`) until `COMPLIANCE_API_KEY` / `ADMIN_API_KEY` are set in runtime env.
     - **Preserved in Primary 38-Row Ledger:** **`4` schemes** (`118632`, `118668`, `118759`, `118778` — timestamps backup stored in `backend/data/backups/staging_2026-12-08T17-19-07-527Z/`).
     - **Held / Rejected with Reconciled Evidence ([extraction_evidence.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-nippon-sid/extraction_evidence.json)):** **`34` schemes** (`6` ETF `HOLD_PLAN_OPTION_AMBIGUOUS`, `4` `Flexi Cap` missing date, `8` `Short Term` `HTTP 404`, `16` stale close-ended FMPs); `familyExtractionEvidence` reconciled across `99` PDFs (`555` staged across `95` PDFs + `4` `0`-staged ETF PDFs) and `rejectedOrHeldCount: 38` aligned.
3. **HDFC & SBI Metadata Blockers (Re-Verified Live Dec 8, Zero Bypass):**
   - **HDFC (`118989`, `119018`):** `https://www.hdfcfund.com/investor-services/fund-documents/sid` returns `HTTP 403`; `/statutory-disclosure/scheme-information-document` & S3 links time out (`>12s`). Local `hdfc_midcap_sid.pdf` (`2024-06-28`) is stale and omits overseas co-manager `Dhruv Muchhal`; local `hdfc_top100_sid.pdf` uses non-ToUnicode font encoding (`0` readable ASCII text).
   - **SBI (`119727`, `119598`):** `https://www.sbimf.com/offer-document-sid-kim` uses client-side encrypted tokens (`OfferDocumentSIDKIM.js`) and timed out (`>12s`). Local `sbi_focused_sid.pdf` (`2022-04-28`) and `sbi_largecap_sid.pdf` (`2023-04-28` SBI BlueChip) are stale/contradictory. `119721` (`sbi_largemidcap_sid_2025.pdf`) remains `APPROVE-READY`.
4. **Gate 4 Enforcement Hardened:** Updated [metadataPromotionService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/metadataPromotionService.js) Gate 4 to explicitly block `PLAN_MISMATCH` and `OPTION_MISMATCH` against live DB rows (`STG-141810-36`, `STG-116547-37` protection).

---

## 3. Human Compliance Review Sheet — All `24` `PENDING_APPROVAL` Staging Records

Direct SHA-256 and PDF-stream audit (re-verified `2026-12-08` after Tata Money Market Fund `119421` became `PORTFOLIO_VERIFIED` `2026-10-31` in `mf_tracker_task4_isolated`) separates the `24` pending records in [metadata_staging_records.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/staging/metadata_staging_records.json) into:
- **`APPROVE-READY`: `16` records** (`15` baseline + `STG-119421-1`, now passing Gate 4 in Isolated DB)
- **`HOLD`: `6` records**
- **`REJECT-READY`: `2` records**
- **`BLOCKED`: `0` records** in Isolated DB

### A. APPROVE-READY (`16` Records — Verified Against Official SHA-256 SID / Addendum; Gate 4 Passing)

| Staging ID | Scheme (`Code`, `Plan/Opt`, `AMC`) | Proposed Manager(s) | Proposed Exit Load | Source Document (`SHA-256` Prefix) | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `STG-119421-1` | `119421` Tata Money Market Fund (`Direct/IDCW`, `tata-mf`) | Amit Somani | Nil | `evidence-task6/tata_money_market_sid.pdf` (`d3e1340a9126`) | **APPROVE-READY (Unblocked Dec 8):** `119421` is now `PORTFOLIO_VERIFIED` (`2026-10-31`) in Isolated DB, unblocking Gate 4. Values match statutory SID (`Amit Somani` / `Nil`). |
| `STG-103491-13` | `103491` Quantum Value Fund (`Direct/IDCW`, `quantum-mf`) | George Thomas, Christy Mathai | Up to 10% <=730d: Nil; >10%: 2% <=365d, 1% 366–730d, Nil >730d | `evidence-task6/quantum_value_fund_sid.pdf` (`06eb8d2c2675`, SID `2026-06-30`) | **APPROVE-READY:** Clean match for managers, tiered exit load, and `BSE 500 TRI`; scheme `PORTFOLIO_VERIFIED`. |
| `STG-151753-15` | `151753` Samco Active Momentum Fund (`Direct/Growth`, `samco-mf`) | Umeshkumar Mehta, Nirali Bhansali, Dhawal G. Dhanani, Vishal Shinde | 1.00% <=30d; Nil >30d (w.e.f. `2026-09-10` via Addendum `49/2026`) | `samco_addendum_49_2026.pdf` (`f20a46db8e4b`), `_38_2026.pdf` (`37bc3a34`), `_ssd.pdf` (`8101ae2b`) | **APPROVE-READY:** Verified against Addendum `38/2026`, `49/2026`, and SSD; `PORTFOLIO_VERIFIED`. |
| `STG-152327-17` | `152327` Zerodha CASE Nifty 1D Rate Liquid ETF (`Direct/Growth`, `zerodha-case-mf`) | Kedarnath Mirajkar | Nil (`0.00%`) | `evidence-task6/zerodha_liquid_etf_sid.pdf` (`a6fecb45b1fa`) | **APPROVE-READY:** Verified via `ZerodhaFactsheetAdapter` CMap extraction (`14/14 PASS`). |
| `STG-153739-19` | `153739` Capitalmind Flexi Cap Fund (`Regular/Growth`, `capitalmind-mf`) | Anoop Vijaykumar | 1.00% <=12m; Nil >12m | `evidence-task6/capitalmind_flexicap_sid.pdf` (`14164b4758cf`) | **APPROVE-READY:** Verified via `CapitalmindFactsheetAdapter` CMap extraction (`14/14 PASS`). |
| `STG-154705-21` | `154705` Monarch Overnight Fund (`Direct/IDCW`, `monarch-mf`) | Sanjay Motta | Nil | `evidence-task6/monarch_overnight_sid.pdf` (`78d9cc885700`) | **APPROVE-READY:** Verified via `MonarchFactsheetAdapter` CMap extraction (`14/14 PASS`). |
| `STG-122639-23` | `122639` Parag Parikh Flexi Cap Fund (`Direct/Growth`, `ppfas-mf`) | Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani | 10% free; 2% <=365d; 1% 366–730d; Nil >730d | `evidence-closure-task25g/ppfas_flexicap_sid.pdf` (`d74cda506d15`, `2025-11-28`) | **APPROVE-READY:** Matches SID (`d74cda50`); debt co-managers noted in audit notes. |
| `STG-147481-24` | `147481` Parag Parikh ELSS Tax Saver Fund (`Direct/Growth`, `ppfas-mf`) | Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani | Nil (Statutory 3-year ELSS lock-in) | `evidence-closure-task25g/ppfas_elss_sid.pdf` (`af0805704aa2`, `2025-11-28`) | **APPROVE-READY:** Matches SID (`af080570`). |
| `STG-143269-25` | `143269` Parag Parikh Liquid Fund (`Direct/Growth`, `ppfas-mf`) | **Tejas Soman, Mansi Kariya, Aishwarya Dhar** | Day 1: 0.0070% down to Day 6: 0.0045%; Day 7+: Nil | `evidence-closure-task25g/ppfas_liquid_sid.pdf` (`4e214e43f5e8`, `2025-11-28`) | **APPROVE-READY:** Replaces stale DB `Raj Mehta` with verified Section E p. 21 managers. |
| `STG-148958-26` | `148958` Parag Parikh Conservative Hybrid Fund (`Direct/Growth`, `ppfas-mf`) | Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani | 10% <=365d Nil; >10% <=365d 1.00%; >365d Nil | `evidence-closure-task25g/ppfas_conservative_hybrid_sid.pdf` (`51c9e4d13558`, `2025-11-28`) | **APPROVE-READY:** Matches SID (`51c9e4d1`). |
| `STG-119721-31` | `119721` SBI Large & Midcap Fund (`Direct/Growth`, `sbi-mf`) | Saurabh Pant | 0.10% <=30d; Nil >30d | `sbi_largemidcap_sid_2025.pdf` (`329411f91c07`, `2025-10-31`) + KIM + Addendum | **APPROVE-READY:** Verified against 2025 SID, KIM, and April 2025 addendum. |
| `STG-118668-32` | `118668` Nippon India Growth Mid Cap Fund (`Direct/Growth`, `nippon-mf`) | **Rupesh Patel, Kinjal Desai, Divya Dutt Sharma, Lokesh Maru** | 1% <=1m; Nil >1m | `evidence-closure-task25g/nippon_growth_midcap_sid.pdf` (`9dfb5e243510`, `2025-11-28`) | **APPROVE-READY:** Replaces stale DB `Manish Gunwani, Dhrumil Shah` with verified Section E p. 12 managers. |
| `STG-118632-33` | `118632` Nippon India Large Cap Fund (`Direct/Growth`, `nippon-mf`) | Sailesh Raj Bhan, Bhavik Dave, Kinjal Desai, Divya Dutt Sharma, Lokesh Maru | 1.00% <=7d; Nil >7d | `evidence-closure-task25g/nippon_largecap_sid.pdf` (`fe9d53bc2591`, `2025-11-28`) | **APPROVE-READY:** Populates `NULL` DB `fund_manager` & `exit_load` from exact `2025-11-28` SID. |
| `STG-118759-34` | `118759` Nippon India Pharma Fund (`Direct/Growth`, `nippon-mf`) | Sailesh Raj Bhan, Kinjal Desai, Divya Dutt Sharma, Lokesh Maru | 1.00% <=1m; Nil >1m | `evidence-closure-task25g/nippon_pharma_sid.pdf` (`7f5a4da1df5f`, `2025-11-28`) | **APPROVE-READY:** Adds verified overseas co-managers per Section E (`2025-11-28`). |
| `STG-118778-35` | `118778` Nippon India Small Cap Fund (`Direct/Growth`, `nippon-mf`) | Samir Rachh, Kinjal Desai, Divya Dutt Sharma, Lokesh Maru | **1.00% <=1y; Nil >1y** | `evidence-closure-task25g/nippon_smallcap_sid.pdf` (`be23d2a46aa1`, `2025-11-28`) | **APPROVE-READY:** Corrects DB exit load from `1 month` to `1 year` + adds overseas co-managers. |
| `STG-145552-38` | `145552` Motilal Oswal Nasdaq 100 FoF (`Direct/Growth`, `motilal-oswal-mf`) | Swapnil Mayekar, Rakesh Shetty | 1% <=15d; Nil >15d | `evidence-closure-task25g/motilal_nasdaq100_sid.pdf` (`32f1ea37d082`, `2026-05-29`) | **APPROVE-READY:** Clean match to Section E & Load Structure (`2026-03-30` data). |

### B. HOLD (`6` Records — Source / Date / Benchmark / Font Discrepancy Requiring Verification)

| Staging ID | Scheme (`Code`, `Plan/Opt`, `AMC`) | Proposed Value | Source Document (`SHA-256` Prefix) | Exact Hold Reason |
| :--- | :--- | :--- | :--- | :--- |
| `STG-148475-5` | `148475` Baroda BNP Paribas Large and Mid Cap (`Direct/IDCW`, `baroda-bnp-paribas-mf`) | FM: `Jitendra Sriram, Kirtan Mehta`; EL: `10% <=365d Nil; >10% 1.00%`; BM: `NIFTY LargeMidcap 250 TRI` | `evidence-task6/baroda_large_midcap_sid.pdf` (`4566d17439d9`) | **HOLD:** Local file is a `2026-09-30` Factsheet (not a statutory SID/KIM as required by Gate 5) and lists `Tier 1: BSE 250 Large & Mid Cap TRI` vs staged `NIFTY LargeMidcap 250 TRI`. Attach statutory SID before approval. |
| `STG-152137-7` | `152137` Helios Flexi Cap Fund (`Regular/IDCW`, `helios-mf`) | FM: `Alok Bahl, Pratik Singh`; EL: `10% <=3m Nil; >10% 1.00%`; BM: `CRISIL 500 TRI` | `evidence-task6/helios_flexicap_sid.pdf` (`a0cf952f50e7`) | **HOLD:** FM & EL match SID, **BUT** local SID is dated `2025-11-28` (not `2024-05-01`) and specifies `AMFI Tier I Benchmark: NIFTY 500 TRI` — staged `CRISIL 500 TRI` is wrong and must be corrected before audit log promotion. |
| `STG-118989-27` | `118989` HDFC Mid Cap Fund (`Direct/Growth`, `hdfc-mf`) | FM: `Chirag Setalvad`; EL: `1.00% <=1y; Nil thereafter` | `evidence-closure-task25g/hdfc_midcap_sid.pdf` (`05c0c17aaac4`) | **HOLD:** Local SID is dated `2024-06-28` (`As on May 31, 2024`, not `2025-06-30`) AND also lists `Dhruv Muchhal` (Dedicated Overseas Manager); `hdfcfund.com` returns `403` WAF. Confirm current 2026 SID/addendum. |
| `STG-119018-28` | `119018` HDFC Large Cap Fund (`Direct/Growth`, `hdfc-mf`) | FM: `Rahul Baijal`; EL: `1.00% <=1y; Nil thereafter` | `evidence-closure-task25g/hdfc_top100_sid.pdf` (`88a85a485492`) | **HOLD:** Local PDF uses non-ToUnicode font encoding (`0` readable ASCII text); `hdfcfund.com` returns `403` WAF. Obtain clean readable 2025/2026 SID. |
| `STG-119727-29` | `119727` SBI Focused Equity Fund (`Direct/Growth`, `sbi-mf`) | FM: `Rama Iyer Srinivasan`; EL: `1.00% <=1y; Nil thereafter` | `evidence-closure-task25g/sbi_focused_sid.pdf` (`fb4ead1dedf0`) | **HOLD:** Local PDF is dated `2022-04-28` (vs staged `2025-07-31`); `sbimf.com` SID portal uses token-encrypted API. Obtain current 2025/2026 SID. |
| `STG-119598-30` | `119598` SBI Large Cap Fund (`Direct/Growth`, `sbi-mf`) | FM: `Saurabh Pant`; EL: `0.25% <=30d; 0.10% 31-90d; Nil >90d` | `evidence-closure-task25g/sbi_largecap_sid.pdf` (`da2640cdd981`) | **HOLD:** Local PDF is a `2023-04-28` SBI BlueChip SID (`Sohini Andani & Mohit Jain`), contradicting staged `Saurabh Pant` and `2025-07-31` date. Obtain current 2025/2026 SID. |

### C. REJECT-READY (`2` Records — Plan/Option Mismatch & Factual Errors vs SID)

| Staging ID | Scheme (`Code`, `Plan/Opt`, `AMC`) | Staged Proposed Value | Source Document (`SHA-256` Prefix) | Exact Rejection Reason |
| :--- | :--- | :--- | :--- | :--- |
| `STG-141810-36` | `141810` Groww ELSS Tax Saver Fund (`staged: Direct/Growth`, **DB: `Regular/Growth`**, `groww-mf`) | FM: `Anupam Tiwari`; EL: `Nil`; `docDate: 2025-09-30` | `evidence-closure-task25g/groww_elss_sid.pdf` (`8c5b9403f66a`) | **REJECT-READY:** Plan mismatch (`Direct` staged vs `Regular` in DB) + wrong date (`2025-09-30` vs `2026-10-30`) + wrong manager (`Anupam Tiwari` vs `Paras Matalia & Nikhil Satam`, pp. 19–22). |
| `STG-116547-37` | `116547` Groww Large Cap Fund (`staged: Direct/Growth`, **DB: `Regular/Growth`**, `groww-mf`) | FM: `Anupam Tiwari`; EL: `1.00% <=365d`; `docDate: 2025-09-30` | `evidence-closure-task25g/groww_largecap_sid.pdf` (`26d929374bf7`) | **REJECT-READY:** Plan mismatch (`Direct` staged vs `Regular` in DB) + wrong date (`2025-09-30` vs `2026-10-30`) + omits 3 co-managers (`Saptarshee Chatterjee, Hitesh Das, Nikhil Satam`) + wrong exit load (`365d` vs `7d` in SID pp. 6, 36). |
