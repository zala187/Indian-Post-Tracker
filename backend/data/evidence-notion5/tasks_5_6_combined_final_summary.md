# Tasks 5 & 6 — Combined Final Summary

- **Branch:** `backup-before-prisma-fix`
- **Production `mf_tracker` & Protected Restore DBs:** **Untouched (`0` writes)**

| Task | Completed work | Remaining work | Evidence | Final status |
|---|---|---|---|---|
| **Task 5: PostgreSQL Backup Restore** | Backup SHA-256 & TOC (`1` `AssetType`) verified; `template1` clean verified; root cause of `ERROR: type "AssetType" already exists` proven; reusable DBA restore script created. | Authorized `postgres` DBA must run `run_task5_fresh_restore.ps1` to create `mf_tracker_restore_fresh_20261220` from `template0`, execute `pg_restore` (`exit 0`), and validate counts/constraints. | `task5_final_execution_report.md`, `task5_restore_validation.json`, `run_task5_fresh_restore.ps1` | **IN PROGRESS** *(BLOCKED on `postgres` / `CREATEDB` auth)* |
| **Task 6: REQ-20 Compliance Review** | Added `offlineReviewImportService.js` + `POST /api/admin/metadata/offline-review` (HMAC-SHA256, `issuedAt`/`expiresAt`, durable replay ledger, conflict guards), `35/35 PASS` tests, reconciled 19-record active queue with 555-record Nippon expansion batch (`588` total / `574` pending). | Admin must provision `COMPLIANCE_API_KEY`, `COMPLIANCE_OFFICER_ID`, `COMPLIANCE_OFFICER_NAME`; authorized `COMPLIANCE_OFFICER` must submit human decisions. | `task6_final_execution_report.md`, `task6_regression_test_results.json`, `req20_reconciled_reviewer_package.json`, `REQ20_COMPLIANCE_API_KEY_PROVISIONING.md` | **PARTIAL** *(Human/Admin action pending)* |
