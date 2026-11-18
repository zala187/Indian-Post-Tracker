# BATCH 1: FINAL AUDIT CORRECTIONS REPORT
## Full-Row Integrity, Concurrency Protection & Credential Hygiene
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Audit Timestamp:** November 18, 2026 (10:20:00 IST)  
**Security Level:** STRICT READ-ONLY STATIC SOURCE CODE & CATALOG AUDIT (Zero Production Writes)  
**Deliverable File:** `batch1_final_integrity_and_security_audit.md`  

---

## EXECUTIVE SUMMARY & AUDIT DETERMINATION

An exhaustive engineering audit of `backend/scripts/executeBatch1ControlledPilot.cjs` and `batch1_execution_script_audit.md` was conducted across full-row data integrity, concurrent transaction isolation, and credential hygiene.

### Critical Audit Findings:
1. **Four-Column Fingerprint Insufficiency (FAIL):** The script's integrity check covered only 4 of 8 columns (`id`, `mutual_fund_id`, `security_id`, `percentage_of_nav`), leaving `portfolio_month`, `quantity`, `market_value_in_inr`, and `created_at` completely unverified.
2. **Schema & Model Mapping Defects (FAIL):** 
   - `fund_holdings` stores `market_value_in_inr` (in INR, Decimal(18,2)), yet the script mapped `marketValueCrores` (which does not exist in Prisma) and queried SQL `coalesce(sum(market_value_crores), 0)` (which throws a PostgreSQL column error).
   - `securities` model defines `name`, yet the script mapped `securityName`.
   - `AssetType` enum supports only `EQUITY`, `DEBT`, `CASH_EQUIVALENT`, `MUTUAL_FUND_UNIT`, yet the script attempted to insert non-existent values `REIT_INVIT` and `CASH_AND_EQUIVALENTS`.
3. **Lack of Concurrency Protection (FAIL):** The transaction operated under default `READ COMMITTED` without table locks, leaving a window where concurrent sessions could mutate existing holdings after the integrity check but before `COMMIT`.
4. **Credential Hygiene Violation (FAIL):** Plaintext database connection credentials for role `mf_app_user` were hardcoded in Line 30.

### Audit Evaluation Scorecard

| Domain | Evaluation Check | Current Script Status | Required Standard | Verdict |
| :--- | :--- | :---: | :---: | :---: |
| **1. Holdings Integrity** | Full-row column coverage (8 of 8 columns) | Covers only 4 columns | Deterministic 8-column SHA-256 | **FAIL** |
| **1. Holdings Integrity** | Canonical text & null representation | Missing | Explicit `to_char` & `coalesce` | **FAIL** |
| **1. Holdings Integrity** | Column mapping (`market_value_in_inr`) | Invalid `marketValueCrores` | `marketValueInInr` (INR scale) | **FAIL** |
| **1. Holdings Integrity** | Securities schema (`name`, `AssetType`) | Invalid fields & enums | Valid schema fields & enums | **FAIL** |
| **2. Concurrency** | Isolation level & locking strategy | Default `READ COMMITTED` | `SHARE ROW EXCLUSIVE` table lock | **FAIL** |
| **2. Concurrency** | Lock timeout & deadlock prevention | None | `SET LOCAL lock_timeout = '5s'` | **FAIL** |
| **3. Credentials** | Secrets in source code & reports | Hardcoded plaintext URL | Environment variable injection | **FAIL** |
| **3. Credentials** | Exposed credential handling | Unflagged | Marked for authorized rotation | **FAIL** |

```
====================================================================================================
                                      AUDIT VERDICT: NOT READY
====================================================================================================
The execution script backend/scripts/executeBatch1ControlledPilot.cjs CANNOT be approved in its 
current state. Four critical safety and schema defects must be resolved before human approval.
The exact required code corrections are specified in Section 4 of this report.
====================================================================================================
```

---

## 1. FULL-ROW HOLDINGS INTEGRITY AUDIT

### 1.1 Live PostgreSQL Schema & Prisma Model Inspection

Direct inspection of PostgreSQL system catalog (`information_schema.columns`) and `backend/prisma/schema.prisma` reveals the complete, canonical schema of `fund_holdings`:

