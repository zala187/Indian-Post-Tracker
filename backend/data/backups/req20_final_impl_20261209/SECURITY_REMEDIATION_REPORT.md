# Security Remediation Report — Credential Audit, Rotation Plan & Git History Cleanup

- **Audit Date:** `2026-12-09`
- **Repository:** `C:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker`
- **Remote Origin:** `https://github.com/zala187/Indian-Post-Tracker.git` (`origin/main` at `3337a9d0b32319c80b2ac8b81aad590bf93beed6`; local `main` at `1af980debe7a75f5f361cdef317a4ff1ad885bf7`)
- **Execution Boundary:** Read-only secret audit, immutable recovery backup, prevention hardening, and remediation plans completed. **No credential rotation, destructive Git history rewrite, or remote force-push was executed.**
- **Secret Handling:** Zero secret values are printed or committed in this report; all matches are redacted and referenced by SHA-256 fingerprint prefix only.

---

## 1. Executive Findings Summary by Classification

**Tooling note:** External scanners (`gitleaks`, `trufflehog`, `git-filter-repo`, `detect-secrets`) are not installed on this workstation; scanning was executed via deterministic pattern + active-`.env` fingerprint cross-referencing across **1,316 working-tree text files** (excluding `backend/.env`, `node_modules`, and `.git`) and **all 5 local Git commits** (`1af980d`, `ee12fe1`, `4729bc8`, `86afc65`, `ac5d3aa`), plus `backend/test/test_secret_hygiene.mjs`.

### Working Tree (`1,316` scanned files, excluding untracked/gitignored `backend/.env`)

| Category | Count | Details (Redacted) |
| :--- | :---: | :--- |
| **Active Credential** | **0** | `0` matches for active `backend/.env` credentials (`test_secret_hygiene.mjs` PASS `4/4`). |
| **Exposed Legacy / Unknown Status** | **1** | `docs/archive/reports/batch1_final_integrity_and_security_audit.md:161` — hardcoded `mf_app_user` URI password (`fp:5a72823d5bc7`, 19 chars; does not match current `.env`, status on PG `:5435`/`:5436` unverified). |
| **Placeholder / Example** | **53** | `backend/.env.example` `<...>` placeholders (`4` DB URLs + `2` RBAC key placeholders) and `***` / `<password>` doc placeholders (incl. `PROMPT-1A-FORENSIC-RECONCILIATION.md:50`). |
| **False Positive / Test Dummy** | **19** | `12` synthetic `sanitizeDbUrl()` test inputs (`task24l-test-safety-guard.cjs`, `test-admin-security-and-recovery.cjs`, `test-retry-safety-regression.cjs`), `5` JS `${dbUser}:${dbPassword}` template interpolations (`verify-db-restore.cjs`, `test_backup_restorability.cjs`, `test_production_backup_restore.cjs`, `test_real_source_scraper.mjs`), and `2` redacted URI lines (`PROMPT-1A-FORENSIC-RECONCILIATION.md:50`). |
| **Revoked Credential (Confirmed)** | **0** | Not marked revoked until PostgreSQL role verification/rotation completes. |

### Git History (`5` local commits: `1af980d`, `ee12fe1`, `4729bc8`, `86afc65`, `ac5d3aa`)

| Category | Match Count | Unique Fingerprints / Scope (Redacted) |
| :--- | :---: | :--- |
| **Active Credential** | **1** | `fp:e029975a3693` (`mf_isolated_dev`, 28 chars, matches active `backend/.env` `ISOLATED_DATABASE_URL` / `APP_DATABASE_URL`) in `backend/test/test_fund_family_grouping.mjs` at commit `1af980d` (and reported in `FINAL_PROJECT_GAP_REPORT.md` on `origin/main` `aeb7f6b..3337a9d`). Working tree already scrubbed. |
| **Exposed Legacy / Unknown Status** | **768** | Four non-active/unknown credential groups across commits `1af980d`, `ee12fe1`, `4729bc8`, `86afc65`:<br>1. `postgres` URI password (`fp:3714b7f3b386`, 4 chars) across `263` historical files (`backend/.env.example` in `ee12fe1`/`4729bc8`, `backend/scripts/*`, `backend/test/*`, `scratch/*`, `docs/archive/reports/*`) + `PGPASSWORD=` assignments in `14`–`18` backup scripts.<br>2. `mf_app_user` `CREATE ROLE` DDL & URI password (`fp:e945db021664`, 20 chars) across `21` files (`backend/prisma/migrations/20261117183000_create_metadata_audit_logs/migration.sql`, `executePrompt5Pilot.cjs`, `test_app_user_privilege_boundaries.cjs`, `test_immutable_audit_trail.cjs`, `docs/archive/reports/*`, `scratch/*`).<br>3. `mf_app_user` URI password (`fp:5a72823d5bc7`, 19 chars) in `docs/archive/reports/batch1_final_integrity_and_security_audit.md`.<br>4. Tracked historical DB dumps & nested `.git` backup (`database_backups/*.sql`, `backend/data/backups/dot_git_backup_20261122/`, `*.sql`, `*.json`, `*.bundle`, `*.zip`) committed in `1af980d` / `86afc65`. |
| **Placeholder / Example** | **322** | `.env.example` placeholders and `<password>`/`***` doc placeholders. |
| **False Positive / Test Dummy** | **19** | Synthetic `sanitizeDbUrl()` unit test strings and `${dbUser}:${dbPassword}` templates. |

