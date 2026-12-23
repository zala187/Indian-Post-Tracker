# Task 4 — DBA Signing Key Ownership & Custody Policy

- **Key Name:** `DBA_APPROVAL_HMAC_KEY` (runtime environment variable only).
- **Storage Rule:** Never store in Git, `.env` committed files, logs, or evidence artifacts.
- **Ownership:** Must be generated and controlled exclusively by the organization's authorized DBA / secret manager (not developers or repository users).
- **Limitation:** Because HMAC-SHA256 is symmetric, anyone holding `DBA_APPROVAL_HMAC_KEY` can sign approvals; restrict vault read access to the authorized DBA and deployment runner only. For strict non-repudiation across separate teams, migrate to asymmetric Ed25519/RSA signing (DBA holds private key; runner holds public key).
- **Fail-Closed Posture:** `verify_dba_approval.mjs` and `batch2_dba_execution.ps1` fail closed immediately when `DBA_APPROVAL_HMAC_KEY` is unset.
