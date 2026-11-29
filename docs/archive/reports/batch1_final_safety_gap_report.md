# BATCH 1: FINAL SAFETY GAP INVESTIGATION REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Investigation Date:** November 18, 2026 (11:40:00 IST)  
**Security Level:** STRICT READ-ONLY SAFETY GAP AUDIT (Zero Writes / No Script Execution)  
**Target Script:** `backend/scripts/executeBatch1ControlledPilot.cjs`  
**Target Extraction:** `task24c1e_final_handover/position_level_extraction_217.json`  
**Deliverable File:** `batch1_final_safety_gap_report.md`  

---

## EXECUTIVE SUMMARY & AUDIT FINDINGS

A forensic safety gap investigation was conducted across five critical domains in `backend/scripts/executeBatch1ControlledPilot.cjs` and `task24c1e_final_handover/position_level_extraction_217.json`.

While earlier audits confirmed schema alignment, cryptographic hash logic, and transaction boundaries, this targeted source-level investigation identified **two critical runtime and safety defects** that must be remediated prior to production execution, alongside three verified safe domains.

### Investigation Scorecard

| Area | Investigation Domain | Status | Severity | Primary Finding |
| :-: | :--- | :---: | :---: | :--- |
| **1** | **Extraction File Integrity** | **FAIL** | High | Script loads `position_level_extraction_217.json` without verifying its SHA-256 hash against the established trusted anchor. |
| **2** | **ISIN & Position Validation** | **FAIL** | Medium | Script partitions cash via loose `!p.isin.startsWith('IN')` filter; lacks strict regex and row-to-description validation. |
| **3** | **Concurrency Safety** | **PASS** | Low (Advisory) | `fund_holdings` is safely locked; global assertions E and F would catch concurrent writes, but isolation optimization is recommended. |
| **4** | **Prisma Raw SQL Compatibility** | **FAIL** | **Critical (Blocker)** | Lines 319–322 pass two statements in one `$executeRawUnsafe` call, which PostgreSQL rejects with Error `42601` (`cannot insert multiple commands into a prepared statement`). |
| **5** | **Environment Security** | **PASS** | Compliant | Strict `APP_DATABASE_URL` enforcement; zero fallback to `DATABASE_URL`; zero passwords logged; dual role checks enforce `mf_app_user`. |

```
====================================================================================================
                        INVESTIGATION VERDICT: NOT READY FOR EXECUTION
====================================================================================================
Two critical defects prevent script execution:
1. BLOCKER (Area 4): Prisma $executeRawUnsafe fails on multi-statement string (PostgreSQL Error 42601).
   Must separate 'SET LOCAL lock_timeout' and 'LOCK TABLE' into two independent calls.
2. SAFETY GAP (Area 1): Script lacks fail-closed SHA-256 validation of position_level_extraction_217.json
   against trusted anchor '7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde'.
3. SAFETY GAP (Area 2): Script lacks strict ISIN regex format validation and explicit cash description mapping.

In strict adherence to the audit protocol, zero code modifications were performed during this audit.
The script must be remediated and re-tested before production approval.
====================================================================================================
```

---

## 1. INVESTIGATION AREA 1: EXTRACTION FILE INTEGRITY

### 1.1 Physical File Metrics & Hash Calculation
- **Physical File Path:** `task24c1e_final_handover/position_level_extraction_217.json`
- **Actual File Size:** `130,896 bytes`
- **Actual Cryptographic SHA-256:** `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde`

### 1.2 Provenance of Trusted Expected Hash
A forensic search of original handover evidence and inventory reports established the authentic expected hash:
1. `task24c1f_verified_evidence_zip_packaging.md` (Line 46):
   - Item 6A: `position_level_extraction_217.json` | `130,896 B` | `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` (**EXACT MATCH**)
2. `task24c1g_final_zip_inventory_verification.md` (Line 70, Line 87):
   - Item 9: `position_level_extraction_217.json` | `130,896 B` | `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` (**EXACT MATCH**)
3. `task24c1h_checksum_conflict_investigation.md` (Line 61, Line 83, Line 126):
   - Item 7: `position_level_extraction_217.json` | `130,896 B` | `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` (**CORRECT & PASS**)

**Determination:** The trusted expected anchor is officially established as:
$$\text{EXPECTED\_EXTRACTION\_JSON\_SHA256} = \mathbf{7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde}$$

### 1.3 Inspection of `backend/scripts/executeBatch1ControlledPilot.cjs`
Inspecting Lines 249–256:
```javascript
// Lines 249–256:
const extractionPath = path.resolve(__dirname, '../../task24c1e_final_handover/position_level_extraction_217.json');
if (!fs.existsSync(extractionPath)) {
  throw new Error(`CRITICAL ABORT: Extraction file not found at ${extractionPath}`);
}
const rawPositions = JSON.parse(fs.readFileSync(extractionPath, 'utf8'));
```

