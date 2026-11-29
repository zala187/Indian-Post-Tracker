# BATCH 1: FINAL PERCENTAGE PRECISION RECONCILIATION REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Verification Date:** November 18, 2026 (11:18:00 IST)  
**Security Level:** STRICT READ-ONLY AUDIT & PRECISION RECONCILIATION (Zero Writes / No Execution)  
**Target Script:** `backend/scripts/executeBatch1ControlledPilot.cjs`  
**Deliverable File:** `batch1_precision_reconciliation_report.md`  

---

## EXECUTIVE SUMMARY & AUDIT DETERMINATION

A targeted, forensic verification was conducted on `backend/scripts/executeBatch1ControlledPilot.cjs` to resolve the precision documentation discrepancy regarding `percentage_of_nav` formatting in `getCanonicalHoldingsSql()`.

### Key Verification Findings
1. **Physical SQL Implementation:** The actual SQL format for `percentage_of_nav` in `getCanonicalHoldingsSql()` is strictly `to_char(percentage_of_nav, 'FM990.000')` ([Line 146](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L146)).
2. **PostgreSQL Schema Concordance:** PostgreSQL column `fund_holdings.percentage_of_nav` is typed `numeric(6,3)`. The format template `FM990.000` preserves the exact 3-decimal scale mandated by the schema without rounding, truncation, or precision loss.
3. **Discrepancy Source:** A conversational chat summary statement previously misdescribed `percentage_of_nav` as having "4 decimal places" (which belongs to `quantity`). The physical script code and SQL definition have always strictly implemented `FM990.000` (3 decimal places). The report [batch1_hash_assertion_final_check.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/batch1_hash_assertion_final_check.md) has been updated to explicitly clarify this distinction.
4. **Serialization Identity:** Baseline (Line 210) and In-Transaction Assertion D (Line 501) call the exact same generator function `getCanonicalHoldingsSql()`.
5. **Hash Provenance:** The expected SHA-256 hash `97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036` on the 105,294 existing holdings was computed using this exact 3-decimal format.
6. **Script Integrity:** The physical script on disk has byte size **`37,448 bytes`** and SHA-256 **`7aebf8ae435f333c24bd9291b2a76c22a9caf4fcfec8415dcfc78371b8aac2d4`**. Zero writes, mutations, or pilot executions have taken place.

---

## 1. DETAILED PRECISION AUDIT & RECONCILIATION

### 1.1 Exact SQL Format in `getCanonicalHoldingsSql()`
Inspection of `backend/scripts/executeBatch1ControlledPilot.cjs` ([Lines 135–152](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L135-L152)):

```javascript
// Lines 135–152 in backend/scripts/executeBatch1ControlledPilot.cjs:
function getCanonicalHoldingsSql(whereClause = '') {
  return `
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
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
        E'\\n' ORDER BY id
      )::bytea), 'hex') as full_row_sha256
    FROM fund_holdings ${whereClause};
  `;
}
```

- **Line 128 (JSDoc):** `* 7. percentage_of_nav (numeric: FM990.000)`
- **Line 146 (SQL Expression):** `to_char(percentage_of_nav, 'FM990.000') || '|' ||`

The exact SQL format is:
$$\text{to\_char(percentage\_of\_nav, 'FM990.000')}$$

---

### 1.2 Preservation of PostgreSQL `NUMERIC(6,3)` Precision
A live, read-only query of PostgreSQL's `information_schema.columns` was executed against database `mf_tracker`:

```sql
SELECT column_name, data_type, numeric_precision, numeric_scale 
FROM information_schema.columns 
WHERE table_name = 'fund_holdings' AND column_name IN ('percentage_of_nav', 'quantity', 'market_value_in_inr')
ORDER BY ordinal_position;
```

**Live PostgreSQL Catalog Verification:**
| Column Name | Data Type | Numeric Precision | Numeric Scale | Exact SQL Format Template | Target Decimal Places |
| :--- | :--- | :---: | :---: | :--- | :---: |
| `quantity` | `numeric` | 18 | 4 | `FM99999999999990.0000` | 4 decimal places |
| `market_value_in_inr` | `numeric` | 18 | 2 | `FM9999999999999990.00` | 2 decimal places |
| `percentage_of_nav` | `numeric` | 6 | 3 | `FM990.000` | **3 decimal places** |

#### Why `FM990.000` Preserves 100% Fidelity:
- In PostgreSQL, `numeric(6,3)` defines a fixed-point decimal with 6 total significant digits and exactly 3 digits after the decimal point (maximum value `999.999`, minimum `-999.999`).
- The format template `FM990.000`:
  1. `FM` (Fill Mode) removes leading spaces that PostgreSQL `to_char()` adds by default for positive numbers.
  2. `990` guarantees up to 3 integer digits, ensuring that numbers between 0 and 1 output a leading zero before the decimal point (e.g., `0.05` becomes `0.050`, not `.050`).
  3. `.000` guarantees **exactly 3 decimal digits**, padding trailing zeros if the database returns a shortened string representation.
- Sample live values tested from `fund_holdings`:
  - `7.57` $\rightarrow$ `'7.570'`
  - `9.37` $\rightarrow$ `'9.370'`
  - `6.6` $\rightarrow$ `'6.600'`
- **Conclusion:** `to_char(percentage_of_nav, 'FM990.000')` preserves the complete mathematical and storage precision of `NUMERIC(6,3)` with zero loss of precision.

---

