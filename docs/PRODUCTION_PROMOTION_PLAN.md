# Production Promotion Plan: `mf_tracker_task4_isolated` → `mf_tracker`

> **Status**: **CORRECTED & READY FOR HUMAN APPROVAL** (Read-only schema & record-level delta verified; zero production writes executed)
> **Date**: 2026-11-26

---

## 1. Schema, Index, Constraint & Migration Parity (`mf_tracker` vs `mf_tracker_task4_isolated`)

Inspected `information_schema.columns`, `pg_indexes`, `information_schema.table_constraints`, and `_prisma_migrations` across both databases:

| Check | Production (`mf_tracker`) | Isolated (`mf_tracker_task4_isolated`) | Reconciliation Required? |
|:---|:---|:---|:---|
| `_prisma_migrations` | 4 applied (`20261105113751_init_mf_tracker_v2`, `20261117183000_create_metadata_audit_logs`, `20261118181500_add_fund_holdings_unique_constraint`, `20261118170000_alter_mutual_funds_aum_precision`) | 1 applied (`20261105113751_init_mf_tracker_v2`); other 3 applied via manual DDL | Do **not** run `prisma migrate deploy` blindly on prod (already at 4/4). On isolated, baseline `_prisma_migrations` if needed before future Prisma migrations. |
| Column definitions (`data_type`, `precision`, `scale`, `nullable`, `default`) | Identical on all tables except `metadata_audit_logs.timestamp` default = `CURRENT_TIMESTAMP` | `metadata_audit_logs.timestamp` default = `now()` | Semantically identical in PostgreSQL; no production DDL needed. |
| `fund_holdings` unique constraint | `fund_holdings_unique_snapshot` on `(mutual_fund_id, security_id, portfolio_month)` | `fund_holdings_mutual_fund_id_security_id_portfolio_month_key` on `(mutual_fund_id, security_id, portfolio_month)` | Same unique key enforced under different index names; production already has the canonical constraint. |
| `metadata_audit_logs` indexes | 5 indexes present (`action_idx`, `reviewer_id_idx`, `scheme_code_idx`, `staging_record_id_idx`, `timestamp_idx`) | All 5 indexes created & verified 1:1 parity with prod | **100% parity achieved**; no DDL needed. |

---

## 2. Explicit Exclusion: SBI Focused Fund Scheme `119834`

- **Status in Isolated DB**: `HISTORICAL_DISCLOSURE_ONLY` (`2024-09-30`, 31 holdings, `aum_crores = 50180.32`).
- **Status in Production DB**: `PORTFOLIO_UNAVAILABLE` (0 holdings, `aum_crores = NULL`).
- **Reason for Exclusion**: `119834` has **`UNKNOWN/UNVERIFIED`** historical `2024-09-30` provenance. Its Sync Log `#2288` and 31 stored holdings match `sbi-focused-fund-monthly-portfolio---september-2026.xlsx::SFEF` (`2026-09-30`), **not** `6_sbi_all_schemes_2024_09.xlsx::SFEF` (`2024-09-30`, AUM `₹36,367.0650 Cr`).
- **Promotion Rule**: `119834` is **explicitly excluded** from promotion (`0` status change, `0` holdings inserted, `0` AUM change).
  - Total `HISTORICAL_DISCLOSURE_ONLY` in isolated: **491** (`274` `sbi-mf` + `217` `tata-mf`).
  - Eligible historical status promotions: **490** (`491 - 1` excluded `119834`).

---

## 3. Exact Record-Level Promotion Delta & Preconditions

> Note: Aggregate count differences (`106,224 - 105,511 = +713` holdings) mask the actual record-level operations because `490` historical schemes changed `portfolio_month` from `2026-09-30` to `2024-09-30`.

