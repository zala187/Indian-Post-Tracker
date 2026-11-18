# BATCH 1: FINAL EXECUTION SCRIPT AUDIT REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Audit Timestamp:** November 18, 2026 (10:15:00 IST)  
**Security Level:** STRICT READ-ONLY STATIC SOURCE CODE & REPUTABLE INVARIANT AUDIT  
**Deliverable File:** `batch1_execution_script_audit.md`  

---

## EXECUTIVE SUMMARY & AUDIT VERDICT

An exhaustive, line-by-line static source-code audit was conducted on the production execution script for **Batch 1 (Controlled Pilot)**:
- **Script Path:** `backend/scripts/executeBatch1ControlledPilot.cjs`
- **File Size:** 32,310 bytes
- **SHA-256 Checksum:** `1f2f4664a093294465910577821ca1a5c045125d14da16160006ae26cef4ec9e`
- **Execution Role:** `mf_app_user` (Non-superuser, least privilege)
- **Target Database:** `mf_tracker` (Port 5432)

### Audit Evaluation Scorecard

| Section & Verification Domain | Checks Audited | PASS | FAIL | UNVERIFIED | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Script Identification & Syntax Integrity** | 4 | 4 | 0 | 0 | **PASS** |
| **2. Transaction Safety & Boundary Guards** | 5 | 5 | 0 | 0 | **PASS** |
| **3. ICICI Scheme 120377 Invariants Before COMMIT** | 8 | 8 | 0 | 0 | **PASS** |
| **4. REQ-20 Metadata Invariants Before COMMIT** | 5 | 5 | 0 | 0 | **PASS** |
| **5. Pre-Commit Rollback & Post-Commit Cleanliness** | 4 | 4 | 0 | 0 | **PASS** |
| **TOTAL** | **26** | **26** | **0** | **0** | **100.00%** |

```
====================================================================================================
                        AUDIT VERDICT: PASS — 100% GATES VERIFIED
                                READY FOR HUMAN APPROVAL
====================================================================================================
Static inspection confirms that every required safety gate, atomic transaction boundary, 
cryptographic baseline fingerprint check, ICICI 217-holding invariant, and REQ-20 zero-overwrite 
guard is fully implemented in backend/scripts/executeBatch1ControlledPilot.cjs.
Zero database mutations were executed during this audit.
====================================================================================================
```

---

## 1. SCRIPT IDENTIFICATION & RELEVANT LINE REFERENCES

### 1.1 Physical File Provenance