*Note on `backend/data/backups/`: Untracked archives (`git_pre_cleanup_full_backup_20261122.bundle`, `project_source_backup_20261121_191500.zip`, `mf_tracker_task4_isolated_2026-12-08.backup`, `*.sql`) and tracked `database_backups/*.sql` exist locally and are now excluded by `.gitignore`, while prior commits still retain `database_backups/` and `dot_git_backup_20261122/` until Git history rewrite.*

---

## 2. Credential Rotation Plan (Requires Coordinated Authorization)

| Credential / Principal | Exposure Status | Service & Owner | Dependent Services / Files | Target Env Vars | Validation & Rollback |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`mf_isolated_dev`** (`fp:e029975a3693`) | **ACTIVE** (exposed in `1af980d` & GitHub `origin/main`) | Local PostgreSQL `18.6` (`127.0.0.1:5435`) — DB Owner (`postgres`) | Fastify backend (`backend/.env`), `test-api.js`, `test-reporting-month.js`, `test_fund_family_grouping.mjs`, `probe-live.js` | `APP_DATABASE_URL`, `ISOLATED_DATABASE_URL` in untracked `backend/.env` | **Rotate:** `ALTER ROLE mf_isolated_dev WITH PASSWORD '<new_32_byte_random>';` -> update `backend/.env` -> restart single Fastify daemon -> run `test-api.js`, `test-reporting-month.js`, `probe-live.js`. **Rollback:** Keep pre-change password offline in encrypted vault only during maintenance window; revert `ALTER ROLE` + `.env` if test suites fail. |
| **`mf_app_user`** (`fp:e945db021664`, `fp:5a72823d5bc7`) | **UNKNOWN / LEGACY** (exposed in `86afc65`..`1af980d` & `docs/archive/`) | PostgreSQL `18.6` (`:5435` Prod & Isolated, `:5436` Restore Clone) — DB Owner (`postgres`) | Production runtime (`mf_tracker` when promoted), `test_app_user_privilege_boundaries.cjs`, `test_immutable_audit_trail.cjs` | `APP_DATABASE_URL` (when targeting Prod) | **Rotate:** Verify/rotate on `:5435` and `:5436` via `ALTER ROLE mf_app_user WITH PASSWORD '<new>';` -> verify `test_app_user_privilege_boundaries.cjs` & `verify-db.js` (`mf_readonly` untouched). **Rollback:** Restore prior role hash via `postgres` superuser if coordinated app deployment requires it. |
| **`postgres` (Superuser)** (`fp:3714b7f3b386`) | **UNKNOWN / LEGACY** (exposed in `ee12fe1`, `4729bc8`, `1af980d` across 263 files; fails auth on `:5435`, unknown on `:5436`) | PostgreSQL `18.6` (`:5435` & `:5436`) — Host DBA / System Owner | Prisma migrations (`migrate deploy`), `verify-db-restore.cjs`, backup/restore scripts | `DATABASE_URL` in `backend/.env` | **Rotate:** Confirm active `postgres` password on `:5435` and `:5436`, rotate both to distinct high-entropy secrets, store in untracked `backend/.env` (for `:5435` admin tasks) / OS secret store. **Rollback:** Local PostgreSQL `scram-sha-256` `pg_hba.conf` recovery procedure by host administrator. |
| **`COMPLIANCE_API_KEY` / `ADMIN_API_KEY`** | **NOT EXPOSED** (`rbac.js` fails closed; `.env` untracked) | Fastify Admin/Compliance RBAC (`rbac.js`) | `adminMetadata.js`, `syncLogs.js` (`POST /api/sync-logs/retry`) | `COMPLIANCE_API_KEY`, `ADMIN_API_KEY` | Optional scheduled rotation: generate new 256-bit keys in `backend/.env`, restart backend, verify `403` on old key and `200` on new key. |

---

## 3. Immutable Recovery Backup & Exact Git History Cleanup Plan