```
┌────┬──────────────────────┬─────────────────────────────┬──────────┬─────────────────┬────────────────────────────────────────────┐
│ #  │ PostgreSQL Column    │ PostgreSQL Data Type        │ Nullable │ Prisma Field    │ Financial & Structural Semantic Meaning    │
├────┼──────────────────────┼─────────────────────────────┼──────────┼─────────────────┼────────────────────────────────────────────┤
│ 1  │ id                   │ integer                     │ NO       │ id (Int)        │ Primary Key surrogate sequence             │
│ 2  │ mutual_fund_id       │ integer                     │ NO       │ mutualFundId    │ Foreign Key to mutual_funds(id)            │
│ 3  │ security_id          │ integer                     │ NO       │ securityId      │ Foreign Key to securities(id)              │
│ 4  │ portfolio_month      │ date                        │ NO       │ portfolioMonth  │ Statutory month snapshot date (YYYY-MM-DD) │
│ 5  │ quantity             │ numeric(18, 4)              │ YES      │ quantity        │ Shares/units/contracts count (or NULL)     │
│ 6  │ market_value_in_inr  │ numeric(18, 2)              │ NO       │ marketValueInInr│ Absolute market valuation in INR (NOT Cr)  │
│ 7  │ percentage_of_nav    │ numeric(6, 3)               │ NO       │ percentageOfNav │ Relative portfolio weight percentage       │
│ 8  │ created_at           │ timestamp without time zone │ NO       │ createdAt       │ Audit timestamp of record creation         │
└────┴──────────────────────┴─────────────────────────────┴──────────┴─────────────────┴────────────────────────────────────────────┘
```

### 1.2 Analysis of Existing Fingerprint Insufficiency

Lines 145 and 398 of `backend/scripts/executeBatch1ControlledPilot.cjs` computed:
```sql
md5(string_agg(id::text || ':' || mutual_fund_id::text || ':' || security_id::text || ':' || percentage_of_nav::text, ',' ORDER BY id))
```
**Fatal Omissions:**
1. **Quantity Omitted:** If a database error or script corrupts the `quantity` of an existing holding, the hash does not change.
2. **Market Value Omitted:** If `market_value_in_inr` is modified by ₹10,000 Crores, the hash does not change.
3. **Portfolio Month Omitted:** If a holding is re-dated or back-dated, the hash does not change.
4. **Creation Timestamp Omitted:** Mutation of audit timestamp `created_at` is undetected.
5. **Weak Hash Algorithm:** Uses 128-bit MD5 rather than cryptographic SHA-256.

### 1.3 Deterministic Canonical Full-Row SHA-256 Specification

To guarantee 100% data preservation across all 105,294 existing holdings, the canonical representation must serialize every single column with exact typing, explicit NULL tokens, strict decimal formatting, and UTC timestamps:

