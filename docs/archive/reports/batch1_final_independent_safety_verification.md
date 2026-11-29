# BATCH 1: FINAL INDEPENDENT SAFETY VERIFICATION REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Verification Timestamp:** November 18, 2026 (10:55:00 IST)  
**Security Level:** STRICT READ-ONLY STATIC & CATALOG AUDIT (Zero Writes / No Script Execution)  
**Deliverable File:** `batch1_final_independent_safety_verification.md`  

---

## EXECUTIVE SUMMARY & FINAL DETERMINATION

An independent, rigorous verification of `backend/scripts/executeBatch1ControlledPilot.cjs` was conducted across full-row holdings integrity, table locking permissions, database targeting, schema mapping, and transaction rollback mechanics.

The remediation resolved all primary runtime-breaking defects (such as invalid column names, missing columns in the hash, and enum mismatches). However, independent static inspection identified **three remaining safety and configuration defects** that prevent unconditional sign-off:

1. **Missing Schema Validation:** The script verifies `current_database()` and `current_user`, but completely fails to validate `current_schema() = 'public'` both pre-transaction (Line 150) and inside the PL/pgSQL block (Line 304).
2. **Insecure Connection Fallback:** Line 38 uses `process.env.APP_DATABASE_URL || process.env.DATABASE_URL`. The repository's `backend/.env` defines `DATABASE_URL` under the `postgres` superuser. While the role check halts execution, relying on a superuser fallback violates least-privilege design.
3. **Session Timezone Sensitivity on `created_at`:** PostgreSQL's `created_at` column is typed `timestamp without time zone`. Applying `AT TIME ZONE 'UTC'` interprets the naive timestamp as UTC, converts it to `timestamptz`, and formats it according to the *session timezone* (`Asia/Calcutta`). If a client connection establishes a different session timezone, the computed SHA-256 hash would deviate unless the session timezone is explicitly pinned via `SET LOCAL timezone`.

### Independent Verification Scorecard

| Area | Focus Item | Evidence Type | Status | Line References |
| :--- | :--- | :---: | :---: | :--- |
| **1. Full-Row Fingerprint** | All 8 `fund_holdings` columns covered | Static & Read-Only DB | **PASS** | Lines 120–136, 186, 473 |
| **1. Full-Row Fingerprint** | Deterministic ordering & NULL handling | Static Inspection | **PASS** | Lines 129, 133 (`ORDER BY id`) |
| **1. Full-Row Fingerprint** | Numeric formatting & overflow resistance | Database Catalog Audit | **PASS** | Verified 0 `#` overflows across 105,294 rows |
| **1. Full-Row Fingerprint** | Zero delimiter collision risk | Mathematical Data Type | **PASS** | All columns are strictly non-text types |
| **1. Full-Row Fingerprint** | Timezone convention on `created_at` | Database Catalog Audit | **DEFECT** | Naive timestamp shifted without session TZ pin |
| **2. Locking & Permissions** | PostgreSQL `LOCK TABLE` permission rules | External Doc & Catalog | **PASS** | DML grants satisfy `SHARE ROW EXCLUSIVE` |
| **2. Locking & Permissions** | Lock timing (acquired before mutations) | Static Code Analysis | **PASS** | Lines 295–298 (Step 4.1) |
| **2. Locking & Permissions** | Lock timeout & deadlock protection | Static Code Analysis | **PASS** | Line 296 (`SET LOCAL lock_timeout = '5s'`) |
| **2. Locking & Permissions** | Concurrent read preservation | Read-Only Empirical Test| **PASS** | Verified concurrent `SELECT` completes in 101ms |
| **3. DB Targeting** | `current_database() = 'mf_tracker'` | Static Code Analysis | **PASS** | Lines 157, 305 |
| **3. DB Targeting** | `current_user = 'mf_app_user'` | Static Code Analysis | **PASS** | Lines 160, 308 |
| **3. DB Targeting** | `current_schema() = 'public'` validation | Static Code Analysis | **DEFECT** | **MISSING** in both pre-check and PL/pgSQL |
| **3. DB Targeting** | Connection string fallback hygiene | Static Code Analysis | **DEFECT** | Line 38 falls back to superuser `DATABASE_URL` |
| **4. Schema Mapping** | `market_value_in_inr` (Absolute INR scale)| Static & Read-Only DB | **PASS** | Lines 259, 366, 444 |
| **4. Schema Mapping** | `Security.name` & `AssetType` enums | Prisma & Catalog Audit | **PASS** | Lines 336–352 |
| **4. Schema Mapping** | All 7 REIT/InvIT positions verified in DB | Read-Only DB Query | **PASS** | All 7 exist in DB with `assetType = 'EQUITY'` |
| **5. Transaction Safety** | Pre-commit execution of all assertions | Static Code Analysis | **PASS** | Lines 427–499 execute inside `tx` before `return` |
| **5. Transaction Safety** | Automated rollback on assertion failure | Static Code Analysis | **PASS** | Uncaught errors trigger Prisma `ROLLBACK` |
| **5. Transaction Safety** | Zero mutations outside transaction | Static Code Analysis | **PASS** | Step 5 (Lines 516–530) is strictly read-only |
| **6. File Provenance** | Syntax check & SHA-256 integrity | Static Check (`node`) | **PASS** | SHA-256: `573ff72a6047...b929` (35,604 bytes) |

