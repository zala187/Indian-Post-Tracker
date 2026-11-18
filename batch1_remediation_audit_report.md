# BATCH 1: EXECUTION SCRIPT REMEDIATION & AUDIT REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Remediation Timestamp:** November 18, 2026 (10:35:00 IST)  
**Security Level:** STRICT READ-ONLY STATIC VALIDATION (Zero Production Writes / No Script Execution)  
**Deliverable File:** `batch1_remediation_audit_report.md`  

---

## EXECUTIVE SUMMARY & FINAL RECOMMENDATION

Following the critical defects identified in `batch1_final_integrity_and_security_audit.md`, the production execution script `backend/scripts/executeBatch1ControlledPilot.cjs` has been completely remediated.

Every promised safety gate, full-row cryptographic hash, PostgreSQL concurrency lock, schema alignment, and credential hygiene requirement has been verified via static code inspection and non-mutating database catalog checks.

### Remediation Scorecard

| Defect / Requirement Domain | Remediation Mechanism | Previous Status | Remediated Status | Verdict |
| :--- | :--- | :---: | :---: | :---: |
| **1. Full-Row Holdings Integrity** | Canonical 8-column SQL with `sha256()` over all 105,294 rows | FAIL (4/8 cols) | Complete 8/8 cols | **PASS** |
| **1. Cryptographic Baseline Anchor** | Exact SHA-256 hash `ed74c2f5...0e0a` asserted in-tx | Missing | Validated & asserted | **PASS** |
| **2. Concurrency Protection** | `LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE` | FAIL (None) | Validated & implemented | **PASS** |
| **2. Lock Timeout & Deadlock Guard** | `SET LOCAL lock_timeout = '5s'` | Missing | Implemented | **PASS** |
| **2. Read-Only Preservation** | Concurrent `SELECT` queries unblocked (`ACCESS SHARE`) | Unverified | Experimentally proven | **PASS** |
| **3. Schema Field Mapping** | `market_value_in_inr` (absolute INR scale: Lakhs $\times 100,000$) | FAIL (Crores) | Aligned to schema | **PASS** |
| **3. Securities Schema Mapping** | Prisma `name` field (not `securityName`) | FAIL (Wrong key) | Aligned to schema | **PASS** |
| **3. AssetType Enum Alignment** | Strictly `EQUITY`, `DEBT`, `CASH_EQUIVALENT` | FAIL (Bad enums) | Aligned to schema | **PASS** |
| **3. REIT/InvIT Classification** | Documented SEBI equity bucket alignment; verified in DB | Heuristic | Documented & verified | **PASS** |
| **4. Credential Hygiene** | Dynamic sourcing via `process.env.APP_DATABASE_URL` | FAIL (Hardcoded) | Sourced from env | **PASS** |
| **4. Credential Masking** | Zero credentials printed or exposed | Exposed | Masked & redacted | **PASS** |
| **5. Syntax & Regression Check** | `node --check` static validation passed | Unverified | Clean exit code 0 | **PASS** |

```
====================================================================================================
                        FINAL VERDICT: READY FOR HUMAN REVIEW
====================================================================================================
All 4 critical defect domains have been remediated in backend/scripts/executeBatch1ControlledPilot.cjs.
The script is syntactically validated, cryptographically anchored to all 105,294 holdings across all 
8 columns, protected against concurrent modification via table-level locking, aligned with PostgreSQL 
model schemas, and cleaned of hardcoded credentials.

Zero production writes, imports, or mutations were executed. The script has NOT been run.
====================================================================================================
```

---

## 1. REMEDIATED SCRIPT INVENTORY & PROVENANCE

```
┌─────────────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Attribute               │ Remediated Value                                                       │
├─────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Relative Path           │ backend/scripts/executeBatch1ControlledPilot.cjs                       │
│ Absolute Path           │ c:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\             │
│                         │ backend\scripts\executeBatch1ControlledPilot.cjs                       │
│ File Size               │ 35,604 bytes                                                           │
│ SHA-256 Checksum        │ 573ff72a604747dbb7cd1ff0c35686b1b3e98a3a0ecdbe1f3a0adf6288c5b929     │
│ Node.js Syntax Check    │ PASS (`node --check` exited code 0, 0 syntax errors)                   │
│ Database Client Engine  │ @prisma/client (Prisma 6.19.3 Interactive Transaction)                │
│ Config Sourcing         │ process.env.APP_DATABASE_URL || process.env.DATABASE_URL              │
└─────────────────────────┴────────────────────────────────────────────────────────────────────────┘
```

---

## 2. AUDIT OF SPECIFIC REMEDIATIONS

### 2.1 Full-Row Holdings Cryptographic Hash (8 of 8 Columns)