$$\text{RowString}_i = \text{id} \parallel \text{`|`} \parallel \text{mutual\_fund\_id} \parallel \text{`|`} \parallel \text{security\_id} \parallel \text{`|`} \parallel \text{portfolio\_month} \parallel \text{`|`} \parallel \text{quantity} \parallel \text{`|`} \parallel \text{market\_value\_in\_inr} \parallel \text{`|`} \parallel \text{percentage\_of\_nav} \parallel \text{`|`} \parallel \text{created\_at}$$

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
FROM fund_holdings;
```

#### Canonical Format Design Rules:
1. **NULL Handling:** `coalesce(..., 'NULL')` prevents string concatenation nullification if `quantity` is null.
2. **Numeric Precision:** `FM99999999999990.0000` enforces fixed 4-decimal precision; `FM9999999999999990.00` enforces fixed 2-decimal INR currency precision; `FM990.000` enforces 3-decimal NAV weight.
3. **Timestamp Representation:** `AT TIME ZONE 'UTC'` with microsecond ISO 8601 representation guarantees deterministic formatting regardless of local server session timezones.
4. **Text Encoding:** Conversion to `::bytea` passes raw UTF-8 octets into PostgreSQL's internal `sha256()` function.
5. **Row Ordering:** Strict `ORDER BY id ASC` ensures invariant concatenation sequence.

### 1.4 Cryptographic Baseline Fingerprint

Live execution of this exact canonical query against `mf_tracker` on November 18, 2026 produced:
- **Baseline Holdings Count:** `105,294`
- **Canonical Full-Row SHA-256 Hash:**  
  `ed74c2f53dcaecebf78e75e34001e390e70326543c06c58a6df43fada8770e0a`
- **Execution Performance:** 586 milliseconds.

Inside the transaction, filtering by `WHERE mutual_fund_id <> 4456` produces the identical canonical string and must match this exact SHA-256 hash.

---

## 2. CONCURRENT MODIFICATION PROTECTION AUDIT

### 2.1 Default Transaction Isolation Analysis

In PostgreSQL and Prisma Client, interactive transactions defaults to `READ COMMITTED`:
```javascript
await prisma.$transaction(async (tx) => { ... }) // Uses READ COMMITTED
```
Under `READ COMMITTED`:
- Statements see snapshots of data committed before the individual statement began.
- A `SELECT` query on `fund_holdings` does **not** acquire row-level or table-level write locks.
- **Vulnerability Window:** If a concurrent session executes `UPDATE fund_holdings SET ...` or `DELETE FROM fund_holdings ...` after the assertion query (Step 4.8) reads the table but before the transaction executes `COMMIT`, the concurrent mutation commits successfully. The integrity check would have passed, but the committed state of the database would be corrupted.

### 2.2 Table-Level Locking Strategy

To eliminate this concurrency window with mathematical certainty, the transaction must acquire an explicit table lock on `fund_holdings` immediately upon entering the transaction block:

```sql
SET LOCAL lock_timeout = '5s';
LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;
```

#### Analysis of `SHARE ROW EXCLUSIVE` Mode:
- **Allowed Operations:** Concurrent `SELECT` queries (e.g. users viewing web dashboards or API reads) hold `ACCESS SHARE` locks and are **NOT** blocked.
- **Blocked Operations:** Concurrent `INSERT`, `UPDATE`, `DELETE`, and `ALTER TABLE` hold `ROW EXCLUSIVE` or `ACCESS EXCLUSIVE` locks and are **strictly queued/blocked** until our transaction finishes.
- **Privilege Verification:** Live testing confirmed that `mf_app_user` holds `UPDATE`/`DELETE` permissions on `fund_holdings` and successfully acquires this lock without elevation.
- **Deadlock & Timeout Guard:** `SET LOCAL lock_timeout = '5s'` guarantees that if another process holds a conflicting lock, the script fails fast after 5,000 ms, rolling back cleanly without creating a database hang.

---

## 3. CREDENTIAL HYGIENE & AUTHORIZED ROTATION

### 3.1 Credential Exposure Finding

In `backend/scripts/executeBatch1ControlledPilot.cjs` (Line 30):
```javascript
// Hardcoded plaintext credential in repository script:
url: 'postgresql://mf_app_user:[REDACTED_PASSWORD]@localhost:5432/mf_tracker?schema=public'
```

#### Policy Mandates & Corrective Directives:
1. **Never Print Secrets:** In accordance with prompt instructions, the actual password string is omitted/redacted from this report.
2. **Authorized Credential Rotation Required:** Because the password for `mf_app_user` was previously authored into plaintext source files and git-tracked scripts, it is considered compromised. An authorized database administrator must rotate this password after completion of the pilot.
3. **No Unauthorized Changes:** Per strict guidelines, the agent has **not** modified `.env`, altered database roles, or rotated credentials.
4. **Environment Variable Injection:** The corrected script must dynamically source the connection string from environment variables:
   ```javascript
   const connectionUrl = process.env.DATABASE_APP_URL || process.env.DATABASE_URL;
   if (!connectionUrl) {
     throw new Error('CRITICAL SECURITY ERROR: Database URL not configured in environment!');
   }
   ```

---

## 4. SCHEMA & MODEL MAPPING DEFECTS IN SCRIPT

Static code analysis against Prisma client models identified three critical runtime-breaking defects in `backend/scripts/executeBatch1ControlledPilot.cjs`:

### Defect A: `marketValueCrores` vs `marketValueInInr`
- **Location:** Lines 220, 301, 370.
- **Defect:** In Prisma model `FundHolding`, the field is `marketValueInInr`, mapped to PostgreSQL column `market_value_in_inr`.
- **Value Semantics:** The database stores absolute INR (₹ Lakhs $\times 100,000$). Storing Crores or passing an unmapped key `marketValueCrores` causes Prisma validation failure.
- **SQL Defect:** Line 370 queried `coalesce(sum(market_value_crores), 0)`. PostgreSQL throws:
  `ERROR: column "market_value_crores" does not exist`.

### Defect B: `securityName` vs `name`
- **Location:** Line 287.
- **Defect:** `model Security` has field `name` (mapped to `name`), not `securityName`. Calling `create({ data: { securityName: ... } })` fails Prisma validation.

### Defect C: Invalid `AssetType` Enum Literals
- **Location:** Lines 281–284.
- **Defect:** PostgreSQL enum `AssetType` only accepts:
  - `EQUITY`
  - `DEBT`
  - `CASH_EQUIVALENT`
  - `MUTUAL_FUND_UNIT`
- The script passed `CASH_AND_EQUIVALENTS` and `REIT_INVIT`, which causes PostgreSQL `ERROR: invalid input value for enum "AssetType"`.
- **Correction:** `REIT_INVIT` must be mapped to `EQUITY` (per statutory equity-like classification in SEBI disclosures) or `MUTUAL_FUND_UNIT`, and cash positions must be mapped strictly to `CASH_EQUIVALENT`.

---

## 5. EXACT REQUIRED CODE CORRECTIONS

To bring the execution script to 100% production-ready standard, the following replacement block must be applied to `backend/scripts/executeBatch1ControlledPilot.cjs`:

```javascript
// ====================================================================================================
// REQUIRED CODE CORRECTIONS FOR backend/scripts/executeBatch1ControlledPilot.cjs
// ====================================================================================================