### Immutable Recovery Copy (Created & Verified `2026-12-09`)
- **Primary Recovery Bundle:** `D:\MFTracker_Backups\Indian-Post-Tracker_recovery_2026-12-09.bundle`
- **SHA-256 Hash:** `BF7FB2AA8169A2593FA0486444F9029AB4AC66EA0F9FA3B09E51D710894825F5`
- **Verified Refs (`git bundle verify` PASS):** `refs/heads/main` (`1af980de`), `refs/remotes/origin/main` (`ac5d3aa1`), `refs/remotes/origin/backup-before-prisma-fix` (`4729bc8d`), `HEAD` (`1af980de`), `worktrees/playful-lobe/HEAD` (`ee12fe1b`).
- **Pre-existing Mirror Preserved Untouched:** `D:\MFTracker_Backups\Git_Remediation_Mirror_2026-12-05\` (`github_mirror.git`, `cleaned_mirror.git`, `reconcile_test`).

### Exact Git History Rewrite Plan (DO NOT EXECUTE WITHOUT APPROVAL)
1. **Install `git-filter-repo` (prerequisite):** Currently `NOT FOUND` on PATH; install via `pip install git-filter-repo` (or run inside isolated mirror clone).
2. **Preserve Working Tree:** Before any branch/history work, commit or stash non-secret working-tree changes (and scrub `docs/archive/reports/batch1_final_integrity_and_security_audit.md:161` first so `fp:5a72823d5bc7` does not re-enter history).
3. **Reconcile Diverged History in Isolated Mirror (`D:\MFTracker_Backups\Git_Remediation_Mirror_2026-12-09\`):**
   - `git clone --mirror https://github.com/zala187/Indian-Post-Tracker.git mirror_remote.git` (captures `origin/main` `3337a9d` + `origin/backup-before-prisma-fix` `4729bc8`), fetch local bundle `Indian-Post-Tracker_recovery_2026-12-09.bundle` into a separate review ref (`refs/heads/local-main-backup`), and inspect/cherry-pick any unpushed commits from `1af980d` onto reconciled `main`.
4. **Purge Sensitive Paths & Secret Literals (`git filter-repo`):**
   - Remove tracked backups & nested git state from all commits:
     ```powershell
     git filter-repo --invert-paths `
       --path database_backups/ `
       --path backend/data/backups/ `
       --path backend/data/backup/ `
       --path backend/.env
     ```
   - Scrub exposed credential literals across all remaining historical blobs (`86afc65`, `ee12fe1`, `4729bc8`, `1af980d`, `aeb7f6b..3337a9d`) via a temporary local `expressions.txt` (generated at execution time from rotated-out passwords, never saved in repo) using:
     ```powershell
     git filter-repo --replace-text C:\Temp\redaction_expressions.txt
     ```
     *(Followed by immediate `Remove-Item C:\Temp\redaction_expressions.txt`.)*
5. **Rewritten Refs & Post-Rewrite Verification:**
   - Rewritten refs: `refs/heads/main`, `refs/heads/backup-before-prisma-fix` (or delete legacy `backup-before-prisma-fix` branch on remote after backup).
   - Run full history secret scan (`0` matches across `git rev-list --all`) and `node --test backend/test/test_secret_hygiene.mjs` before any push.
6. **Coordinated Remote Push & Collaborator Re-clone (Requires Explicit Force-Push Approval):**
   - Push rewritten `main` with `--force-with-lease`, delete stale remote `backup-before-prisma-fix` if approved, and instruct any clones to re-clone fresh.

---

## 4. Prevention Controls Implemented & Verified

1. **[.gitignore](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/.gitignore) Hardened:** Kept all `.env` / backup exclusions and added `!.env.example`, `!backend/.env.example`, `*.backup`, `backend/data/backups/*.backup`, `backend/data/backups/staging_*/`, `backend/data/backups/req20_*/`, `*.pem`, `*.key`, `*.p12`, `*.pfx`.
2. **[backend/.env.example](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/.env.example) Verified & Completed:** Added `<compliance_api_key>` and `<admin_api_key>` placeholders; zero real secrets present.
3. **Automated Prevention Test Added:** Created [backend/test/test_secret_hygiene.mjs](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/test/test_secret_hygiene.mjs) verifying `backend/.env` is untracked + gitignored, `backend/.env.example` holds `<...>` placeholders only, and `backend/src`, `backend/prisma`, `backend/scripts`, `backend/test`, and `frontend/src` contain zero active `.env` secret literals, GitHub PATs, AWS keys, or private-key blocks (`4/4 PASS`).

---

## 5. Actions Requiring Explicit User Approval Before Execution

1. **Rotate PostgreSQL credentials** (`mf_isolated_dev`, `mf_app_user`, and `postgres` on `:5435` and `:5436` restore clone) and update untracked `backend/.env`.
2. **Scrub** `docs/archive/reports/batch1_final_integrity_and_security_audit.md:161` (`fp:5a72823d5bc7` legacy `mf_app_user` password) in working tree.
3. **Reconcile diverged branches** (local `main` `1af980d` vs `origin/main` `3337a9d`) and execute destructive `git filter-repo` history rewrite after installing `git-filter-repo`.
4. **Force-push** rewritten `main` (and optionally prune `origin/backup-before-prisma-fix`) to GitHub `zala187/Indian-Post-Tracker`.