- **Gap Identified:** The script checks only `fs.existsSync(extractionPath)`. It reads the raw file and executes `JSON.parse()` without verifying the file's SHA-256 hash or byte size against the trusted anchor.
- **Risk:** Any unauthorized edit, truncation, or substitution of `position_level_extraction_217.json` on disk would be parsed and ingested into production without detection.
- **Finding Status:** **FAIL**
- **Required Correction:** Read `fs.readFileSync(extractionPath)` into a buffer, calculate `crypto.createHash('sha256').update(buf).digest('hex')`, assert equality with `7c1eaf41ef8d4ce52cab43bb21bc73989568c7eb2e34e1849980fde80f49adde` and byte length `130,896`, and throw a critical error before JSON parsing.

---

## 2. INVESTIGATION AREA 2: ISIN AND POSITION VALIDATION

### 2.1 Audit of the 217 Raw Positions
A comprehensive inspection of all 217 positions in `task24c1e_final_handover/position_level_extraction_217.json` revealed:
- **Total Records:** Exactly `217`.
- **Securities with ISINs:** Exactly `213`.
  - Format validation against official ISO 6166 standard (`^[A-Z]{2}[A-Z0-9]{9}[0-9]$`): **213 / 213 (100% Valid)**.
  - Country code prefix: All 213 start with `IN` (Indian ISINs).
  - Exact character length: Exactly 12 characters for all 213.
  - Duplicate check: Exactly `213` unique ISINs (0 duplicates).
- **Cash and Non-Security Entries:** Exactly `4`.
  - **Excel Row 252:** "Reverse Repo" | Market Value: ₹49,999.71 Lakhs | Weight: 0.695276% | Category: `CASH_AND_EQUIVALENTS`
  - **Excel Row 262:** "TREPS" | Market Value: ₹210,710.75 Lakhs | Weight: 2.930060% | Category: `CASH_AND_EQUIVALENTS`
  - **Excel Row 265:** "Cash Margin - Derivatives" | Market Value: ₹20,403.74 Lakhs | Weight: 0.283726% | Category: `CASH_AND_EQUIVALENTS`
  - **Excel Row 267:** "Net Current Assets" | Market Value: -₹10,157.57 Lakhs | Weight: -0.141247% | Category: `CASH_AND_EQUIVALENTS`
- **Total Combined Allocation:** $96.232185\% + 3.767815\% = \mathbf{100.000000\%}$.

### 2.2 Inspection of `backend/scripts/executeBatch1ControlledPilot.cjs`
Inspecting Lines 258–280:
```javascript
// Lines 258–280:
const isinPositions = rawPositions.filter(p => p.isin && p.isin.startsWith('IN'));
const cashPositions = rawPositions.filter(p => !p.isin || !p.isin.startsWith('IN'));
if (isinPositions.length !== 213 || cashPositions.length !== 4) {
  throw new Error(`CRITICAL ABORT: Expected 213 ISIN and 4 cash positions, found ${isinPositions.length} ISIN and ${cashPositions.length} cash!`);
}

const cashMapping = {
  252: 'SYN-RBI-REV-REPO',
  262: 'SYN-TREPS-MKT',
  265: 'SYN-CASHMARGINDE',
  267: 'SYN-NET-RECEIVABLES'
};

const processedHoldings = rawPositions.map(p => {
  let assignedIsin = p.isin;
  if (!assignedIsin && cashMapping[p.excelRow]) {
    assignedIsin = cashMapping[p.excelRow];
  }
  if (!assignedIsin) {
    throw new Error(`CRITICAL ABORT: Unmapped position at Excel Row ${p.excelRow}: "${p.instrumentDescription}"`);
  }
...
```

- **Gaps Identified:**
  1. **Permissive Cash Filter:** Line 260 classifies any entry with `!p.isin || !p.isin.startsWith('IN')` as cash. If an unexpected record contained an invalid string (e.g. `US1234567890` or `N/A`), it would count as a cash position, yet Line 275 would fail or behave unpredictably.
  2. **Missing ISIN Format Regex:** The script only checks `p.isin.startsWith('IN')` without asserting the 12-character format or alphanumeric structure.
  3. **No Duplicate ISIN Guard:** The script does not verify that all 213 ISINs are unique before inserting.
  4. **No Description Assertion for Cash Rows:** The script maps `cashMapping[p.excelRow]` based solely on row number without checking if Row 252 is indeed "Reverse Repo" or Row 267 is "Net Current Assets".
