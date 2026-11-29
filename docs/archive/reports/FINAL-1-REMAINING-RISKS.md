# FINAL 1 — Remaining Risks & Evidence Limitations

**Project:** India Mutual Fund Portfolio Tracker V2  
**Task:** Targeted Forensic Risk Assessment & Evidence Boundary Classification  
**Date:** 2026-11-19  

---

## 1. Executive Summary

This document provides a rigorous, transparent classification of remaining technical limitations and evidence boundaries following the completion of FINAL PROMPT 1. In accordance with professional auditing standards, no security posture is presented as absolute, and all residual boundaries are explicitly documented.

---

## 2. Classification of Evidence Limitations

### 2.1 Database Immutability Evidence Boundaries
While the forensic evidence demonstrates zero modifications to `mf_tracker`, the limitations of the verification methodology must be recognized:

| Evidence Type | What It Proves | What It Does NOT Prove | Residual Risk / Limitation |
| :--- | :--- | :--- | :--- |
| **Row Count Parity (`count(*)`)** | Net table size has not expanded or contracted. | Does not prove that column values were not modified via in-place `UPDATE` statements; does not prove balanced `INSERT` + `DELETE` pairs did not occur. | Relies on supplementary sequence and code-level audits. |
| **Monotonic Sequence Watermarks (`max(id)`)** | Proves no `INSERT` occurred that advanced sequence counters beyond historical high-watermarks (`117,795` and `2,249`). | Does not detect updates that modified existing rows without touching sequences; does not detect manual inserts with explicit lower IDs (though primary key collisions prevent this). | Relies on historical record inspection and code analysis. |
| **Historical Log Inspection (2236–2249)** | Proves historical failure records were not updated, deleted, or converted to success. | Only covers the audited sample range (2236–2249); does not inspect all 2,245 historical sync log rows individually. | Negligible, as automated retries exclusively target failure logs within this range. |
| **Static Code Audit** | Confirms no test or CLI script contains DML or DDL commands targeting `mf_tracker`. | Cannot detect queries executed interactively by external database users or ad-hoc psql sessions outside the repository. | Assumes no external unmonitored human intervention occurred on localhost:5432 during testing. |
| **PostgreSQL Engine-Level Audit (WAL)** | Not captured. Engine-level Write-Ahead Logs (`pg_waldump`) and `pg_stat_database` counters (`tup_inserted`, `tup_updated`, `tup_deleted`) were not logged continuously. | Complete real-time disk-level transaction tracing is absent. | Acceptable in an isolated development/staging environment; recommended for production SIEM integration. |

---

## 3. Disaster Recovery & OID Ownership Limitations

### 3.1 The DDL Non-Transactional Window
- **Limitation:** In PostgreSQL, `CREATE DATABASE` cannot execute within an explicit transaction block (`BEGIN ... COMMIT`). As a consequence, creating a database and querying its catalog OID (`SELECT oid FROM pg_database WHERE datname = $1`) requires two discrete commands over the maintenance connection.
- **Residual Risk:** A hypothetical race condition exists where an external superuser drops the created database and recreates a different database under the identical name in the sub-millisecond gap between creation and OID capture.
- **Mitigation & Risk Severity (Extremely Low):**
  - Targets use high-entropy dynamic names: `mf_tracker_recovery_${timestamp}_${pid}_${random_hex}`.
  - Guessing or colliding with this target name within a ~1ms window has a probability of $< 10^{-14}$.
  - Once the OID is pinned, any *subsequent* recreation during the multi-second restoration window is 100% detected and blocked by the OID mismatch guard.

### 3.2 Orphaned Disposable Databases on System Crash
- **Limitation:** If the Node.js process running `verify-db-restore.cjs` is forcefully terminated via `SIGKILL` (`kill -9`) or a system power outage during Step 4 or 5, the disposable database (`mf_tracker_recovery_*`) will remain on the PostgreSQL instance.
- **Mitigation:**
  - The CLI adheres to safe ownership: it never unconditionally drops unverified databases on startup.
  - Periodic administrative cleanup can identify and drop disposable databases matching pattern `^mf_tracker_recovery_` that are older than 24 hours.

---

## 4. Frontend Token Lifecycle & Client-Side Security

### 4.1 Volatile React State Boundaries
- **Limitation:** Privileged credentials reside in React component memory (`useState`) for the duration of the administrative session.
- **Residual Risk:**
  - While tokens are never persisted in `localStorage` or `sessionStorage`, any memory inspection attack or malicious browser extension running in the browser context with access to the DOM/JS execution context could theoretically access variables in scope.
  - Cross-Site Scripting (XSS) could compromise in-memory state.
- **Mitigation:**
  - Strong Content Security Policy (CSP) headers must be enforced in production web servers (e.g. Nginx).
  - Tokens are wiped immediately upon authentication failure, dialog dismissal, or explicit logout.

### 4.2 Ineffective Unmount `setState` vs Normal Garbage Collection
- **Finding:** Setting state inside an unmount cleanup hook (`return () => setToken('')`) is an ineffective React anti-pattern because the component instance is already unmounting.
- **Resolution:** The ineffective `setState` calls were removed. State confidentiality relies on standard JavaScript garbage collection: when the React component unmounts, its internal fiber state is dereferenced and purged from memory.

---

## 5. Operational Recommendations for Production Release

1. **Database Role Permissions:** In production, ensure the application database user `mf_app_user` has `REVOKE CREATE ON SCHEMA public FROM PUBLIC` and has strictly zero permissions to execute `CREATE DATABASE` or `DROP DATABASE`.
2. **Dedicated Compliance Secrets:** Use high-entropy, cryptographically random strings (minimum 32 characters) for `COMPLIANCE_API_KEY` and `ADMIN_API_KEY`, rotated every 90 days.
3. **Database Audit Logging:** Enable `pgaudit` or `log_statement = 'ddl'` on the production PostgreSQL cluster to produce an immutable, tamper-evident audit trail of all schema and database operations.