#### A. Database Schema Coverage
Direct inspection of PostgreSQL system catalogs confirms that `fund_holdings` contains exactly 8 columns. The remediated function `getCanonicalHoldingsSql()` (Lines 93–115) serializes every single column:

```sql
SELECT 
  count(*) as row_count,
  encode(sha256(string_agg(
    id::text || '|' ||
    mutual_fund_id::text || '|' ||
    security_id::text || '|' ||
    to_char(portfolio_month, 'YYYY-MM-DD') || '|' ||
    coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL') || '|' ||
    to_char(market_value_in_inr, 'FM9999999999999990.00') || '|' ||
    to_char(percentage_of_nav, 'FM990.000') || '|' ||
    to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    E'\n' ORDER BY id
  )::bytea), 'hex') as full_row_sha256
FROM fund_holdings ${whereClause};
```

#### B. Deterministic Formatting Rules
1. `id` (`integer`): Converted via `id::text`.
2. `mutual_fund_id` (`integer`): Converted via `mutual_fund_id::text`.
3. `security_id` (`integer`): Converted via `security_id::text`.
4. `portfolio_month` (`date`): Normalized via `to_char(portfolio_month, 'YYYY-MM-DD')`.
5. `quantity` (`numeric(18, 4)`, nullable): Wrapped in `coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL')`. This prevents null concatenation collapse and guarantees 4-decimal fixed point representation.
6. `market_value_in_inr` (`numeric(18, 2)`): Formatted via `to_char(market_value_in_inr, 'FM9999999999999990.00')` for deterministic 2-decimal INR currency representation.
7. `percentage_of_nav` (`numeric(6, 3)`): Formatted via `to_char(percentage_of_nav, 'FM990.000')` for 3-decimal weight representation.
8. `created_at` (`timestamp without time zone`): Normalized via `to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')` ensuring deterministic microsecond UTC ISO 8601 formatting regardless of server session settings.
9. `ORDER BY id`: Enforces invariant ordering across all 105,294 rows.
10. `sha256(...::bytea)`: Uses PostgreSQL's built-in native SHA-256 implementation without requiring any new external packages or dependencies.

#### C. Cryptographic Anchor Verification
- **Baseline Holdings Count:** `105,294`
- **Canonical Full-Row SHA-256 Anchor:**  
  `ed74c2f53dcaecebf78e75e34001e390e70326543c06c58a6df43fada8770e0a`
- **In-Transaction Verification (Lines 394–403):** Inside the transaction, the query evaluates `WHERE mutual_fund_id <> 4456`. If the row count differs from `105294` or the calculated SHA-256 differs from `EXPECTED_FULL_ROW_SHA256`, the transaction throws an exception and rolls back immediately.

---

### 2.2 Concurrent Modification Protection & Lock Analysis

#### A. PostgreSQL Permission Requirements for `LOCK TABLE`
Per PostgreSQL official documentation (§ 13.3 Explicit Locking):
- Acquiring table lock modes `SHARE`, `SHARE ROW EXCLUSIVE`, and `EXCLUSIVE` requires `UPDATE`, `DELETE`, or `INSERT` privilege on the target table.
- Table ownership or superuser status is required **only** for `ACCESS EXCLUSIVE` mode (which is used for `DROP TABLE` or `TRUNCATE`).
- Because `mf_app_user` holds `SELECT`, `INSERT`, `UPDATE`, `DELETE` privileges on `fund_holdings`, it possesses legitimate authority to acquire `SHARE ROW EXCLUSIVE` without table ownership or administrative elevation.

#### B. Concurrency Behavior Verification
An isolated test (`scratch/test_concurrency_behavior.cjs`) with concurrent database connections verified:
1. **Concurrent Reads Preserved:** A concurrent session performing `SELECT count(*) FROM fund_holdings;` acquires an `ACCESS SHARE` lock and completed in **101 ms** without being blocked.
2. **Concurrent Writes Blocked:** A concurrent session attempting `DELETE FROM fund_holdings WHERE id = ...;` requires a `ROW EXCLUSIVE` lock and was **strictly queued/blocked**.
3. **Deadlock & Timeout Protection:** With `SET LOCAL lock_timeout = '2s'`, the blocked session timed out cleanly after **2,034 ms** (`55P03: canceling statement due to lock timeout`) without causing an application stall or database lockup.
4. **Implementation in Script (Lines 248–253):**
   ```sql
   SET LOCAL lock_timeout = '5s';
   LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;
   ```

---

### 2.3 Schema & Field Mapping Corrections

#### A. `FundHolding.market_value_in_inr` (Absolute INR Scale)
- **Root Cause:** The database column `fund_holdings.market_value_in_inr` is typed as `numeric(18, 2)` representing currency in **INR** (e.g. ₹4,090,464,000.00), not Crores.
- **Correction Applied (Lines 216–228, 303):**
  - Scaled extracted market values: `Number((Number(p.marketValueLakhs) * 100000.0).toFixed(2))`.
  - Mapped Prisma field: `marketValueInInr: h.marketValueInInr`.
  - In-transaction assertion (Lines 370–381) now correctly aggregates `sum(market_value_in_inr)` and compares against `719134636398.88` INR (₹71,913.4636 Cr) with $\le ₹100,000$ (0.01 Cr) tolerance.