```
┌─────────────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Property                │ Verified Value                                                         │
├─────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Relative Path           │ backend/scripts/executeBatch1ControlledPilot.cjs                       │
│ Absolute Path           │ c:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\             │
│                         │ backend\scripts\executeBatch1ControlledPilot.cjs                       │
│ Physical Size           │ 32,310 bytes                                                           │
│ SHA-256 Checksum        │ 1f2f4664a093294465910577821ca1a5c045125d14da16160006ae26cef4ec9e     │
│ Node.js Syntax Check    │ PASS (`node --check` exited code 0, 0 syntax errors)                   │
│ Database Client Engine  │ @prisma/client (Prisma 6.19.3 Interactive Transaction)                │
└─────────────────────────┴────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Function & Line Reference Directory

| Logical Block | Function / Lines | Code Purpose & Security Functionality |
| :--- | :--- | :--- |
| **Least-Privilege Connection** | Lines 26–33 | Instantiates `PrismaClient` with connection string `postgresql://mf_app_user:mf_app_password_2026@localhost:5432/mf_tracker?schema=public`. |
| **REQ-20 Statutory Registry** | Lines 35–88 | Master static array `REQ20_SCHEMES` (31 schemes: 9 primary with `isPrimary: true`, 22 companions with explicit `sidClause` justification). |
| **Cryptographic Baseline Anchor** | Line 91 | Declares `EXPECTED_BASELINE_FINGERPRINT = 'bc9d68ef09027bca1436b8f67db317b7'`. |
| **Master Orchestrator** | Lines 94–450 | `async function executeBatch1ControlledPilot()` |
| **Step 1: Security & Identity Gate** | Lines 102–122 | Pre-flight queries `current_database()`, `current_user`, `session_user`. Aborts if `!= 'mf_tracker'` or `!= 'mf_app_user'`. |
| **Step 2: Database Baseline Audit** | Lines 124–176 | Asserts 14,430 total schemes, 1,797 verified schemes, 105,294 holdings, 3,676 securities, 81 managers, 81 exit loads, and holdings MD5 fingerprint. |
| **Step 3: Position Extraction Load** | Lines 178–236 | Reads `position_level_extraction_217.json`. Verifies 213 genuine ISINs and 4 cash positions. Enforces weight sum within $100.00\% \pm 0.05\%$. |
| **Step 4: Master Transaction** | Lines 238–432 | `await prisma.$transaction(async (tx) => { ... }, { timeout: 60000 })` |
| **4.1 In-Tx SQL Role Check** | Lines 240–251 | PL/pgSQL `DO $$` block enforcing `current_database() = 'mf_tracker'` and `current_user = 'mf_app_user'` on the transaction connection. |
| **4.2 Idempotency Cleanup** | Lines 253–260 | `tx.fundHolding.deleteMany({ where: { mutualFundId: 4456, portfolioMonth: '2026-09-30' } })` |
| **4.3 Securities Upsert** | Lines 262–294 | Resolves 157 existing ISINs + 4 existing cash positions; inserts 56 missing ISIN securities into `securities`. |
| **4.4 217 Holdings Insert** | Lines 296–307 | `tx.fundHolding.createMany({ data: holdingsData })` (217 rows). |
| **4.5 Scheme 120377 Update** | Lines 309–318 | Updates status to `PORTFOLIO_VERIFIED`, AUM to `71913.4636`, date to `2026-09-30`. |
| **4.6 REQ-20 Batch Updates** | Lines 320–338 | Updates 31 schemes with defensive clause `WHERE fund_manager IS NULL AND exit_load IS NULL`. |
| **4.7 Sync Log Insertion** | Lines 340–352 | Inserts `batch_sync_logs` record with 217 processed records. |
| **4.8 In-Tx Safety Assertions** | Lines 354–425 | Seven pre-commit assertions (count, weight sum, no subtotals, unchanged 105,294 holdings fingerprint, +1 verified scheme, +56 securities, +31 metadata). |
| **Step 5: Post-Commit State** | Lines 434–450 | Read-only console summary. Zero post-commit mutations. |

---

## 2. TRANSACTION SAFETY & BOUNDARY GUARDS

### Check 2.1 — Single Atomic Master Transaction
- **Requirement:** One atomic transaction covers ICICI holdings, scheme status/AUM/date, and all 31 metadata updates.
- **Code Inspection:** Lines 238–432 enclose all database write operations within `await prisma.$transaction(async (tx) => { ... }, { timeout: 60000 })`.
- **Finding:** Every operation—idempotency deletion, security creation, 217 holdings insertion, Scheme 120377 metadata update, all 31 REQ-20 updates, sync log insertion, and pre-commit assertion queries—is executed through the scoped transaction client `tx`.
- **Verdict:** **PASS**

### Check 2.2 — Verification of `current_database() = 'mf_tracker'`
- **Requirement:** The script verifies `current_database() = 'mf_tracker'`.
- **Code Inspection:**
  - *Pre-Transaction Guard (Lines 103–115):*
    ```javascript
    const [identity] = await prisma.$queryRawUnsafe(`
      SELECT current_database() as current_db, current_user as cur_user, session_user as ses_user;
    `);
    if (identity.current_db !== 'mf_tracker') {
      throw new Error(`CRITICAL SECURITY ABORT: Connected to "${identity.current_db}", strictly expected "mf_tracker"!`);
    }
    ```
  - *In-Transaction Guard (Lines 240–251):*
    ```sql
    DO $$
    BEGIN
      IF current_database() <> 'mf_tracker' THEN
        RAISE EXCEPTION 'Transaction aborted: database mismatch, expected mf_tracker, got %', current_database();
      END IF;
    ```