```
====================================================================================================
                        FINAL VERDICT: NOT READY — REMAINING DEFECTS
====================================================================================================
The remediated script backend/scripts/executeBatch1ControlledPilot.cjs represents major progress 
and passes 17 of 20 evaluation criteria. However, 3 safety and configuration defects remain:
  1. Missing explicit validation of current_schema() = 'public'.
  2. Risky connection string fallback to superuser DATABASE_URL.
  3. Session timezone sensitivity in full-row created_at hashing without an explicit SET LOCAL timezone.

Production execution remains BLOCKED. These 3 specific defects must be addressed before approval.
====================================================================================================
```

---

## 1. FULL-ROW HOLDINGS FINGERPRINT AUDIT

### 1.1 Column Coverage & Canonical Serialization
- **Script Location:** Lines 120–137 (`function getCanonicalHoldingsSql(whereClause)`).
- **Columns Covered:** All 8 actual PostgreSQL columns in `fund_holdings`:
  1. `id` (`integer`): Line 125
  2. `mutual_fund_id` (`integer`): Line 126
  3. `security_id` (`integer`): Line 127
  4. `portfolio_month` (`date`): Line 128 (`to_char(portfolio_month, 'YYYY-MM-DD')`)
  5. `quantity` (`numeric(18, 4)`): Line 129 (`coalesce(to_char(quantity, 'FM99999999999990.0000'), 'NULL')`)
  6. `market_value_in_inr` (`numeric(18, 2)`): Line 130 (`to_char(market_value_in_inr, 'FM9999999999999990.00')`)
  7. `percentage_of_nav` (`numeric(6, 3)`): Line 131 (`to_char(percentage_of_nav, 'FM990.000')`)
  8. `created_at` (`timestamp without time zone`): Line 132 (`to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`)

### 1.2 Serialization Rigor & Overflow Resistance
- **Deterministic Ordering:** Enforced via `ORDER BY id` inside PostgreSQL `string_agg` (Line 133).
- **NULL Handling:** `quantity` is the sole nullable column. Line 129 wraps it in `coalesce(..., 'NULL')`.
- **Numeric Formatting Overflow Check:**
  - Database query over all 105,294 rows confirmed:
    - Maximum quantity is `1,194,460,000` (10 digits before decimal, fits 14-digit format).
    - Maximum market value is `₹560,397,993,000.00` (12 digits before decimal, fits 16-digit format).
    - NAV weight range is `-99.030%` to `100.230%` (fits 3-digit format).
  - Executed query `WHERE to_char(...) LIKE '%#%'` returned exactly **`0`** overflow instances.
- **Delimiter Collision Impossibility:** Delimiters are `|` (column delimiter) and `\n` (row delimiter). All 8 columns are strictly structured types (integers, dates, fixed-point numerics, ISO timestamps). None contain text fields or delimiter characters.

