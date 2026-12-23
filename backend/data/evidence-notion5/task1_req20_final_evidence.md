# Task 1 — REQ-20 Compliance Decisions and Promotion Gate (Final Evidence)

- **Previous Status:** `PARTIAL`
- **Final Status:** **`PARTIAL`** *(All technical work complete; blocked on admin `COMPLIANCE_API_KEY` provisioning and authorized human `COMPLIANCE_OFFICER` decisions)*
- **Production Writes (`mf_tracker`):** **`0`**

## 1. Code & Evidence Fixed/Added
- [rbac.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/utils/rbac.js): Added `getComplianceConfigStatus()`, signed expiring single-use review tokens (`rv1`), and fail-closed `SERVER_AUTH_NOT_CONFIGURED` remediation guidance.
- [metadataPromotionService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/metadataPromotionService.js): Normalized `PRIMARY_SID`/`sourceSha256`/`effectiveDate`/`extracted`, added `HOLD_SOURCE_CONFLICT` / `REJECT_MISMATCH_DETECTED` Gate 6 blocking, non-null Gate 7 updates, and `PRODUCTION_WRITE_BLOCKED` guard.
- [offlineReviewImportService.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/services/staging/offlineReviewImportService.js) & [adminMetadata.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/routes/adminMetadata.js): Added `POST /api/admin/metadata/offline-review`, `GET /api/admin/metadata/export` (`?format=json|csv`), and duplicate/conflicting decision guards.
- [metadata_staging_records.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/staging/metadata_staging_records.json): Normalized canonical fields on the 11 Nippon `PENDING_APPROVAL` records (`0` auto-approvals; `STG-152137-7` preserved in `HOLD_SOURCE_CONFLICT`).

## 2. Record Counts & 593 vs 588 Reconciliation
- **Active Staging Ledger (`metadata_staging_records.json`):** `33` total (`19 PENDING_APPROVAL`: `18` approve-ready + `1` `HOLD_SOURCE_CONFLICT` `STG-152137-7`, `1 APPROVED`, `4 REJECTED`, `9 QUARANTINED_DUPLICATE`).
- **Wider Nippon Expansion Batch (`nippon_sid_expansion_staging_batch.json`):** `555 PENDING_APPROVAL`.
- **Combined Branch Dataset:** `588` (`574` pending) vs historical `593` (`579` pending) — net delta `-5` (`22` identical primary + `555` identical expansion = `577` identical; `13` historical-only; `8` current-only; `3` shared SIDs `118759`, `118632`, `118668` with distinct staging IDs, SHA-256s, and effective dates), documented in [task1_593_588_final_record_reconciliation.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/evidence-notion5/task1_593_588_final_record_reconciliation.json).

## 3. Tests Executed (`36/36 PASS`)
- `node backend/test/test_task6_offline_review.mjs` → `7 passed, 0 failed (exit 0)`
- `node backend/test/test_req20_promotion_gate_hardening.mjs` → `7 passed, 0 failed (exit 0)`
- `node backend/test/test_review_queue_buckets.mjs` → `5 passed, 0 failed (exit 0)`
- `node backend/test/test_admin_metadata_routes_unit.cjs` → `17 passed, 0 failed (exit 0)`
