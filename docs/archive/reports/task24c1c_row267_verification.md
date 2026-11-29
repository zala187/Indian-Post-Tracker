# TASK 24C-1C — ROW 267 SOURCE VERIFICATION

**Project**: India-Mutual-Fund-Tracker-V2  
**Target Scheme**: `120377` — ICICI Prudential Balanced Advantage Fund (Direct Plan - Growth)  
**ISIN**: `INF109K012B0` | **SEBI Code**: `ICIC/O/H/BAF/06/09/0030`  
**Official Source Workbook**: [ICICI Prudential Balanced Advantage Fund.xlsx](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/ICICI%20Prudential%20Balanced%20Advantage%20Fund.xlsx)  
**Supporting Evidence JSON**: [task24c1c_row267_evidence.json](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/task24c1c_row267_evidence.json)  
**Audit Timestamp**: November 16, 2026  
**Final Audit Verdict**: **PASS** (Row 267 Proven as Net Current Assets; Zero Ambiguity in Official Workbook)

---

## Executive Summary

Pursuant to the **TASK 24C-1C** directive, a forensic read-only inspection was executed on the original statutory monthly portfolio workbook for **ICICI Prudential Balanced Advantage Fund** (`120377`, September 30, 2026) to resolve the conflicting classification of **Row 267** between Task 24C-1A and Task 24C-1B.

### Definitive Findings:
1. **Physical Cell Inspection of Excel Row 267**:
   - **Cell B267**: `"Net Current Assets"` (String)
   - **Cell G267**: `-10157.570407610052` (Number: **-₹10,157.57 Lakhs**)
   - **Cell H267**: `-0.0014124713082960096` (Number: **-0.141247%**)
   - All other cells in Row 267 (A, C, D, E, F, I, J) are empty.
   - **Statutory Meaning**: Excel Row 267 is an **ATOMIC HOLDING POSITION** (Net Current Assets belonging to `CASH_AND_EQUIVALENTS`). It represents accrued operational assets minus liabilities. It is **NOT** a subtotal, and it is **NOT** Total Net Assets.
2. **Physical Cell Inspection of Excel Row 268**:
   - **Cell B268**: `"Total Net Assets"` (String)
   - **Cell G268**: `7191346.36398879` (Number: **₹71,91,346.36 Lakhs** = **₹71,913.46 Crores AUM**)
   - **Cell H268**: `0.999999999989104` (Number: **1.000000 = 100.0000%**)
   - **Statutory Meaning**: Excel Row 268 is the **GRAND TOTAL ROW** of the fund. It is **NOT** a holding position.