| Operation | Exact Expected Row Count | Preconditions |
|:---|---:|:---|
| **1. Insert missing `securities`** | **173** rows (`0` only in prod) | Match by `isin` (`ON CONFLICT (isin) DO NOTHING`); verify valid ISIN / `SYN-` prefix. |
| **2. Delete erroneous HDFC `130496`–`130499` holdings** | **324** rows (`81 × 4`) | Verify `scheme_code IN ('130496','130497','130498','130499')`; update `portfolio_status = 'PORTFOLIO_UNAVAILABLE'`, `aum_crores = NULL`. |
| **3. Delete superseded `fund_holdings` keys** (re-dated `2026-09-30` → `2024-09-30` on `490` historical schemes + `2` reconciled rows on `119598`, `122639`) | **23,316** rows (`23,640 - 324`) | Delete only `(scheme_code, isin, portfolio_month)` keys present in prod and absent in isolated; preserve `81,871` matching keys (`0` value diffs). |
| **4. Insert verified `fund_holdings`** | **28,846** rows (`28,877 - 31` excluded `119834` rows) | All 173 missing `securities` must be inserted first; use `ON CONFLICT (mutual_fund_id, security_id, portfolio_month) DO NOTHING`. |
| **5. `mutual_funds.portfolio_status` updates** | **540** rows (`541 - 1` excluded `119834`):<br>• `490` `PORTFOLIO_VERIFIED → HISTORICAL_DISCLOSURE_ONLY`<br>• `4` `PORTFOLIO_VERIFIED → PORTFOLIO_UNAVAILABLE` (`130496`–`130499`)<br>• `46` `PORTFOLIO_UNAVAILABLE → PORTFOLIO_VERIFIED` (`10` prior + `36` Mirae) | Exclude `119834`; verify each scheme's holdings count matches its target status (`0` for unavailable, `> 0` for verified/historical). |
| **6. `mutual_funds.aum_crores` updates** | **261** rows (`262 - 1` excluded `119834`):<br>• `18` 4-decimal AUM precision fixes<br>• `4` nulled HDFC `130496`–`130499` AUMs<br>• `36` Mirae + `192` DSP + `11` other verified schemes | Official workbook cell evidence verified; `119834` excluded. |
| **7. `mutual_funds.expense_ratio` updates** | **5** rows (`119598`, `118989`, `119018`, `122639`, `118668`) | Official workbook/TER values verified. |
| **8. `mutual_funds.exit_load` updates** | **4** rows (`153738`, `153739`, `151752`, `151753`) | Verified SID/factsheet values. |

---

## 4. Rollback & Recovery Plan

### A. Transaction Rollback Before `COMMIT`
- Execute Steps 1–8 inside a single PostgreSQL transaction (`BEGIN; ... COMMIT;`) with `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE` (or explicit row-count assertions via `DO $$ ... END $$;`).
- If any row-count assertion (`106`, `324`, `23,316`, `24,322`, `504`, `33`, `5`, `4`) or constraint check fails, issue `ROLLBACK;` immediately — zero partial writes reach `mf_tracker`.

### B. Pre-Promotion Backup & Verification
- Before opening the promotion transaction, take a custom-format dump:
  ```powershell
  pg_dump -Fc -d mf_tracker -f database_backups\mf_tracker_pre_promotion_<timestamp>.dump
  ```
- Verify the dump archive is readable and non-corrupt before proceeding:
  ```powershell
  pg_restore --list database_backups\mf_tracker_pre_promotion_<timestamp>.dump > $null
  ```

### C. Recovery After `COMMIT` (Preserving Subsequent Production Writes)
- **Do NOT blindly restore a full `pg_dump` over `mf_tracker`** if subsequent production writes (e.g., daily AMFI NAV updates or new `batch_sync_logs`) have occurred after promotion, as a full restore would overwrite those newer writes.
- Instead, immediately before `COMMIT` (or before `BEGIN`), export pre-promotion snapshots of **only the affected rows** (`mutual_funds` for the changed `scheme_code`s and `fund_holdings` for the deleted/updated keys) into `database_backups/pre_promo_delta_<timestamp>.sql` (or a staging backup table).
- If post-commit verification fails, run a **targeted compensating transaction** that restores only the affected `mutual_funds` fields and `fund_holdings` rows while leaving newer NAV updates and sync logs intact. Reserve full `pg_restore` strictly for catastrophic corruption when no subsequent writes need to be preserved.

---

## 5. Windows Task Scheduler `InteractiveToken` Review (REQ-43)

- `backend/scripts/IndiaMFTracker_MonthlySync.xml` currently specifies:
  ```xml
  <LogonType>InteractiveToken</LogonType>
  <RunLevel>LeastPrivilege</RunLevel>
  ```
- **Can it execute when no user is logged in?** **NO.** With `InteractiveToken`, Windows Task Scheduler only runs the task when the registering user has an active, logged-in interactive Windows session. If the machine is at the lock/login screen with no active session for that user, the scheduled monthly run on day 12 at `02:00` will **not** execute.
- **Requirement for unattended execution**: To run when no user is logged in, the XML/registration must be switched to `<LogonType>S4U</LogonType>` (requires `"Log on as a batch job"` privilege) or `<LogonType>Password</LogonType>` (supplying `/RU` and `/RP` at `schtasks` registration time).
- **Current status**: Task is **not** registered or enabled.

---

## 6. Remaining Blockers Before Execution

1. **Explicit User Approval** for the production promotion window and the `119834` exclusion.
2. **Pre-promotion `pg_dump` + `pg_restore --list` verification** and pre-promotion delta snapshot export.
3. **Scheduler decision**: Confirm whether `InteractiveToken` (logged-in only) is acceptable or switch to `S4U` / `Password` for unattended `02:00 AM` execution before registering.
