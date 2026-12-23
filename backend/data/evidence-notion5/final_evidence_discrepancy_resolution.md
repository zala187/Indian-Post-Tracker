# Final Evidence Discrepancy Resolution

- **Branch:** `backup-before-prisma-fix`
- **Application Code Modified:** **NO** (evidence-only task)
- **Production `mf_tracker` Written To:** **NO (`0` writes)**
- **Tasks 2, 5, 7, 8 Status:** **Preserved `COMPLETE`**

## 1. Exact Files Inspected
- `backend/data/evidence-notion5/task6_593_vs_588_reconciliation.json`
- `backend/data/backups/req20_final_impl_20261209/metadata_staging_records.json` (`38` records)
- `backend/data/backups/req20_final_impl_20261209/nippon_sid_expansion_staging_batch.json` (`555` records)
- `backend/data/staging/metadata_staging_records.json` (`33` records)
- `backend/data/evidence-notion5/task3_external_amc_source_matrix.json`
- `backend/data/evidence-notion5/task3_updated_coverage_summary.json`
- `backend/data/evidence-notion5/task3_remaining_exceptions.json`
- `backend/data/evidence-notion5/req13_amc_exception_report.json`

## 2. Issue 1 — Task 1 `593` vs `588` & Shared SIDs (`118759`, `118632`, `118668`)
- `118759`, `118632`, and `118668` are **not** identical records; they are **shared scheme codes with different staging IDs, SHA-256s, effective dates, and timestamps**:
  - `118759`: Historical `STG-118759-34` (`sha256: 7f5a4da1...`, `eff: 2025-11-28`) vs Current `STG-118759-28` (`sha256: 908f796d...`, `eff: 2026-11-30`).
  - `118632`: Historical `STG-118632-33` (`sha256: fe9d53bc...`, `eff: 2025-11-28`) vs Current `STG-118632-31` (`sha256: caf5e262...`, `eff: 2026-11-30`).
  - `118668`: Historical `STG-118668-32` (`sha256: 9dfb5e24...`, `eff: 2026-10-01`) vs Current `STG-118668-33` (`sha256: 427776e3...`, `eff: 2026-11-30`).
- **Exact Mutually Exclusive Reconciliation (`task1_593_588_final_record_reconciliation.json`):**
  - Identical: `22` primary + `555` Nippon expansion = `577`
  - Historical-only: `13` (`ppfas-mf`: `122639`, `147481`, `143269`, `148958`; `hdfc-mf`: `118989`, `119018`; `sbi-mf`: `119727`, `119598`, `119721`; `nippon-mf`: `118778`; `groww-mf`: `141810`, `116547`; `motilal-oswal-mf`: `145552`)
  - Current-only: `8` (`109472`, `118741`, `148721`, `118736`, `118769`, `118784`, `118650`, `118585` — note all `8` also share `schemeCode` with `nippon_sid_expansion_staging_batch.json`)
  - Shared SIDs with different record identities: `3` (`118759`, `118632`, `118668`)
  - **Totals:** Historical `22 + 13 + 3 + 555 = 593` (`579 PENDING_APPROVAL`); Current `22 + 8 + 3 + 555 = 588` (`574 PENDING_APPROVAL`).

## 3. Issue 2 — Task 3 Historical `15` vs Current `17` AMC Discrepancy (`UNRESOLVED` Historical Identity Diff)
- `task3_external_amc_source_matrix.json` contains **17 unique `amcCode`s** (`NETWORK_ERROR: 3`, `HTTP_404_NOT_FOUND: 6`, `WAF_OR_BOT_CHALLENGE: 5`, `SPA_OR_DYNAMIC_NO_STATIC_XLSX_LINKS: 3`), derived directly from `amcsWithZeroVerified: 17` in `req13_amc_exception_report.json` (`probe_external_amc_portals.mjs`).
- `task3_remaining_exceptions.json` cited `15` from an earlier historical Task 24C prose summary.
- **Unresolved historical comparison (`task3_historical_15_vs_current_17_reconciliation.json`):** No machine-readable 15-AMC identity list exists in `evidence-notion5/`, `task24*.md`, or backups, so `historicalOnly`, `currentOnly`, and `shared` AMC counts vs the historical `15` remain explicitly **`UNRESOLVED`** (no guessing of the 2 AMCs).

## 4. Files Modified in This Evidence-Only Task
- Created `task1_593_588_final_record_reconciliation.json`
- Updated `task1_req20_final_evidence.md`, `task3_req13_final_evidence.md`, and `final_project_completion_report.md`
- Created `final_evidence_discrepancy_resolution.md`