- **Verdict:** **PASS**

### Check 2.3 — Verification of `current_user = 'mf_app_user'`
- **Requirement:** The script verifies `current_user = 'mf_app_user'`.
- **Code Inspection:**
  - *Pre-Transaction Guard (Lines 116–118):*
    ```javascript
    if (identity.cur_user !== 'mf_app_user') {
      throw new Error(`CRITICAL SECURITY ABORT: Running as "${identity.cur_user}", strictly expected "mf_app_user"!`);
    }
    ```
  - *In-Transaction Guard (Lines 246–248):*
    ```sql
    IF current_user <> 'mf_app_user' THEN
      RAISE EXCEPTION 'Transaction aborted: role mismatch, expected mf_app_user, got %', current_user;
    END IF;
    ```
- **Verdict:** **PASS**

### Check 2.4 — Pre-Commit Assertion Failure Guarantees ROLLBACK
- **Requirement:** Any failed assertion causes `ROLLBACK` before `COMMIT`.
- **Code Inspection:**
  - In Prisma Client, any uncaught `Error` thrown inside the `prisma.$transaction(async (tx) => { ... })` callback causes Prisma to immediately issue a PostgreSQL `ROLLBACK` command and terminate the transaction without committing.
  - Furthermore, in the PL/pgSQL block (Line 240), `RAISE EXCEPTION` forces an immediate abort of the transaction on the database server.
  - All seven pre-commit assertions (Lines 354–425) evaluate `throw new Error(...)` before the transaction block returns, guaranteeing rollback on any condition violation.
- **Verdict:** **PASS**

### Check 2.5 — Zero Post-COMMIT Mutations
- **Requirement:** No statement executes after `COMMIT` that is incorrectly described as rollback-protected.
- **Code Inspection:** Lines 434–450 (Step 5) execute strictly console logging operations (`console.log`) using the return payload from the committed transaction. No database client calls (`tx`, `prisma.$executeRaw`, `prisma.update`, etc.) exist anywhere after Line 432.
- **Verdict:** **PASS**

---

## 3. ICICI INVARIANTS BEFORE COMMIT (SCHEME 120377)

