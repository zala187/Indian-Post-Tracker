# Tasks 5 & 6 — Final Status

- **Branch:** `backup-before-prisma-fix`
- **Timestamp:** `2026-12-20T13:53:00Z`

| Task | Technical fixes | DBA/admin actions | Human decisions | Evidence | Status |
|---|---|---|---|---|---|
| **Task 5: PostgreSQL Restore** | Upgraded `run_task5_fresh_restore.ps1` with SHA-256, empty-DB pre-check, `$LASTEXITCODE`, and full post-restore schema/index/constraint/trigger/migration validation; verified PG 18.6 (`x86_64-windows`). | Run `run_task5_fresh_restore.ps1` as authorized `postgres` DBA on `localhost:5435` (or configure `ISOLATED_OWNER_DATABASE_URL`). | None | `task5_final_blocker_resolution.md`, `task5_restore_validation.json`, `run_task5_fresh_restore.ps1` | **IN PROGRESS** |
| **Task 6: REQ-20 Compliance** | Implemented offline signed review import (`offlineReviewImportService.js` + `/offline-review`), `35/35` passing tests, and exact 593-vs-588 record-level reconciliation (`-5` net: `16` only in backup, `11` only in current). | Provision `COMPLIANCE_API_KEY`, `COMPLIANCE_OFFICER_ID`, `COMPLIANCE_OFFICER_NAME` per `REQ20_COMPLIANCE_API_KEY_PROVISIONING.md`. | Authorized `COMPLIANCE_OFFICER` must decide `18` approve-ready records, `STG-152137-7` (`HOLD_SOURCE_CONFLICT`), and wider ledger. | `task6_final_blocker_resolution.md`, `task6_593_vs_588_reconciliation.json`, `task6_regression_test_results.json`, `req20_reconciled_reviewer_package.json` | **PARTIAL** |