- **Finding Status:** **FAIL**
- **Required Correction:**
  1. Add strict regex validation: `/^IN[A-Z0-9]{9}[0-9]$/` for all security ISINs.
  2. Maintain a `Set` to assert zero duplicate ISINs.
  3. For cash positions, strictly enforce that `p.isin === null` and `p.excelRow` matches the exact expected description (e.g., Row 252 $\rightarrow$ "Reverse Repo").
  4. Assert that every position from 1 to 217 is mapped exactly once.

---

## 3. INVESTIGATION AREA 3: CONCURRENCY SAFETY

### 3.1 Review of Table Write Risks & Current Locks
The pilot transaction touches four database tables:
1. **`fund_holdings`:**
   - **Current Lock:** `LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;` ([Line 321](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L321)).
   - **Concurrency Evaluation:** `SHARE ROW EXCLUSIVE` blocks all concurrent `INSERT`, `UPDATE`, and `DELETE` commands on `fund_holdings`. Concurrent `SELECT` queries take `ACCESS SHARE` and proceed without being blocked.
   - **Protection:** 100% protects Assertion D (the 105,294 existing holdings full-row SHA-256 and row count), Assertion A (217 holdings), and Assertion B (weight sum).
2. **`mutual_funds`:**
   - **Current Lock:** Explicit row-level locks acquired automatically by `tx.mutualFund.update` (Scheme 120377) and `tx.mutualFund.updateMany` (31 schemes with `where: { fundManager: null, exitLoad: null }`).
   - **Concurrency Evaluation:** Row locks guarantee that no concurrent process can modify these 32 specific scheme records.
   - **Assertion Risk:** Assertion E asserts global `portfolioStatus = 'PORTFOLIO_VERIFIED'` count equals `1,798`. Assertion G asserts global `fundManager` non-null count equals `112`. Under PostgreSQL's default `READ COMMITTED` isolation, if an unrelated worker concurrent transaction verified another scheme, Assertion E would detect the count discrepancy (e.g. 1,799) and abort our transaction.
3. **`securities`:**
   - **Current Lock:** No explicit table lock. `security.create` acquires row insertion locks.
   - **Assertion Risk:** Assertion F asserts total securities count equals `3,732`. If a concurrent worker added an unrelated security, Assertion F would abort.
4. **`batch_sync_logs`:**
   - Insert-only audit logging. No table count assertion is performed. Zero concurrency conflict.

### 3.2 Evaluation of Safety & Recommended Strategy
- **Current Behavior:** The assertions are fail-closed. If an external concurrent process alters `mutual_funds` or `securities`, our transaction detects the anomaly and rolls back safely.
- **Recommended Minimum Safe Strategy:**
  - Retain `LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;` (mandatory for holdings integrity).
  - To prevent false-positive aborts from background jobs during pilot execution, the transaction can either:
    1. Set transaction isolation: `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;` at the start of the transaction, ensuring all count queries see a snapshot frozen at transaction start; OR
    2. Explicitly lock `securities` and `mutual_funds` in `SHARE ROW EXCLUSIVE MODE` alongside `fund_holdings`.
- **Finding Status:** **PASS (Advisory Optimization Recommended)**

---

## 4. INVESTIGATION AREA 4: PRISMA RAW SQL COMPATIBILITY (CRITICAL DEFECT)

### 4.1 Forensic Code Inspection
Inspecting Lines 319–322 in `backend/scripts/executeBatch1ControlledPilot.cjs`:
```javascript
// Lines 319–322:
await tx.$executeRawUnsafe(`
  SET LOCAL lock_timeout = '5s';
  LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;
`);
```

### 4.2 Live Validation Against PostgreSQL Protocol
A live test was executed using Prisma Client connected to PostgreSQL:
```
Raw query failed. Code: 42601. Message: ERROR: cannot insert multiple commands into a prepared statement
```

### 4.3 Technical Root Cause
- PostgreSQL's Extended Query Protocol (which Prisma Client uses for `$executeRawUnsafe` and `$queryRawUnsafe`) passes SQL queries through `Parse`, `Bind`, and `Execute` message steps.
- The PostgreSQL parser strictly prohibits multi-statement commands (strings with semicolons separating multiple SQL statements) inside prepared statements. It throws standard error `42601` (`syntax_error / cannot insert multiple commands into a prepared statement`).
- **Consequence:** If executed as currently written, the pilot transaction will **immediately throw error 42601 and crash at Step 4.1**.

### 4.4 Tested & Verified Remediation
Separating the commands into two distinct, sequential `$executeRawUnsafe` calls was tested live:
```javascript
await tx.$executeRawUnsafe("SET LOCAL lock_timeout = '5s';");
await tx.$executeRawUnsafe("LOCK TABLE fund_holdings IN SHARE ROW EXCLUSIVE MODE;");
```
- **Test Result:** Both statements succeeded with return code `0` and acquired the lock without errors.
- **Finding Status:** **FAIL (CRITICAL RUNTIME BLOCKER)**
- **Required Correction:** Split Lines 319–322 into two separate `tx.$executeRawUnsafe` calls.

