# Task 4 — DBA Final Action Checklist (Blank)

| Step | Action | Status |
|---|---|---|
| 1 | Verify `DBA_APPROVAL_HMAC_KEY` is vaulted & DBA-only | `[ ] DONE` |
| 2 | Take fresh pre-migration `pg_dump` & verify SHA-256 | `[ ] DONE` |
| 3 | Issue unexpired signed approval JSON bound to `mf_tracker` + `5399c27f...` | `[ ] DONE` |
| 4 | Run `batch2_dba_execution.ps1 -ApplyProdMigration -ConfirmProdMigration -ApprovalEvidenceFile <path>` | `[ ] DONE` |
| 5 | Run post-migration SQL checks (`5` migrations, `NOT NULL`, FK, `PUBLIC` revoke) | `[ ] DONE` |
| 6 | Record DBA name, ticket ref, and date in change log | `[ ] DONE` |