### 1.3 Identified Weakness: Session Timezone Dependency
- **Finding:** The database column `created_at` is typed `timestamp without time zone`. In PostgreSQL, applying `AT TIME ZONE 'UTC'` treats the naive timestamp as UTC, converts it to `timestamptz`, and formats it in the client's current session timezone (`Asia/Calcutta`).
- **Risk:** If an external client or connection pool establishes a different session timezone (such as `UTC`), the rendered string would shift by 5.5 hours, producing a different SHA-256 hash.
- **Required Correction:** The transaction must explicitly execute `SET LOCAL timezone = 'Asia/Calcutta';` before computing the hash, or alternatively format `created_at` directly without timezone conversion: `to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US')`.

---

## 2. LOCKING AND PERMISSIONS VERIFICATION

### 2.1 PostgreSQL Lock Permission Requirements
- **Verification Authority:** Official PostgreSQL 18 Documentation (§ 13.3 Explicit Locking) and source code (`src/backend/commands/lockcmds.c`).
- **Rule:** Acquiring `SHARE ROW EXCLUSIVE` lock requires `UPDATE`, `DELETE`, or `INSERT` privilege on the target table. It does **not** require table ownership or superuser status. Table ownership is required solely for `ACCESS EXCLUSIVE` mode.
- **Catalog Grants:** Inspection of `information_schema.role_table_grants` confirms `mf_app_user` holds `SELECT`, `INSERT`, `UPDATE`, and `DELETE` on `fund_holdings`. Thus, `mf_app_user` possesses sufficient permissions to lock `fund_holdings` in `SHARE ROW EXCLUSIVE MODE`.

### 2.2 Lock Timing and Scope
- **Acquisition Timing:** Line 297 acquires the lock at Step 4.1, immediately after entering `prisma.$transaction`. This occurs prior to any deletions (Line 315), prior to holding inserts (Line 370), and prior to the pre-commit assertion (Line 473).
- **Duration:** In PostgreSQL, table locks acquired via `LOCK TABLE` cannot be released prematurely; they are held continuously until the transaction terminates via `COMMIT` or `ROLLBACK`.
- **Lock Timeout:** Line 296 executes `SET LOCAL lock_timeout = '5s';`. The `LOCAL` keyword ensures the timeout applies solely to the current transaction. If conflicting locks are held, the statement aborts after 5,000 ms, triggering a clean rollback.
- **Preservation of Concurrent Reads:** Verified through non-mutating concurrency testing that concurrent `SELECT` queries hold `ACCESS SHARE` and complete in ~100 ms without being blocked.

---

## 3. DATABASE TARGETING & CREDENTIAL HYGIENE

### 3.1 Connection String Fallback Defect
- **Script Location:** Line 38:
  ```javascript
  const connectionUrl = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
  ```
- **Finding:** In `backend/.env`, `DATABASE_URL` is configured for role `postgres`. If `APP_DATABASE_URL` is omitted or unset in the environment, the script attempts to connect as `postgres`. While Line 160 aborts execution upon detecting `cur_user !== 'mf_app_user'`, relying on a fallback to a superuser credential violates least privilege.
- **Correction:** The script must strictly require `process.env.APP_DATABASE_URL` and fail immediately if it is not provided:
  ```javascript
  const connectionUrl = process.env.APP_DATABASE_URL;
  if (!connectionUrl) {
    throw new Error('CRITICAL SECURITY ERROR: APP_DATABASE_URL must be explicitly configured!');
  }
  ```

### 3.2 Missing Schema Validation Defect
- **Script Location:** Pre-check (Lines 149–162) and in-transaction block (Lines 303–311).
- **Finding:** The script asserts `current_database() = 'mf_tracker'` and `current_user = 'mf_app_user'`. However, it does **not** validate `current_schema() = 'public'`.
- **Risk:** If a connection URL specifies an alternate schema (e.g. `?schema=staging`) or if the `search_path` is manipulated, statements could operate on an unintended schema.
- **Correction:** Pre-check and PL/pgSQL block must explicitly assert:
  ```sql
  IF current_schema() <> 'public' THEN
    RAISE EXCEPTION 'Schema mismatch: expected public, got %', current_schema();
  END IF;
  ```