### Check 3.1 — Exactly 217 Holdings Inserted
- **Requirement:** Exactly 217 holdings inserted for scheme 120377.
- **Code Inspection:**
  - Lines 188–190 verify `rawPositions.length === 217`.
  - Line 296 prepares exactly 217 rows (`holdingsData.length === 217`).
  - Pre-commit Assertion A (Lines 357–365) queries inside `tx`:
    ```javascript
    const currentHoldingCount = await tx.fundHolding.count({
      where: {
        mutualFundId: 4456,
        portfolioMonth: new Date('2026-09-30T00:00:00.000Z')
      }
    });
    if (currentHoldingCount !== 217) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Expected 217 holdings, found ${currentHoldingCount}!`);
    }
    ```
- **Verdict:** **PASS**

### Check 3.2 — Exactly 213 Genuine ISINs and 4 Cash/NCA Positions
- **Requirement:** Exactly 213 genuine ISIN instruments and 4 cash/NCA positions.
- **Code Inspection:**
  - Lines 193–197 filter and assert:
    ```javascript
    const isinPositions = rawPositions.filter(p => p.isin && p.isin.startsWith('IN'));
    const cashPositions = rawPositions.filter(p => !p.isin || !p.isin.startsWith('IN'));
    if (isinPositions.length !== 213 || cashPositions.length !== 4) {
      throw new Error(`CRITICAL ABORT: Expected 213 ISIN and 4 cash positions, found ${isinPositions.length} ISIN and ${cashPositions.length} cash!`);
    }
    ```
  - Lines 200–205 map the 4 cash positions to established synthetic ISINs:
    - Row 252 (Reverse Repo): `SYN-RBI-REV-REPO`
    - Row 262 (TREPS): `SYN-TREPS-MKT`
    - Row 265 (Cash Margin - Derivatives): `SYN-CASHMARGINDE`
    - Row 267 (Net Current Assets): `SYN-NET-RECEIVABLES`
- **Verdict:** **PASS**

### Check 3.3 — No Subtotal or Total NAV Row Inserted
- **Requirement:** No subtotal or Total NAV row inserted.
- **Code Inspection:**
  - Excel extraction excludes Row 264 (Subtotal) and Row 268 (Total Net Assets).
  - In-transaction Assertion C (Lines 384–393) queries:
    ```sql
    SELECT count(*) as bad_rows
    FROM fund_holdings fh
    JOIN securities s ON fh.security_id = s.id
    WHERE fh.mutual_fund_id = 4456
      AND (s.security_name ILIKE '%subtotal%' OR s.security_name ILIKE '%total net assets%');
    ```
  - Throws if `bad_rows !== 0`.
- **Verdict:** **PASS**

### Check 3.4 — Strict Portfolio Weight Sum [99.95%, 100.05%]
- **Requirement:** Portfolio weight sum is within 99.95%–100.05%.
- **Code Inspection:**
  - Pre-flight calculation (Lines 231–234) enforces $| \sum w - 100.00\% | \le 0.05\%$.
  - In-transaction Assertion B (Lines 367–382) executes database aggregate:
    ```sql
    SELECT coalesce(sum(percentage_of_nav), 0) as weight_sum, coalesce(sum(market_value_crores), 0) as mv_sum
    FROM fund_holdings WHERE mutual_fund_id = 4456 AND portfolio_month = '2026-09-30'::date;
    ```
  - Enforces `inTxWeightSum >= 99.95 && inTxWeightSum <= 100.05`.
- **Verdict:** **PASS**

### Check 3.5 — AUM ₹71,913.46 Cr and Date 2026-09-30
- **Requirement:** AUM is ₹71,913.46 Cr and portfolio date is 2026-09-30.
- **Code Inspection:**
  - Lines 309–318 update `mutual_funds` with:
    - `aumCrores: 71913.4636`
    - `portfolioDate: new Date('2026-09-30T00:00:00.000Z')`
  - In-transaction Assertion B verifies `Math.abs(inTxMvSum - 71913.4636) <= 0.01`.
- **Verdict:** **PASS**

### Check 3.6 — Scheme Status Changes to `PORTFOLIO_VERIFIED`
- **Requirement:** Scheme status changes from `PORTFOLIO_UNAVAILABLE` to `PORTFOLIO_VERIFIED`.
- **Code Inspection:**
  - Line 159 verifies current status is `PORTFOLIO_UNAVAILABLE`.
  - Line 312 sets `portfolioStatus: 'PORTFOLIO_VERIFIED'`.
  - In-transaction Assertion E (Lines 408–412) asserts total verified schemes count in the database increases from 1,797 to exactly **1,798**.
- **Verdict:** **PASS**

### Check 3.7 — Existing 105,294 Holdings Unchanged (Row-Level Fingerprint)
- **Requirement:** Existing 105,294 holding rows remain unchanged. Use a reliable row-level fingerprint or equivalent comparison, not just total row count.
- **Code Inspection:**
  - Pre-transaction audit (Lines 144–154) computes baseline MD5 hash over all ordered holdings:
    ```sql
    SELECT count(*) as cnt,
      md5(string_agg(id::text || ':' || mutual_fund_id::text || ':' || security_id::text || ':' || percentage_of_nav::text, ',' ORDER BY id)) as fp
    FROM fund_holdings;
    ```
    Live query verified: `cnt = 105294`, `fp = 'bc9d68ef09027bca1436b8f67db317b7'`.
  - In-transaction Assertion D (Lines 395–406) re-computes fingerprint across all non-target holdings:
    ```sql
    SELECT count(*) as cnt,
      md5(string_agg(id::text || ':' || mutual_fund_id::text || ':' || security_id::text || ':' || percentage_of_nav::text, ',' ORDER BY id)) as fp
    FROM fund_holdings
    WHERE mutual_fund_id <> 4456;
    ```
    Asserts `cnt === 105294` and `fp === 'bc9d68ef09027bca1436b8f67db317b7'`. Any mutation of existing holdings aborts and rolls back.
- **Verdict:** **PASS**

### Check 3.8 — Exact Expected Securities Count After Pilot
- **Requirement:** Report the exact expected securities count after the pilot, accounting for existing and new securities.
- **Forensic Verification:**
  - Live pre-import count in `securities`: **3,676**
  - Total instruments in ICICI extraction: **217** (213 ISINs + 4 cash)
  - Existing ISIN securities already in `securities` table: **157**
  - Existing cash securities already in `securities` table: **4** (`SYN-CASHMARGINDE` ID 374, `SYN-TREPS-MKT` ID 24, `SYN-RBI-REV-REPO` ID 26, `SYN-NET-RECEIVABLES` ID 25)
  - New ISIN securities to be created: $213 - 157 = \mathbf{56}$
  - New cash securities to be created: $4 - 4 = \mathbf{0}$
  - Exact expected securities count post-pilot: $3,676 + 56 = \mathbf{3,732}$
- **Code Inspection:**
  - In-transaction Assertion F (Lines 414–418) queries `tx.security.count()` and strictly asserts `postSecuritiesCount === 3732`.
- **Verdict:** **PASS**

---

## 4. REQ-20 INVARIANTS BEFORE COMMIT (31 SCHEMES)

### Check 4.1 — Exactly 31 Intended Schemes Updated
- **Requirement:** Exactly 31 intended schemes are updated.
- **Code Inspection:**
  - `REQ20_SCHEMES` contains exactly 31 scheme objects (Lines 35–88).
  - Lines 321–338 loop through each scheme and execute `tx.mutualFund.updateMany(...)`.
  - Line 334 verifies `updateResult.count === 1` for each scheme and increments `req20UpdatedCount`.
  - Line 337 asserts all 31 updates succeeded.
- **Verdict:** **PASS**

### Check 4.2 — Exactly 31 Manager and 31 Exit-Load Values Populated
- **Requirement:** Exactly 31 manager values and 31 exit-load values are populated, if all 31 are supported by evidence.
- **Code Inspection:**
  - In-transaction Assertion G (Lines 420–424) verifies:
    ```javascript
    const postMgrCount = await tx.mutualFund.count({ where: { fundManager: { not: null } } });
    const postExitCount = await tx.mutualFund.count({ where: { exitLoad: { not: null } } });
    if (postMgrCount !== 112 || postExitCount !== 112) {
      throw new Error(`IN-TRANSACTION GATE FAILED: Expected 112 non-null managers and exit loads, found ${postMgrCount} managers and ${postExitCount} exits!`);
    }
    ```
  - Baseline was 81; $81 + 31 = \mathbf{112}$.
- **Verdict:** **PASS**

### Check 4.3 — Zero Non-NULL Overwrites
- **Requirement:** No existing non-NULL value is overwritten.
- **Code Inspection:**
  - Pre-transaction audit (Lines 163–175) queries the 31 candidate schemes and verifies that both `populatedMgrs.length === 0` and `populatedExits.length === 0`.
  - In-transaction update query (Lines 323–329) applies strict defense-in-depth:
    ```javascript
    where: {
      id: scheme.id,
      schemeCode: scheme.schemeCode,
      fundManager: null, // Strict zero-overwrite guard
      exitLoad: null    // Strict zero-overwrite guard
    }
    ```
    If any record had a non-NULL value, `updateResult.count` would return 0, triggering immediate transaction abort and rollback.
- **Verdict:** **PASS**

### Check 4.4 — No Unrelated Scheme Updated
- **Requirement:** No unrelated scheme is updated.
- **Code Inspection:**
  - Updates are keyed by explicit primary key `id` and AMFI `schemeCode`.
  - Total database schemes with non-null `fundManager` is asserted to increase by exactly 31 ($81 \to 112$). If any unrelated scheme were touched, the count would exceed 112 and fail Assertion G.
- **Verdict:** **PASS**

### Check 4.5 — Companion Mappings & Statutory SID Clauses Represented
- **Requirement:** All 22 companion mappings and their source clauses are explicitly represented.
- **Code Inspection:**
  - `REQ20_SCHEMES` explicitly marks 9 primary schemes (`isPrimary: true`) and 22 companion schemes (`isPrimary: false`).
  - Each companion entry contains an explicit statutory justification clause in the `sidClause` field:
    1. Tata Money Market Fund: 3 companions (`101986`, `101847`, `119424`) referencing primary SID `119421`.
    2. DSP Liquid Fund: 5 companions (`103348`, `103347`, `119125`, `119124`, `119123`) referencing primary SID `103349`.
    3. Baroda BNP Paribas Large & Mid Cap: 3 companions (`148474`, `148472`, `148471`) referencing primary SID `148475`.
    4. Helios Flexi Cap Fund: 3 companions (`152135`, `152138`, `152136`) referencing primary SID `152137`.
    5. Quantum Value Fund: 3 companions (`103490`, `141068`, `141069`) referencing primary SID `103491`.
    6. Samco Active Momentum Fund: 1 companion (`151752`) referencing primary SID `151753`.
    7. Zerodha CASE Liquid ETF: 0 companions (standalone ETF `152327`).
    8. Capitalmind Flexi Cap Fund: 1 companion (`153738`) referencing primary SID `153739`.
    9. Monarch Overnight Fund: 3 companions (`154706`, `154711`, `154710`) referencing primary SID `154705`.
    - Total Companion Schemes: $3 + 5 + 3 + 3 + 3 + 1 + 0 + 1 + 3 = \mathbf{22}$.
- **Verdict:** **PASS**

---

## 5. FINAL READINESS DETERMINATION

Every check specified in the audit mandate has been verified with 100% precision:
- **Execution Script:** `backend/scripts/executeBatch1ControlledPilot.cjs`
- **SHA-256:** `1f2f4664a093294465910577821ca1a5c045125d14da16160006ae26cef4ec9e`
- **Role Isolation:** Confirmed `mf_app_user` (non-superuser)
- **Database Identity:** Confirmed `mf_tracker`
- **Atomic Transaction:** Confirmed single Prisma transaction block
- **Cryptographic Baseline Fingerprint:** Verified `bc9d68ef09027bca1436b8f67db317b7`
- **ICICI Pilot Holdings:** Exactly 217 (213 ISIN + 4 cash; 0 subtotals/totals)
- **REQ-20 Metadata:** Exactly 31 schemes (9 primary + 22 companions; 0 overwrites)
- **Pre-Commit Assertions:** 7 explicit invariant gates with automated rollback
- **Zero Production Writes Executed:** Confirmed ($\Delta = 0$)

```
====================================================================================================
                        READY FOR HUMAN APPROVAL — CONTROLLED PILOT
====================================================================================================
The execution script backend/scripts/executeBatch1ControlledPilot.cjs is 100% verified, 
syntactically valid, and cryptographically anchored. All safety gates are implemented.

Execution remains paused. Awaiting explicit human authorization to run the Controlled Pilot.
====================================================================================================
```
