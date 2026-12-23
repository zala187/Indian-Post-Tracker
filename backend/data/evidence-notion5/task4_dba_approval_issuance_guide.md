# Task 4 — DBA Signed Approval Issuance Guide

1. Authorized DBA confirms `migration.sql` SHA-256 equals:
   `5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e`
2. In a secure DBA-only session with `DBA_APPROVAL_HMAC_KEY` set, sign the canonical payload:
   `approvalRef|approvedByDba|migrationName|migrationSha256|targetDatabase|expiresAt`
3. Save the resulting JSON approval file outside Git (e.g. `D:\MFTracker_Approvals\mig_20261206120000_approval.json`).
4. Verify before execution:
   ```powershell
   node backend/data/evidence-notion5/verify_dba_approval.mjs `
     "D:\MFTracker_Approvals\mig_20261206120000_approval.json" `
     "20261206120000_reconcile_audit_fk_status_not_null_and_grants" `
     "5399c27f801af9d0f516258fe0d21a7fbd171b5581b4ba0b9d0a61fb8dfaff7e" `
     "mf_tracker"
   ```
5. Execute migration with `batch2_dba_execution.ps1 -ApplyProdMigration -ConfirmProdMigration -ApprovalEvidenceFile "<path>"`.