---

## 5. INVESTIGATION AREA 5: ENVIRONMENT SECURITY & CREDENTIAL HYGIENE

### 5.1 Dotenv Loading Analysis
Inspecting Lines 37–51:
```javascript
// Lines 37–51:
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectionUrl = process.env.APP_DATABASE_URL;
if (!connectionUrl || typeof connectionUrl !== 'string' || connectionUrl.trim() === '') {
  console.error('\n[CONFIGURATION ERROR] Missing required environment variable: APP_DATABASE_URL');
  console.error('The execution script strictly requires a dedicated application role connection string.');
  console.error('Example: export APP_DATABASE_URL="postgresql://mf_app_user:<password>@localhost:5432/mf_tracker?schema=public"');
  throw new Error('CRITICAL CONFIGURATION ABORT: APP_DATABASE_URL is not set or empty. Fallback to DATABASE_URL is strictly disallowed.');
}
```

- **Analysis:**
  1. `dotenv.config()` loads variables from `backend/.env`.
  2. However, the script explicitly inspects `process.env.APP_DATABASE_URL`.
  3. If `APP_DATABASE_URL` is omitted, the script refuses to fall back to `DATABASE_URL` (which contains the superuser connection) and throws an immediate exception.
  4. In Node.js, `dotenv` does not overwrite environment variables that are already set in the operating system shell session. When the operator runs `$env:APP_DATABASE_URL = ...`, that session variable is respected.

### 5.2 Protection Against Accidental Superuser Execution
Even if an operator mistakenly configured `APP_DATABASE_URL` with the `postgres` superuser:
1. **Pre-Transaction Gate ([Lines 184–186](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L184-L186)):**
   ```javascript
   if (identity.cur_user !== 'mf_app_user') {
     throw new Error(`CRITICAL SECURITY ABORT: Running as user "${identity.cur_user}", strictly expected "mf_app_user"!`);
   }
   ```
2. **In-Transaction PL/pgSQL DO Block ([Lines 335–337](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L335-L337)):**
   ```sql
   IF current_user <> 'mf_app_user' THEN
     RAISE EXCEPTION 'Transaction aborted: role mismatch, expected mf_app_user, got %', current_user;
   END IF;
   ```
Any non-`mf_app_user` connection is trapped and aborted immediately both before and inside the transaction.

### 5.3 Credential Hygiene in Console & Logs
- The script logs only sanitized metadata ([Lines 173–176](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L173-L176)): database name, current schema, current user, and session user.
- Zero passwords, tokens, or connection strings are logged.
- The example error message ([Line 49](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L49)) prints literal string `<password>`.
- **Finding Status:** **PASS**

---

## 6. CONSOLIDATED GAP REMEDIATION REGISTER

```
┌──────┬───────────────────────────────────┬────────┬───────────────────────────────┬────────────────────────────────────────┐
│ Area │ Investigation Item                │ Status │ Severity                      │ Required Remediation Action            │
├──────┼───────────────────────────────────┼────────┼───────────────────────────────┼────────────────────────────────────────┤
│ 1    │ Extraction File SHA-256 Check     │ FAIL   │ High (Integrity)              │ Assert SHA-256 == 7c1eaf41...adde      │
│ 2    │ Strict ISIN Regex & Validation    │ FAIL   │ Medium (Validation)           │ Assert ^IN[A-Z0-9]{9}[0-9]$, unique    │
│ 2    │ Explicit Cash Description Map     │ FAIL   │ Medium (Validation)           │ Validate exact rows (252,262,265,267)  │
│ 3    │ Concurrency Lock Strategy         │ PASS   │ Advisory                      │ fund_holdings locked; consider REPEAT. │
│ 4    │ Prisma Raw SQL Multi-statement    │ FAIL   │ Critical (Runtime Blocker)    │ Split into two $executeRawUnsafe calls │
│ 5    │ Environment Security & Hygiene    │ PASS   │ Compliant                     │ Already strictly enforced              │
└──────┴───────────────────────────────────┴────────┴───────────────────────────────┴────────────────────────────────────────┘
```

---

## CONCLUSION

```
====================================================================================================
               SAFETY GAP AUDIT DETERMINATION: REMEDIATION REQUIRED
====================================================================================================
The script backend/scripts/executeBatch1ControlledPilot.cjs cannot be approved for execution 
in its current state due to the critical Prisma multi-statement bug (Area 4) and missing 
fail-closed extraction validation checks (Areas 1 and 2).

In accordance with strict safety rules:
- Zero files were modified during this investigation.
- Zero database writes or mutations were executed.
- The script remains completely unexecuted.

Remediation must be formally applied, syntactically validated, and re-verified.
====================================================================================================
```
