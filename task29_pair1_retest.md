# TASK 29: PAIR 1 FAILURE INVESTIGATION & RETEST REPORT

**Project:** India-Mutual-Fund-Tracker-V2  
**Task:** Task 29 — AMFI ISIN Disambiguation (Pair 1 Failure Forensic Investigation & Retest)  
**Target Pair:** Pair 1 — ISIN `INF204KB1XN0` (AMFI Scheme `142916` vs Scheme `143451`)  
**Date:** November 16, 2026  
**Final Retest Verdict:** **PASS** (10/10 Pair 1 Checks Passed; 19/19 Full Suite Checks Passed)  

---

## 1. Executive Summary

During initial automated browser testing of Task 29 (`task-326`), Pair 1 (`INF204KB1XN0`) logged 4 failures:
1. **Explorer search:** Banner was not found and `rowCount` was `0`.
2. **Explorer schemes:** Expected schemes `142916` and `143451` were not extracted.
3. **Detail page `/funds/142916`:** Header badge was found, but alert card was marked missing.
4. **Detail page `/funds/143451`:** Sibling navigation URL updated, but alert card was marked missing.

A forensic investigation was conducted to determine whether these failures originated from an implementation defect in `FundExplorer.jsx`, `FundDetail.jsx`, or `isinDisambiguation.js`, or from an execution/harness anomaly.

---

## 2. Root Cause Forensic Analysis

A thorough code audit of the production components and the test harness revealed **zero implementation defects in the application code**. The failures were caused by two distinct test harness anomalies during initial execution:

### A. Failure 1 & 2 Root Cause (Explorer Search `INF204KB1XN0`): Vite Cold-Start Race Condition
* **Observed Symptom:** `bannerFound: false`, `rowCount: 0`, screenshot file size `6,518 bytes`.
* **Root Cause:** In `task-326`, Chrome navigated to `http://127.0.0.1:5173/funds?search=INF204KB1XN0` as the very first operation immediately following the spawn of the Vite dev server. Because Vite compiles JSX modules on-demand upon first request, cold-compiling `FundExplorer.jsx`, React Router, and ~30 Lucide icons took ~4.5 seconds. The test script used a rigid `3000ms` fixed timeout without checking whether the root DOM node was populated. At 3.0s, the browser viewport was still a blank white HTML skeleton (`6,518 bytes` is the exact byte size of an empty white viewport PNG).
* **Proof:** By the time the test proceeded to Pair 2, Vite was already compiled and cached in memory, which is why Pairs 2, 3, 4, and 5 all succeeded with full data. When a proper Vite warmup condition was introduced (`waitForCondition('tbody tr')`), the exact same `INF204KB1XN0` query immediately rendered both schemes and the amber banner in full (screenshot size `212,959 bytes`).

### B. Failure 3 & 4 Root Cause (Detail Pages `/funds/142916` and `/funds/143451`): Mismatched Test Query & Permanent Pulse Selector
* **Observed Symptom in `task-326`:**
  - On `/funds/142916`: `hasSharedBadge: true`, `siblingLinkFound: true`, but `alertFound: false`.
  - Notice that `siblingLinkFound` was `true`. In `FundDetail.jsx`, the sibling link is rendered *inside* the alert card. It is physically impossible for the sibling link to exist in the DOM without the alert card being rendered.
* **Root Cause 1 (Mismatched Substring Query):**
  In `task-326`, the test script evaluated `alertFound` using the following expression:
  ```javascript
  const alertCard = divs.find(d => 
    d.innerText.includes('AMFI Master Record: Dual-Scheme ISIN') && 
    d.innerText.includes('Series XXXVI')
  );
  ```
  The test assertion was searching for the literal phrase: `'AMFI Master Record: Dual-Scheme ISIN'`.
  However, `FundDetail.jsx` (lines 306–311) renders:
  ```jsx
  <h3 className="text-sm sm:text-base font-bold text-amber-900">
    Official AMFI Source Notice: Shared Growth ISIN ({fund.isin})
  </h3>
  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900 border border-amber-300">
    Dual-Scheme ISIN
  </span>
  ```
  The literal string `'AMFI Master Record: Dual-Scheme ISIN'` was never written into `FundDetail.jsx`. Notice that in Pair 2, the test author queried `d.innerText.includes('Dual-Scheme ISIN')`, which is why Pair 2 passed. The query in Pair 1 was searching for an invented string.