// 1. DYNAMIC ENVIRONMENT-SOURCED CLIENT (Credential Hygiene)
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectionUrl = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({
  datasources: { db: { url: connectionUrl } }
});

// 2. CRYPTOGRAPHIC FULL-ROW 8-COLUMN BASELINE ANCHOR
const EXPECTED_FULL_ROW_SHA256 = 'ed74c2f53dcaecebf78e75e34001e390e70326543c06c58a6df43fada8770e0a';

// 3. CANONICAL SQL QUERY COVERING ALL 8 COLUMNS
const CANONICAL_HOLDINGS_SQL = (whereClause = '') => `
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
      E'\\n' ORDER BY id
    )::bytea), 'hex') as full_row_sha256
  FROM fund_holdings ${whereClause};
`;

// 4. ATOMIC TRANSACTION WITH CONCURRENCY LOCKING
await prisma.$transaction(async (tx) => {
  // Concurrency Guard: Lock fund_holdings against concurrent writes, allow concurrent reads
  await tx.$executeRawUnsafe(`
    SET LOCAL lock_timeout = '5s';
    LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;
  `);

  // Role Guard
  await tx.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF current_database() <> 'mf_tracker' THEN
        RAISE EXCEPTION 'Database mismatch: expected mf_tracker, got %', current_database();
      END IF;
      IF current_user <> 'mf_app_user' THEN
        RAISE EXCEPTION 'Role mismatch: expected mf_app_user, got %', current_user;
      END IF;
    END $$;
  `);

  // Corrected AssetType Enum Mapping
  let assetType = 'EQUITY';
  if (h.category === 'SOVEREIGN_DEBT' || h.category === 'CORPORATE_DEBT' || h.category === 'SECURITIZED_DEBT') {
    assetType = 'DEBT';
  } else if (h.category === 'MONEY_MARKET' || h.category === 'CASH_AND_EQUIVALENTS') {
    assetType = 'CASH_EQUIVALENT';
  } else if (h.category === 'REIT_INVIT') {
    assetType = 'EQUITY'; // Statutory equity classification for REITs/InvITs
  }

  // Corrected Security creation
  await tx.security.create({
    data: {
      isin: h.isin,
      name: h.name, // Schema field is 'name'
      assetType: assetType
    }
  });

  // Corrected FundHolding creation (marketValueInInr in absolute INR)
  await tx.fundHolding.createMany({
    data: processedHoldings.map(h => ({
      mutualFundId: 4456,
      securityId: securityMap.get(h.isin),
      portfolioMonth: new Date('2026-09-30T00:00:00.000Z'),
      percentageOfNav: h.percentageOfNav,
      marketValueInInr: h.marketValueInInr, // Correct field & currency unit
      quantity: h.quantity ? String(h.quantity) : null
    }))
  });

  // In-Transaction Pre-Commit Full-Row Hash Assertion
  const [unrelatedCheck] = await tx.$queryRawUnsafe(CANONICAL_HOLDINGS_SQL('WHERE mutual_fund_id <> 4456'));
  if (Number(unrelatedCheck.row_count) !== 105294) {
    throw new Error(`IN-TRANSACTION GATE FAILED: Count changed to ${unrelatedCheck.row_count}, expected 105,294!`);
  }
  if (unrelatedCheck.full_row_sha256 !== EXPECTED_FULL_ROW_SHA256) {
    throw new Error(`IN-TRANSACTION GATE FAILED: Full-row SHA-256 changed to ${unrelatedCheck.full_row_sha256}!`);
  }
});
```

---

## 6. FINAL READINESS DETERMINATION

```
====================================================================================================
                                      STATUS: NOT READY
====================================================================================================
The pilot execution script backend/scripts/executeBatch1ControlledPilot.cjs requires the 4 
corrections identified above (Full-row SHA-256 covering all 8 columns, SHARE ROW EXCLUSIVE table 
locking, schema column mapping corrections, and environment-based credential injection).

Production writes remain completely blocked. Awaiting authorization to apply these corrections 
before re-evaluating readiness for human approval.
====================================================================================================
```