3. **Root Cause of Prior Reporting Discrepancy**:
   - In **Task 24C-1A**, the parsing script used 0-based JavaScript array indexing (`rows[267]`). Array index 267 held `"Total Net Assets"`, while array index 266 held `"Net Current Assets"`. The author cited the 0-based array index ("Row 267: Total Net Assets") in the prose.
   - In **Task 24C-1B**, strict 1-based Excel row numbering was introduced (`excelRowNum = r + 1`). Consequently, array index 266 became **Excel Row 267** (`"Net Current Assets"`, Holding #217), and array index 267 became **Excel Row 268** (`"Total Net Assets"`, Grand Total).
   - In the physical workbook itself, there is **zero ambiguity**: Excel Row 267 is Net Current Assets; Excel Row 268 is Total Net Assets.
4. **Individual Cash Rows Verification**:
   - Excel Row 252 (`Reverse Repo`): **Atomic Holding #214** (₹49,999.71 L / 0.6953%)
   - Excel Row 262 (`TREPS`): **Atomic Holding #215** (₹2,10,710.75 L / 2.9301%)
   - Excel Row 264 (`Others`): **Section Header — EXCLUDED** (Duplicate value of Row 265: ₹20,403.74 L)
   - Excel Row 265 (`Cash Margin - Derivatives`): **Atomic Holding #216** (₹20,403.74 L / 0.2837%)
   - Excel Row 267 (`Net Current Assets`): **Atomic Holding #217** (-₹10,157.57 L / -0.1412%)
   - Excel Row 268 (`Total Net Assets`): **Grand Total — EXCLUDED** (Target Net Assets benchmark)
5. **Reconciliation & Mathematical Proof**:
   - Total genuine positions: **217** (213 ISIN securities + 4 atomic Cash/NCA holdings).
   - Total Market Value: **₹71,91,346.36398879 Lakhs** (Matches Row 268 with **0.000000 Lakhs variance**).
   - Total Portfolio Weight: **100.000000%** (Matches 100% with **0.000000% variance**).

---

## 1. Physical Inspection of Excel Row 267 & Neighboring Cells

Below is the verbatim forensic readout of all cells populated across Excel Rows 264 through 269 in sheet `BAF`:

```mermaid
flowchart TD
    subgraph Row264["Excel Row 264 (Index 263)"]
        A1["B264: 'Others'<br/>G264: 20403.74 Lakhs<br/>H264: 0.00283726 (0.28%)"]
        A2["ROLE: Section Header<br/><b>STATUS: EXCLUDED</b>"]
    end
    subgraph Row265["Excel Row 265 (Index 264)"]
        B1["B265: 'Cash Margin - Derivatives'<br/>G265: 20403.74 Lakhs<br/>H265: 0.00283726 (0.28%)"]
        B2["ROLE: Atomic Holding #216<br/><b>STATUS: INCLUDED</b>"]
    end
    subgraph Row266["Excel Row 266 (Index 265)"]
        C1["Completely Blank Row"]
    end
    subgraph Row267["Excel Row 267 (Index 266)"]
        D1["B267: 'Net Current Assets'<br/>G267: -10157.57 Lakhs<br/>H267: -0.00141247 (-0.14%)"]
        D2["ROLE: Atomic Holding #217<br/><b>STATUS: INCLUDED</b>"]
    end
    subgraph Row268["Excel Row 268 (Index 267)"]
        E1["B268: 'Total Net Assets'<br/>G268: 7191346.36 Lakhs<br/>H268: 0.99999999 (100.00%)"]
        E2["ROLE: Scheme Grand Total<br/><b>STATUS: EXCLUDED</b>"]
    end
```

### Exact Cell Data in Physical Workbook

| Cell Address | Column Name in Workbook | Data Type | Cell Value | Formatted / Display Value | Statutory Meaning |
|:---:|---|:---:|:---:|:---:|---|
| **`B267`** | Company/Issuer/Instrument Name | String (`s`) | `"Net Current Assets"` | `Net Current Assets` | Row Description |
| **`C267`** | ISIN | Empty | `""` | *(empty)* | Non-ISIN cash component |
| **`D267`** | Coupon | Empty | `""` | *(empty)* | Not applicable |
| **`E267`** | Industry/Rating | Empty | `""` | *(empty)* | Not applicable |
| **`F267`** | Quantity | Empty | `""` | *(empty)* | Not applicable |
| **`G267`** | Exposure/Market Value(Rs.Lakh) | Number (`n`) | `-10157.570407610052` | `-10157.57` | Net Operational Cash Position |
| **`H267`** | % to Nav | Number (`n`) | `-0.0014124713082960096`| `-0.14%` | Percentage of Scheme Net Assets |
| **`I267`** | Yield of the instrument | Empty | `""` | *(empty)* | Not applicable |
| **`J267`** | Yield to Call @ | Empty | `""` | *(empty)* | Not applicable |

**Definitive Classification of Excel Row 267**:
- **Holding Type**: **ATOMIC PORTFOLIO HOLDING** (Position #217).
- **Assigned Category**: `CASH_AND_EQUIVALENTS`.
- **Subcategory**: `Net Current Assets (Receivables & Payables)`.
- **Is Subtotal?**: **NO**.
- **Is Total Net Assets?**: **NO**.

---

## 2. Physical Inspection of Excel Row 268 (Total Net Assets)

| Cell Address | Column Name in Workbook | Data Type | Cell Value | Formatted / Display Value | Statutory Meaning |
|:---:|---|:---:|:---:|:---:|---|
| **`B268`** | Company/Issuer/Instrument Name | String (`s`) | `"Total Net Assets"` | `Total Net Assets` | Scheme Grand Total Label |
| **`C268`** | ISIN | Empty | `""` | *(empty)* | Not applicable |
| **`G268`** | Exposure/Market Value(Rs.Lakh) | Number (`n`) | `7191346.36398879` | `7191346.36` | **Scheme AUM (₹71,913.46 Crores)** |
| **`H268`** | % to Nav | Number (`n`) | `0.999999999989104` | `1.000000 = 100.00%` | **Statutory Weight Closure** |

**Definitive Classification of Excel Row 268**:
- **Holding Type**: **GRAND TOTAL NET ASSETS ROW**.
- **Assigned Category**: `EXCLUDED_GRAND_TOTAL`.
- **Is Holding?**: **NO**.
- **Is Subtotal?**: **NO**.
- **Is Total Net Assets?**: **YES**.

---

## 3. Discrepancy Reconciliation: Task 24C-1A vs. Task 24C-1B

The apparent "conflict" between previous reports is entirely an artifact of programming language array indexing versus spreadsheet row numbering:

| Dimension | Task 24C-1A Reporting | Task 24C-1B / 24C-1C Reporting | Root Cause / Truth in Original Workbook |
|---|---|---|---|
| **Index System Used** | **0-based JavaScript Array Index** (`rows[]`) | **1-based Physical Excel Row Number** | JavaScript `sheet_to_json` index starts at 0; Excel starts at 1. |
| **Index = 266** | `rows[266]` = Net Current Assets (-₹10,157.57 L) | **Excel Row 267** = Net Current Assets (-₹10,157.57 L) | Identical cell. Row 267 is `rows[266]`. |
| **Index = 267** | `rows[267]` = Total Net Assets (₹71,91,346.36 L) | **Excel Row 268** = Total Net Assets (₹71,91,346.36 L) | Identical cell. Row 268 is `rows[267]`. |
| **Citation in Prose** | Cited `"Row 267 (Total Net Assets)"` referring to `rows[267]` | Cited `"Excel Row 267 (Net Current Assets)"` & `"Excel Row 268 (Total Net Assets)"` | In Task 24C-1A, the author accidentally printed the array index number instead of adding 1. |
| **Impact on Portfolio Math** | Zero mathematical impact | Zero mathematical impact | Both reports used the exact same numbers; only the row index label differed. |

---

## 4. Individual Audit of Cash Rows (Rows 252, 262, 264, 265, 267, 268)

To eliminate any risk of double-counting or header contamination, all rows in the cash and current assets block were audited individually:

| Excel Row | Label in Cell B | ISIN | Disclosed Market Value (₹ Lakhs) | True Share (% of NAV) | Statutory Accounting Function | Audit Determination |
|:---:|---|:---:|:---:|:---:|---|:---:|
| **Row 252** | `Reverse Repo` | *(blank)* | ₹49,999.710000 | **0.695276%** | Overnight collateralized sovereign lending | **INCLUDED** (Holding #214) |
| **Row 262** | `TREPS` | *(blank)* | ₹2,10,710.750000 | **2.930060%** | CCIL Triparty Repo clearing | **INCLUDED** (Holding #215) |
| **Row 264** | `Others` | *(blank)* | ₹20,403.744396 | 0.283726% | Section header for Row 265 | **EXCLUDED (Header)** (Duplicate of Row 265) |
| **Row 265** | `Cash Margin - Derivatives` | *(blank)* | ₹20,403.744396 | **0.283726%** | Clearing collateral for derivative contracts | **INCLUDED** (Holding #216) |
| **Row 267** | `Net Current Assets` | *(blank)* | -₹10,157.570408 | **-0.141247%** | Accrued operational assets minus liabilities | **INCLUDED** (Holding #217) |
| **Row 268** | `Total Net Assets` | *(blank)* | ₹71,91,346.363989 | 100.000000% | Scheme AUM grand total | **EXCLUDED (Grand Total)** |
| **TOTAL** | **CASH_AND_EQUIVALENTS** | — | **₹2,70,956.633989** | **3.767815%** | **4 Atomic Holdings (Zero Double-Count)** | **PERFECT CLOSURE** |

---

## 5. Recalculation Across the Eight Mutually Exclusive Categories

With Excel Row 267 verified as an atomic holding and Excel Rows 264 and 268 verified as excluded, the entire portfolio of 217 positions recalculates as follows:

| Category Name | Position Count | Total Market Value (₹ Lakhs) | True Category Weight (% of NAV) | Excel Row Ranges | Audit Verification |
|---|:---:|:---:|:---:|:---:|:---:|
| **`EQUITY`** | **103** | ₹51,31,401.910000 | **71.355232%** | Rows 13–114, 117 | Exactly 102 Listed Equities + 1 CCD |
| **`REIT_INVIT`** | **7** | ₹2,86,095.570000 | **3.978331%** | Rows 7–10, 255–257 | Exactly 4 REITs + 3 InvITs |
| **`SOVEREIGN_DEBT`** | **40** | ₹6,58,907.860000 | **9.162510%** | Rows 126–129, 130–165 | Exactly 7 G-Secs + 33 SDLs |
| **`CORPORATE_DEBT`** | **46** | ₹6,17,393.570000 | **8.585229%** | Rows 168–213 | Exactly 46 NCDs / Bonds |
| **`SECURITIZED_DEBT`** | **4** | ₹50,617.230000 | **0.703863%** | Rows 220–223 | Exactly 4 PTC Tranches (AL1 & AL2) |
| **`MONEY_MARKET`** | **13** | ₹1,75,973.590000 | **2.447019%** | Rows 234–236, 241–250 | Exactly 3 CDs + 10 T-Bills |
| **`CASH_AND_EQUIVALENTS`**| **4** | ₹2,70,956.633989 | **3.767815%** | Rows 252, 262, 265, 267 | Exactly 4 Atomic Positions (Repo, TREPS, Margin, NCA) |
| **`OTHER`** | **0** | ₹0.000000 | **0.000000%** | — | Zero unclassified items |
| **GRAND TOTAL** | **217** | **₹71,91,346.363989** | **100.000000%** | **Rows 7 to 267** | **100.000000% STATUTORY RECONCILIATION** |

### Mathematical Invariants Verification:
1. **Total Amount Matches Disclosed Net Assets**:
   $$\sum \text{Market Value} = \text{₹}71,91,346.36398879\text{ Lakhs}$$
   $$\text{Target Net Assets (Row 268)} = \text{₹}71,91,346.36398879\text{ Lakhs}$$
   $$\text{Variance} = \mathbf{0.000000000000\text{ Lakhs}}$$
2. **Total Portfolio Weight Equals 100%**:
   $$\sum \text{Category Weights} = \mathbf{100.000000000000\%} \quad (\text{Variance: } 0.000000\%)$$
3. **No Double-Counting**:
   - Header Row 264 (`Others`) is excluded.
   - Grand Total Row 268 (`Total Net Assets`) is excluded.
   - Every one of the 217 positions is counted exactly once.
4. **Negative Net Current Assets Handled Correctly**:
   - Accrued net operational liability (-₹10,157.57 Lakhs / -0.141247%) is correctly subtracted.
5. **Derivative Gross Notional Values Excluded**:
   - Gross notional IRS (₹2,250.00 Cr in Rows 270–291) and futures (₹2,718.96 Cr in Rows 297–307) are confirmed as off-balance-sheet memorandum items below Row 268 and excluded from Net Assets. Only real cash margin collateral (Row 265: ₹20,403.74 Lakhs / 0.28%) is included in AUM.

---

## 6. Audit Verification Matrix & Sign-Off

| Requirement | Specification | Outcome | Status |
|---|---|---|:---:|
| **Row 267 Inspected in Official Workbook** | Check B267, G267, H267 | B267="Net Current Assets", G267=-10157.57 L, H267=-0.14% | **PASS** |
| **Row 267 Meaning Established** | Holding vs Subtotal vs Total | Confirmed as Atomic Holding #217 (`CASH_AND_EQUIVALENTS`) | **PASS** |
| **Row 268 Meaning Established** | Check B268, G268, H268 | B268="Total Net Assets", G268=7191346.36 L, H268=100.00% | **PASS** |
| **Prior Conflict Resolved** | Task 24C-1A vs 24C-1B | 0-based array index 267 vs 1-based Excel Row 267/268 clarified | **PASS** |
| **Cash Rows Individual Audit** | Rows 252, 262, 264, 265, 267 | 4 atomic holdings included; Row 264 header excluded | **PASS** |
| **8 Mutually Exclusive Categories** | Recalculate from source values | Exactly 217 positions; 100.000000% weight; 0 duplicates | **PASS** |
| **AUM Reconciliation** | Match disclosed Net Assets | ₹71,91,346.36 Lakhs with 0.000000 L variance | **PASS** |
| **Derivative Notional Excluded** | Confirm gross notional omitted | Only cash margin (Row 265) included; notional excluded | **PASS** |
| **Safety Invariants** | Zero DB writes, read-only | Zero SQL mutations, zero ingestion, zero mock data | **PASS** |

**FINAL AUDIT VERDICT**: **PASS**
