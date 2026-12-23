# Task 9 — Holdings and ISIN Integrity Report

- **Status:** **`COMPLETE`**
- **Production DB writes:** `0`

## Five Documented Duplicate-ISIN Pairs Verified
All 5 pairs are preserved in `frontend/src/utils/isinDisambiguation.js` with distinct `schemeCode`, `distinguishingSeries`, and `siblingCode`:
1. `INF204KB1XN0` — `142916` / `143451` (Nippon India Fixed Horizon Fund XXXVI / XXXVII Series 9)
2. `INF204KB1XK6` — `142913` / `143452` (Nippon India Fixed Horizon Fund XXXVI / XXXVII Series 9)
3. `INF204KB1304` — `139251` / `139252` (Reliance Dual Advantage Fixed Tenure Fund IX Plan C)
4. `INF204KA1UU2` — `131348` / `131537` (Reliance Fixed Horizon Fund XXVII Series 7 / 8)
5. `INF204KA1US6` — `131346` / `131539` (Reliance Fixed Horizon Fund XXVII Series 7 / 8)

## Integration Status
- `FundExplorer.jsx` **already imports and uses** `getIsinDisambiguation` & `isDuplicateIsin` (active search banner, row `IsinDisambiguationBadge`, and dual-scheme detail strip).
- `FundDetail.jsx` **already imports and uses** `getIsinDisambiguation` & `IsinDisambiguationBadge`.

## Defect Found & Fixed
- **File:** `frontend/src/utils/isinDisambiguation.js` (line 185)
- **Bug:** Passing an unknown `schemeCode` for a duplicate ISIN returned `schemeInfo: undefined` instead of `null`.
- **Fix:** Changed `entry.schemes[codeKey]` → `(entry.schemes[codeKey] ?? null)`.

## Unit Test Execution
- Command: `node backend/test/test_task9_isin_disambiguation.mjs`
- Result: **`6/6 PASS` (`exit 0`)**
  1. Unique valid ISIN → `PASS`
  2. All 5 documented duplicate ISIN pairs → `PASS`
  3. Ambiguous duplicate ISIN (no/unknown `schemeCode`) returns `schemeInfo: null` + both siblings → `PASS`
  4. Missing ISIN (`null`, `undefined`, `""`, whitespace) fails closed → `PASS`
  5. Invalid / quarantined placeholder ISINs fail ISO regex → `PASS`
  6. Exact `schemeCode` selects only matching sibling (no silent swap) → `PASS`