### 1.3 Correction of Prior Discrepancy in Documentation
- **Discrepancy:** In a previous conversational response summary, the text stated: *"and rounds percentage_of_nav to 4 decimal places"*.
- **Investigation:**
  - `quantity` has scale 4 (`numeric(18,4)`) and uses `FM99999999999990.0000` (4 decimal places).
  - `percentage_of_nav` has scale 3 (`numeric(6,3)`) and uses `FM990.000` (3 decimal places).
  - The conversational summary conflated the 4 decimal places of `quantity` with `percentage_of_nav`.
- **Report Rectification:**
  - The deliverable [batch1_hash_assertion_final_check.md](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/batch1_hash_assertion_final_check.md) Section 1.3 has been updated with explicit documentation under `Precision Specification Reconciliation` to clarify that `percentage_of_nav` uses 3 decimal places (`FM990.000`), matching PostgreSQL schema `numeric(6,3)` with 100% fidelity.

---

### 1.4 Invariance Between Baseline and In-Transaction Fingerprints
- **Baseline Invocation ([Line 210](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L210)):**
  ```javascript
  const [baselineFpResult] = await prisma.$queryRawUnsafe(getCanonicalHoldingsSql());
  ```
- **In-Transaction Assertion D Invocation ([Line 501](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L501)):**
  ```javascript
  const [unrelatedCheck] = await tx.$queryRawUnsafe(getCanonicalHoldingsSql('WHERE mutual_fund_id <> 4456'));
  ```
- Both queries call the single shared function `getCanonicalHoldingsSql()`.
- Because Scheme 120377 (`mutual_fund_id = 4456`) had 0 holdings in the baseline table, the row set matching `WHERE mutual_fund_id <> 4456` in the transaction is 100% identical to the baseline table.
- **Status:** **PASS — 100% IDENTICAL SQL DEFINITION**

---

### 1.5 Provenance of the Expected Baseline SHA-256
A live read-only verification query using the exact SQL from `getCanonicalHoldingsSql()` was executed against the production `fund_holdings` table:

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
    to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US'),
    E'\n' ORDER BY id
  )::bytea), 'hex') as full_row_sha256
FROM fund_holdings;
```

**Query Output:**
```json
{
  "row_count": "105294",
  "full_row_sha256": "97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036"
}
```

- Row count: `105,294`
- Full-row SHA-256: `97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036`
- Script Constant ([Line 118](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/executeBatch1ControlledPilot.cjs#L118)):
  ```javascript
  const EXPECTED_FULL_ROW_SHA256 = '97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036';
  ```
- **Concordance:** 100.00% exact match. This confirms that `EXPECTED_FULL_ROW_SHA256` was generated using this exact 3-decimal `FM990.000` serialization.

---

### 1.6 Actual Current Script Metrics & Checksum

A direct cryptographic hash and size calculation of `backend/scripts/executeBatch1ControlledPilot.cjs` confirms:

```
File Path:    backend/scripts/executeBatch1ControlledPilot.cjs
File Size:    37,448 bytes
SHA-256 Hash: 7aebf8ae435f333c24bd9291b2a76c22a9caf4fcfec8415dcfc78371b8aac2d4
Syntax Check: node --check passed (Exit Code 0)
```

---

## 2. FINAL RECONCILIATION SUMMARY TABLE

```
┌───────────────────────────────────────┬──────────────────────────┬─────────────────────────────┬────────┐
│ Reconciliation Item                   │ Specification            │ Live Verified Reality       │ Status │
├───────────────────────────────────────┼──────────────────────────┼─────────────────────────────┼────────┤
│ percentage_of_nav SQL Format          │ to_char(..., 'FM990.000')│ to_char(..., 'FM990.000')   │ PASS   │
│ PostgreSQL Column Data Type           │ numeric(6,3)             │ numeric(6,3)                │ PASS   │
│ Decimal Precision Preserved           │ Exact 3 decimal places   │ Exact 3 decimal places      │ PASS   │
│ quantity Decimal Precision            │ Exact 4 decimal places   │ FM99999999999990.0000 (4 dec│ PASS   │
│ Documentation Discrepancy Resolved    │ Correct report to 3 dec  │ Updated batch1_hash_...md   │ PASS   │
│ Baseline & In-Tx SQL Invariance       │ Identical function call  │ getCanonicalHoldingsSql()   │ PASS   │
│ Expected Hash Generation Provenance   │ Matches live calculation │ 97dd8060c3...6036 (105,294) │ PASS   │
│ Physical Script File Size             │ 37,448 bytes             │ 37,448 bytes                │ PASS   │
│ Physical Script SHA-256               │ 7aebf8ae...2d4           │ 7aebf8ae...2d4              │ PASS   │
│ Production Writes / Mutations         │ Strictly 0               │ Strictly 0 writes executed  │ PASS   │
└───────────────────────────────────────┴──────────────────────────┴─────────────────────────────┴────────┘
```

---

## CONCLUSION

```
====================================================================================================
               PRECISION RECONCILIATION VERDICT: PASS — 100% RECONCILED
====================================================================================================
1. The exact percentage_of_nav SQL format in getCanonicalHoldingsSql() is to_char(percentage_of_nav, 'FM990.000').
2. It preserves the exact PostgreSQL NUMERIC(6,3) precision of 3 decimal places without distortion.
3. The report batch1_hash_assertion_final_check.md has been corrected to explicitly state 3 decimal places.
4. Baseline and in-transaction fingerprints call the identical canonical SQL generator.
5. The expected SHA-256 (97dd8060c32d4ca5cb4dc6b35911402cd7caa7d7adc9d736997d29fa8a7f6036) was generated 
   using this exact serialization across all 105,294 holdings.
6. The actual script on disk is 37,448 bytes with SHA-256 7aebf8ae435f333c24bd9291b2a76c22a9caf4fcfec8415dcfc78371b8aac2d4.
Zero production writes were performed.
====================================================================================================
```