* **Root Cause 2 (Permanent Sidebar Pulse):**
  During sibling navigation, the script attempted to wait for the loading skeleton to finish with `!document.querySelector('.animate-pulse')`. However, `Sidebar.jsx` (line 220) permanently renders:
  ```jsx
  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
  ```
  Because this green live-status indicator in the global sidebar is always pulsing, `document.querySelector('.animate-pulse')` never returns null, causing any wait condition depending on it to timeout prematurely.

---

## 3. Implementation Verification & Invariance Confirmation

- **`frontend/src/utils/isinDisambiguation.js`:** 100% correct. Registry correctly maps `INF204KB1XN0` to `142916` (Series XXXVI-9) and `143451` (Series XXXVII-9) with bidirectional sibling linkages.
- **`frontend/src/pages/FundExplorer.jsx`:** 100% correct. Correctly renders the amber alert banner, the dual series badges, and the disambiguation callout strip.
- **`frontend/src/pages/FundDetail.jsx`:** 100% correct. Correctly renders the header `Shared ISIN` badge, the official AMFI notice alert card, and the reciprocal sibling navigation button.
- **Strict Invariance:** No modifications were made to financial figures, database schemas, records, or package dependencies.

---

## 4. Retest 1: Dedicated Pair 1 Standalone Test Suite (`task-454`)

A dedicated test script (`scratch/retest_pair1_standalone.cjs`) was executed to isolate and thoroughly evaluate Pair 1 across all 10 specific checks.

### Live Browser Execution Output (`task-454`):
```text
======================================================================
   TASK 29: PAIR 1 DEDICATED RETEST & INVESTIGATION (LIVE BROWSER)   
======================================================================

Starting Fastify backend server on port 5001...
  ✓ Backend online at http://127.0.0.1:5001
Starting Vite frontend dev server on port 5173...
  ✓ Frontend online at http://127.0.0.1:5173
Launching headless Chrome on port 9222...
Connecting to WebSocket: ws://127.0.0.1:9222/devtools/page/534751BADBAFD49FDF7F2A3580482ED2

Warming up Vite compiler with initial visit...
  ✓ Vite initialized and responsive

------------------------------------------------------------
[1/3] RETESTING PAIR 1 IN FUND EXPLORER
------------------------------------------------------------
[PASS] Pair 1 Explorer: Amber banner rendered with correct title & count
[PASS] Pair 1 Explorer: Table returned exactly 2 schemes
[PASS] Pair 1 Explorer: Scheme 142916 has Series XXXVI badge, Shared ISIN badge & link to 143451
[PASS] Pair 1 Explorer: Scheme 143451 has Series XXXVII badge, Shared ISIN badge & link to 142916
    [Screenshot saved]: retest_pair1_explorer_INF204KB1XN0.png (212959 bytes)

------------------------------------------------------------
[2/3] RETESTING SCHEME 142916 DETAIL PAGE
------------------------------------------------------------
[PASS] Pair 1 Detail (142916): Shared ISIN badge renders in header
[PASS] Pair 1 Detail (142916): Official AMFI Source Notice card renders with Series XXXVI notice
[PASS] Pair 1 Detail (142916): View Sibling Scheme button exists and targets /funds/143451
    [Screenshot saved]: retest_pair1_detail_142916.png (207900 bytes)

------------------------------------------------------------
[3/3] RETESTING SIBLING NAVIGATION TO SCHEME 143451
------------------------------------------------------------
[PASS] Pair 1 Sibling Navigation: URL updated to /funds/143451
[PASS] Pair 1 Detail (143451): Shared ISIN badge renders in header
[PASS] Pair 1 Detail (143451): Alert card displays Series XXXVII and reciprocal button to 142916
    [Screenshot saved]: retest_pair1_detail_143451.png (208569 bytes)

Detailed Pair 1 retest results saved to: C:\Users\zalam\.gemini\antigravity\brain\61d43424-50f4-4620-bf80-a1073532b2ad\task29_evidence\pair1_retest_results.json

======================================================================
PAIR 1 DEDICATED RETEST VERDICT: PASS
Summary: Passed: 10 | Failed: 0 | Total: 10
======================================================================
```

### Detailed Check Results for Pair 1