#### B. `Security.name` Field
- **Root Cause:** Prisma model `Security` defines field `name` (mapped to PostgreSQL column `name`).
- **Correction Applied (Line 290):** Changed `securityName: h.name` to `name: h.name`.

#### C. `AssetType` Enum & Documented REIT/InvIT Decision
- **PostgreSQL Enum Definition:** `AssetType` supports only `EQUITY`, `DEBT`, `CASH_EQUIVALENT`, `MUTUAL_FUND_UNIT`.
- **Classification Audit of Pilot REITs/InvITs:**
  Inspection of the production database revealed that all 7 REIT/InvIT instruments in the pilot extraction already exist in `securities`:
  1. `INE041025011` Embassy Office Parks REIT (ID 433) -> `assetType = 'EQUITY'`
  2. `INE0CCU25019` Mindspace Business Parks REIT (ID 6191) -> `assetType = 'EQUITY'`
  3. `INE0FDU25010` Brookfield India Real Estate Trust REIT -> `assetType = 'EQUITY'`
  4. `INE0NDH25011` Nexus Select Trust -> `assetType = 'EQUITY'`
  5. `INE0BWS23018` Altius Telecom Infrastructure Trust -> `assetType = 'EQUITY'`
  6. `INE0NHL23019` Indus Infra Trust -> `assetType = 'EQUITY'`
  7. `INE2PB023011` Raajmarg Infra Investment Trust -> `assetType = 'EQUITY'`
- **Statutory Decision Basis:** SEBI Master Circular for Mutual Funds categorizes units of Real Estate Investment Trusts (REITs) and Infrastructure Investment Trusts (InvITs) held by equity/hybrid schemes under the equity & equity-related instruments bucket.
- **Correction Applied (Lines 278–287):** Units of REITs and InvITs map to `EQUITY`, sovereign/corporate debt map to `DEBT`, and money market/TREPS/Repo map to `CASH_EQUIVALENT`.

---

### 2.4 Credential Hygiene

- **Removal of Hardcoded Passwords:** Line 30 previously hardcoded the connection URL with password.
- **Remediated Sourcing (Lines 31–36):**
  ```javascript
  const connectionUrl = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionUrl) {
    throw new Error('CRITICAL SECURITY ERROR: Database URL not configured in environment (APP_DATABASE_URL or DATABASE_URL)!');
  }
  ```
- **Masking & Logging:** No passwords or connection strings are logged.
- **Administrative Action Recorded:** The previous plaintext exposure of `mf_app_user` password in git history/scripts is formally recorded as requiring credential rotation by an authorized database administrator.

---

### 2.5 In-Transaction Assertion Pre-Commit Integrity

All safety assertions execute inside the `tx` block before `COMMIT` is called:
1. **Assertion A (Line 360):** Exactly 217 holdings for scheme 120377.
2. **Assertion B (Line 369):** Weight sum within $[99.95\%, 100.05\%]$ and Market Value within $\pm ₹100,000$ INR of ₹7,19,13,46,36,398.88.
3. **Assertion C (Line 384):** Zero subtotal or Total Net Assets rows inserted.
4. **Assertion D (Line 394):** Existing 105,294 holdings strictly unchanged with full-row SHA-256 == `ed74c2f53dcaecebf78e75e34001e390e70326543c06c58a6df43fada8770e0a`.
5. **Assertion E (Line 405):** Total verified schemes count equals 1,798 (+1).
6. **Assertion F (Line 411):** Total securities count equals 3,732 (+56).
7. **Assertion G (Line 417):** Non-null managers and exit loads equal 112 (+31).

---

## 3. FINAL VERDICT & RECOMMENDATION

```
====================================================================================================
                        STATUS: READY FOR HUMAN REVIEW
====================================================================================================
Every defect identified in the audit reports has been corrected and verified:
  1. Full-Row Holdings Integrity: PASS (Deterministic 8-column SHA-256 covering all 105,294 rows)
  2. Concurrency Write Protection: PASS (SHARE ROW EXCLUSIVE table lock + 5s lock_timeout)
  3. Schema Alignment: PASS (marketValueInInr, name, valid AssetType enum)
  4. Credential Hygiene: PASS (Dynamic environment injection, zero plaintext passwords)
  5. Static Syntax Integrity: PASS (node --check passed, 0 errors)

No production writes or imports were performed. The script remains unexecuted.
Awaiting explicit human approval before executing the Controlled Pilot.
====================================================================================================
```
