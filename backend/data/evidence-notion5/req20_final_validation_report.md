# REQ-20 Compliance Decisions and Promotion Gate — Final Validation Report

- **Branch:** `backup-before-prisma-fix`
- **Status:** **TECHNICAL COMPLETE / HUMAN & ADMIN ACTION REQUIRED** (Not marked COMPLETED until `COMPLIANCE_API_KEY` is provisioned and human Compliance Officer decisions are submitted)
- **Production Database (`mf_tracker`):** **0 writes** (strictly read-only; `metadata_audit_logs = 0`)

## 1. Technical Defects Found & Fixed
1. **Schema mismatch on 11 Nippon `PENDING_APPROVAL` records (`STG-109472-23` .. `STG-118668-33`):**
   - Records staged by `factsheetIngestionService.js` used `evidenceType: "PRIMARY_SID"`, `sourceSha256`, `effectiveDate`, and `extracted: { ... }`, without `documentType`, `documentSha256`, `documentEffectiveDate`, `proposedFundManager`, `proposedExitLoad`, or `benchmark`. `STG-109472-23` also lacked `schemeName`.
   - Backfilled canonical fields in `backend/data/staging/metadata_staging_records.json` (preserving `reviewStatus: "PENDING_APPROVAL"` and `autoApproved: false`), backed up prior state to `backend/data/backups/metadata_staging_records_backup_before_req20_prompt4.json`, and updated `factsheetIngestionService.js` to emit canonical fields going forward.
2. **Promotion gate normalization & partial-field safety (`backend/src/services/staging/metadataPromotionService.js`):**
   - Normalized `documentType`, `documentSha256`, `documentEffectiveDate`, `documentPublicationDate`, and `proposedFundManager`/`proposedExitLoad`/`benchmark` in `MetadataPromotionService.promoteRecord()`.
   - Added defense-in-depth Gate 6 blocking for `HOLD_SOURCE_CONFLICT` (`SOURCE_CONFLICT_BLOCKED`) and `REJECT_MISMATCH_DETECTED` (`MISMATCH_RECORD_BLOCKED`).
   - Updated Gate 7 so `tx.mutualFund.update` only writes non-empty proposed fields and fails closed (`NO_PROMOTABLE_METADATA_FIELDS`) if no promotable metadata exists.
3. **Duplicate/conflicting decision guard (`backend/src/routes/adminMetadata.js`):**
   - `POST /api/admin/metadata/approve/:id` now rejects `REJECTED` (`ALREADY_REJECTED`) and `QUARANTINED*` (`RECORD_QUARANTINED`).
   - `POST /api/admin/metadata/reject/:id` now rejects `APPROVED` (`ALREADY_APPROVED_CANNOT_REJECT`) and `QUARANTINED*` (`RECORD_QUARANTINED`).
4. **RBAC startup validation & signed expiring review token replay/expiry protection (`backend/src/utils/rbac.js`, `backend/src/server.js`):**
   - Added `getComplianceConfigStatus()` and startup non-secret warning log in `server.js` when `COMPLIANCE_API_KEY` is not configured.
   - Added `verifySignedReviewToken()` (`rv1.<payload>.<sig>`) rejecting expired (`REVIEW_TOKEN_EXPIRED`) and replayed (`REVIEW_TOKEN_REPLAYED`) tokens while preserving constant-time `COMPLIANCE_API_KEY` verification.

## 2. 19 Pending Records Summary
- **Total Pending:** `19` (all `19` verified `PORTFOLIO_VERIFIED` in isolated DB with valid HTTPS official AMC URL + 64-hex SHA-256)
- **Approval-Ready Candidates (`VERIFIED_AWAITING_HUMAN_APPROVAL`):** `18` (`STG-119421-1`, `STG-148475-5`, `STG-103491-13`, `STG-151753-15`, `STG-152327-17`, `STG-153739-19`, `STG-154705-21`, `STG-109472-23`, `STG-118741-24`, `STG-148721-25`, `STG-118736-26`, `STG-118769-27`, `STG-118759-28`, `STG-118784-29`, `STG-118650-30`, `STG-118632-31`, `STG-118585-32`, `STG-118668-33`)
- **Source Conflict (`HOLD_SOURCE_CONFLICT`):** `1` (`STG-152137-7` — Helios Flexi Cap Fund, blocked from approval until conflict/version review)

## 3. Test Verification (36/36 PASS)
- `node backend/test/test_review_queue_buckets.mjs` — `5 passed, 0 failed`
- `node backend/test/test_req20_factsheet_ingestion.mjs` — `6 passed, 0 failed`
- `node backend/test/test_batch1_api_security_fixes.mjs` — `7 passed, 0 failed`
- `node backend/test/test_metadata_approval_workflow.cjs` — `12 passed, 0 failed`
- `node backend/test/test_req20_promotion_gate_hardening.mjs` — `6 passed, 0 failed`