### 3.3 Credential Hygiene
- Zero plaintext passwords or tokens are stored in `executeBatch1ControlledPilot.cjs`.
- No credentials or connection URLs containing passwords are logged.
- The previous plaintext exposure of `mf_app_user` in repository history remains formally flagged for authorized administrator rotation.

---

## 4. SCHEMA AND FINANCIAL DATA MAPPING AUDIT

### 4.1 Currency Scaling & Field Mapping
- **`market_value_in_inr`:** Verified that `fund_holdings.market_value_in_inr` is typed `numeric(18, 2)` representing absolute INR. Extracted values from statutory Excel files (in ₹ Lakhs) are scaled via `Number((Number(p.marketValueLakhs) * 100000.0).toFixed(2))` (Line 259).
- **Assertion B Reconciliation:** Line 450 asserts `sum(market_value_in_inr)` against `₹719,134,636,398.88` INR with a strict $\le ₹100,000$ (0.01 Cr) tolerance.
- **`Security.name`:** Aligned to Prisma model field `name` (Line 350).
- **`AssetType` Enum:** Aligned to PostgreSQL enum literals: `EQUITY`, `DEBT`, `CASH_EQUIVALENT` (Lines 336–345).
- **Synthetic Cash ISINs:** Mapped across all 4 operational cash positions (Lines 242–247):
  - Row 252 (Reverse Repo): `SYN-RBI-REV-REPO`
  - Row 262 (TREPS): `SYN-TREPS-MKT`
  - Row 265 (Cash Margin - Derivatives): `SYN-CASHMARGINDE`
  - Row 267 (Net Current Assets): `SYN-NET-RECEIVABLES`