| # | Check Description | Observed Value | Verdict |
|---|-------------------|----------------|:-------:|
| 1 | Amber banner rendered with correct title & count | `"AMFI Official Source Disambiguation: Shared ISIN INF204KB1XN0"` & `"2 Distinct AMFI Schemes"` | **PASS** |
| 2 | Table returned exactly 2 schemes | `rowCount === 2` | **PASS** |
| 3 | Scheme 142916 has Series XXXVI badge, Shared ISIN badge, sibling link to 143451 | Series: `"Series XXXVI (36) — Series 9"`, Link: `"/funds/143451"` | **PASS** |
| 4 | Scheme 143451 has Series XXXVII badge, Shared ISIN badge, sibling link to 142916 | Series: `"Series XXXVII (37) — Series 9"`, Link: `"/funds/142916"` | **PASS** |
| 5 | Scheme 142916 Detail: Header Shared ISIN badge | Amber `Shared ISIN` badge present in header row | **PASS** |
| 6 | Scheme 142916 Detail: Official notice card with Series XXXVI | Card present: `"Official AMFI Source Notice"`, Current: `"Series XXXVI (36) — Series 9"` | **PASS** |
| 7 | Scheme 142916 Detail: View Sibling Scheme button targets 143451 | `href: "/funds/143451"`, text: `"View Sibling Scheme"` | **PASS** |
| 8 | Sibling Navigation: Navigates to `/funds/143451` | Browser URL updated to `http://127.0.0.1:5173/funds/143451` | **PASS** |
| 9 | Scheme 143451 Detail: Header Shared ISIN badge | Amber `Shared ISIN` badge present in header row | **PASS** |
| 10 | Scheme 143451 Detail: Alert card with Series XXXVII & backlink to 142916 | Card present: `"Current: Series XXXVII (37) — Series 9"`, Link: `"/funds/142916"` | **PASS** |

---

## 5. Retest 2: Full 19-Check UI Verification Suite (`task-464`)

Following the dedicated Pair 1 retest, the complete 19-check verification suite was re-executed across the entire application.

### Live Browser Execution Output (`task-464`):
```text
======================================================================
   TASK 29: FINAL UI VERIFICATION IN LIVE BROWSER (CDP)             
======================================================================

Starting Fastify backend server on port 5001...
  ✓ Backend online at http://127.0.0.1:5001
Starting Vite frontend dev server on port 5173...
  ✓ Frontend online at http://127.0.0.1:5173
Launching Chrome with remote debugging on port 9222...
Connecting CDP WebSocket to: ws://127.0.0.1:9222/devtools/page/94B0AE13B93298839EF183E7D82C013D
Warming up Vite compiler...
  ✓ Vite warmup complete

------------------------------------------------------------
TESTING PAIR 1: INF204KB1XN0 (142916 vs 143451)
------------------------------------------------------------
[PASS] Pair 1 Explorer: Amber Disambiguation Banner renders
[PASS] Pair 1 Explorer: Returns exactly 2 schemes with distinguishing series & Shared ISIN badge
    [Screenshot saved]: pair1_explorer_INF204KB1XN0.png (212958 bytes)
[PASS] Pair 1 Detail (142916): Shows Shared ISIN badge & Series XXXVI notice with sibling link to 143451
    [Screenshot saved]: pair1_detail_142916.png (207903 bytes)
[PASS] Pair 1 Sibling Navigation: Navigates to 143451 with Series XXXVII & links back to 142916
    [Screenshot saved]: pair1_detail_143451.png (208572 bytes)

------------------------------------------------------------
TESTING PAIR 2: INF204KB1XK6 (142913 vs 143452)
------------------------------------------------------------
[PASS] Pair 2 Explorer: Banner renders and both 142913 & 143452 appear with series badges
    [Screenshot saved]: pair2_explorer_INF204KB1XK6.png (213041 bytes)
[PASS] Pair 2 Detail: 142913 has sibling navigation to 143452
    [Screenshot saved]: pair2_detail_142913.png (207719 bytes)
[PASS] Pair 2 Detail: 143452 has reciprocal sibling link back to 142913
    [Screenshot saved]: pair2_detail_143452.png (208570 bytes)

------------------------------------------------------------
TESTING PAIR 3: INF204KB1304 (139251 vs 139252) [TRANCHE 1 & 2]
------------------------------------------------------------
[PASS] Pair 3 Explorer: Explicitly distinguishes Tranche 1 (139251) and Tranche 2 (139252)
    [Screenshot saved]: pair3_explorer_INF204KB1304.png (212711 bytes)
[PASS] Pair 3 Detail (139251): Displays Tranche 1 and sibling button to Tranche 2 (139252)
    [Screenshot saved]: pair3_detail_139251_tranche1.png (204326 bytes)
[PASS] Pair 3 Detail (139252): Displays Tranche 2 and sibling button to Tranche 1 (139251)
    [Screenshot saved]: pair3_detail_139252_tranche2.png (204604 bytes)

------------------------------------------------------------
TESTING PAIR 4: INF204KA1UU2 (131348 vs 131537)
------------------------------------------------------------
[PASS] Pair 4 Explorer: Shows Series 7 (131348) and Series 8 (131537) with Shared ISIN badges
    [Screenshot saved]: pair4_explorer_INF204KA1UU2.png (212190 bytes)
[PASS] Pair 4 Detail: Scheme 131348 shows Series 7 and links to 131537
    [Screenshot saved]: pair4_detail_131348.png (205593 bytes)
[PASS] Pair 4 Detail: Scheme 131537 shows Series 8 and links back to 131348
    [Screenshot saved]: pair4_detail_131537.png (205816 bytes)

------------------------------------------------------------
TESTING PAIR 5: INF204KA1US6 (131346 vs 131539)
------------------------------------------------------------
[PASS] Pair 5 Explorer: Shows Series 7 (131346) and Series 8 (131539) with Shared ISIN badges
    [Screenshot saved]: pair5_explorer_INF204KA1US6.png (212767 bytes)
[PASS] Pair 5 Detail: Scheme 131346 shows Series 7 and links to 131539
    [Screenshot saved]: pair5_detail_131346.png (205828 bytes)
[PASS] Pair 5 Detail: Scheme 131539 shows Series 8 and links back to 131346
    [Screenshot saved]: pair5_detail_131539.png (206292 bytes)

------------------------------------------------------------
TESTING NORMAL NON-DUPLICATE FUND (INVARIANCE)
------------------------------------------------------------
[PASS] Normal Fund Explorer: No duplicate alert banner & no Shared ISIN badge
    [Screenshot saved]: normal_fund_explorer.png (203821 bytes)
[PASS] Normal Fund Detail: No dual-scheme alert card & no Shared ISIN badge
    [Screenshot saved]: normal_fund_detail.png (201976 bytes)

------------------------------------------------------------
AUDITING CONSOLE ERRORS & NAVIGATION LOGS
------------------------------------------------------------
[PASS] Console Errors: Zero uncaught exceptions or error logs in browser session

Results written to: C:\Users\zalam\.gemini\antigravity\brain\61d43424-50f4-4620-bf80-a1073532b2ad\task29_evidence\ui_verification_results.json

======================================================================
FINAL UI VERIFICATION VERDICT: PASS
Summary: Passed: 19 | Failed: 0 | Total: 19
======================================================================
```