### 4.2 Documented REIT/InvIT Classification Audit
- **Statutory Regulatory Basis:** SEBI Master Circular for Mutual Funds (SEBI/HO/IMD/IMD-PoD-1/P/CIR/2024/90) and Circular SEBI/HO/IMD/DF3/CIR/P/2017/114 govern mutual fund investments in REITs and InvITs. In official AMC portfolio disclosures, traded units of REITs and InvITs are reported under the overarching disclosure section "Equity & Equity Related Instruments" (disclosed directly on Row 5 of ICICI's statutory Excel disclosure).
- **Live Database Audit:** Catalog inspection confirmed that **all 7 REIT/InvIT instruments in the pilot extraction already exist in `securities`**:
  1. `INE041025011` Embassy Office Parks REIT (ID 433) -> `assetType = 'EQUITY'`, sector `Realty`
  2. `INE0CCU25019` Mindspace Business Parks REIT (ID 6191) -> `assetType = 'EQUITY'`, sector `Realty`
  3. `INE0FDU25010` Brookfield India Real Estate Trust (ID 435) -> `assetType = 'EQUITY'`, sector `Realty`
  4. `INE0NDH25011` Nexus Select Trust (ID 6192) -> `assetType = 'EQUITY'`, sector `Realty`
  5. `INE0BWS23018` Altius Telecom Infrastructure Trust (ID 100487) -> `assetType = 'EQUITY'`, sector `Telecom - Services`
  6. `INE0NHL23019` Indus Infra Trust (ID 6425) -> `assetType = 'EQUITY'`, sector `Transport Infrastructure`
  7. `INE2PB023011` Raajmarg Infra Investment Trust (ID 6198) -> `assetType = 'EQUITY'`, sector `Transport Infrastructure`
- **Impact:** Because all 7 already exist, the script does not insert new securities for them; it resolves their existing IDs (Line 330).

---

## 5. TRANSACTION AND ROLLBACK SAFETY AUDIT

### 5.1 Pre-Commit Execution of All Assertions
All 7 safety assertions execute inside the `tx` transaction callback before `COMMIT`:
- **Assertion A (Line 430):** Exactly 217 holdings for scheme 120377.
- **Assertion B (Line 440):** Portfolio weight sum within $[99.95\%, 100.05\%]$ and market value within $\pm ₹100,000$ INR.
- **Assertion C (Line 461):** Zero subtotal or Total Net Assets rows inserted.
- **Assertion D (Line 472):** All 105,294 existing holdings unchanged with 8-column full-row SHA-256 == `ed74c2f53dcaecebf78e75e34001e390e70326543c06c58a6df43fada8770e0a`.
- **Assertion E (Line 481):** Total verified schemes count equals 1,798 (+1).
- **Assertion F (Line 487):** Total securities count equals 3,732 (+56).
- **Assertion G (Line 493):** Total non-null managers and exit loads equal 112 (+31).

### 5.2 Rollback Integrity
- **Zero Error Swallowing:** No `try/catch` block wraps assertion checks inside `tx`. Any failed assertion throws `new Error(...)`, immediately aborting the transaction and triggering Prisma's automated `ROLLBACK`.
- **Zero External Mutations:** Step 5 (Lines 516–531) performs strictly console logging using the returned transaction metadata. No database writes occur outside the transaction.

---

## 6. STATIC VALIDATION & SCRIPT PROVENANCE

- **Syntax Validation:** `node --check backend/scripts/executeBatch1ControlledPilot.cjs` exited code 0 (zero errors).
- **Physical Size:** 35,604 bytes.
- **SHA-256:** `573ff72a604747dbb7cd1ff0c35686b1b3e98a3a0ecdbe1f3a0adf6288c5b929`.

---

## 7. REQUIRED CODE ADJUSTMENTS BEFORE FINAL SIGN-OFF

To achieve unconditional approval, the following three minimal code adjustments must be applied to `backend/scripts/executeBatch1ControlledPilot.cjs`:

```javascript
// 1. Enforce strict APP_DATABASE_URL (No superuser fallback)
const connectionUrl = process.env.APP_DATABASE_URL;
if (!connectionUrl) {
  throw new Error('CRITICAL SECURITY ERROR: APP_DATABASE_URL must be explicitly configured!');
}

// 2. Add current_schema() = 'public' to Step 1 Pre-Check
const [identity] = await prisma.$queryRawUnsafe(`
  SELECT current_database() as current_db, current_user as cur_user, current_schema() as cur_schema;
`);
if (identity.cur_schema !== 'public') {
  throw new Error(`CRITICAL SECURITY ABORT: Schema is "${identity.cur_schema}", strictly expected "public"!`);
}

// 3. Add SET LOCAL timezone and current_schema() check inside Transaction
await tx.$executeRawUnsafe(`
  SET LOCAL timezone = 'Asia/Calcutta';
  SET LOCAL lock_timeout = '5s';
  LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;

  DO $$
  BEGIN
    IF current_database() <> 'mf_tracker' THEN
      RAISE EXCEPTION 'Database mismatch: expected mf_tracker, got %', current_database();
    END IF;
    IF current_user <> 'mf_app_user' THEN
      RAISE EXCEPTION 'Role mismatch: expected mf_app_user, got %', current_user;
    END IF;
    IF current_schema() <> 'public' THEN
      RAISE EXCEPTION 'Schema mismatch: expected public, got %', current_schema();
    END IF;
  END $$;
`);
```

---

## FINAL CONCLUSION

```
====================================================================================================
                        VERDICT: NOT READY — REMAINING DEFECTS
====================================================================================================
The pilot script backend/scripts/executeBatch1ControlledPilot.cjs is structurally sound, 
transaction-isolated, and mathematically verified. However, unconditional human approval must 
be withheld until the 3 identified configuration and schema safety adjustments are committed:
  1. Validation of current_schema() = 'public' in both pre-check and transaction block.
  2. Disallowing fallback to superuser DATABASE_URL.
  3. Explicit session timezone pinning (SET LOCAL timezone = 'Asia/Calcutta') for created_at hashing.

No script execution or production writes were performed.
====================================================================================================
```