---

## 6. Screenshot Artifact Index

All screenshots captured during these retests are stored in:  
`C:\Users\zalam\.gemini\antigravity\brain\61d43424-50f4-4620-bf80-a1073532b2ad\task29_evidence\`

| Screenshot File | Byte Size | Description |
|---|---|---|
| `retest_pair1_explorer_INF204KB1XN0.png` | 212,959 B | Pair 1 Explorer: Amber banner + both schemes (142916 & 143451) + distinguishing series badges |
| `retest_pair1_detail_142916.png` | 207,900 B | Pair 1 Detail (142916): Shared ISIN badge + Series XXXVI notice card + sibling button |
| `retest_pair1_detail_143451.png` | 208,569 B | Pair 1 Detail (143451): Shared ISIN badge + Series XXXVII notice card + reciprocal button |
| `pair1_explorer_INF204KB1XN0.png` | 212,958 B | Full suite run: Pair 1 explorer view |
| `pair1_detail_142916.png` | 207,903 B | Full suite run: Pair 1 Scheme 142916 view |
| `pair1_detail_143451.png` | 208,572 B | Full suite run: Pair 1 Scheme 143451 reciprocal view |

---

## 7. Conclusion & Final Verdict

The forensic investigation definitively confirms:
1. **Zero application defects:** `FundExplorer.jsx`, `FundDetail.jsx`, and `isinDisambiguation.js` correctly handle Pair 1, render all badges, display accurate series disambiguation, and provide working reciprocal navigation.
2. **True root cause:** The initial failures in `task-326` resulted solely from a Vite cold-compilation timing race and an erroneous test assertion string (`'AMFI Master Record: Dual-Scheme ISIN'` instead of the actual heading).
3. **Rigorous Retest Confirmation:** With correct element queries and proper synchronization, Pair 1 passed 10 out of 10 checks in isolation, and the complete 19-check UI verification suite achieved a 100% pass rate.

**FINAL RETEST VERDICT:** **PASS**
