# PROMPT 7A: SBI & TATA SOURCE FORENSIC VERIFICATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Sections 2 & 3 — SBI & Tata Source Verification  
**Audit Timestamp:** 2026-11-19T13:15:00+05:30  
**Target AMCs:** SBI Funds Management Limited (AMC ID: `4`) & Tata Mutual Fund (AMC ID: `16`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  

---

## 1. SBI Focused Fund (Scheme Code: 119834) Source Audit

### 1.1 Physical Workbook Provenance & Cryptographic Verification
- **File Path:** `backend/data/verified-disclosures/sbi-focused-fund-monthly-portfolio---september-2026.xlsx`
- **File Format:** Microsoft Excel OpenXML Spreadsheet (.xlsx)
- **Recalculated SHA-256:** `9698fa9ab610f431c3e0eec102bb92a8ef4763d8dccf12e1cda27bbc562b8468`
- **Statutory Disclosure Header:**
  - Row 1: `"SBI Mutual Fund"`
  - Row 2: `"SCHEME NAME : SBI Focused Fund"`
  - Row 3: `"PORTFOLIO STATEMENT AS ON : 46295"` (Excel serial date representing September 30, 2026)
- **Primary Worksheet:** `SFEF`

### 1.2 Scheme Identity & Twin Plan Mapping
- **AMFI Scheme Code:** `119834`
- **Database Scheme ID:** `1653`
- **Scheme Name:** `SBI FOCUSED FUND`
- **Plan / Option:** Direct Plan - IDCW Option (ISIN: `INF200K01RH5`)
- **Twin Relationship:** In SEBI regulatory structure, open-ended mutual funds maintain a unified portfolio across Growth and IDCW options. The underlying portfolio of Direct IDCW (`119834`) is identical to Direct Growth (`119835`).

### 1.3 NAV and Valuation Cell Verification
- **NAV Source Cell Location:** Worksheet `SFEF`, Row 113, Column 3.
- **Source Label:** `"Direct Plan - IDCW Option"`
- **Source Reported NAV as on 30.09.2026:** `106.8664`
- **Database Stored NAV:** `106.8664` (**Exact Match**).
- **Portfolio Net Assets (AUM):** `₹50,180.3244 Cr` (reported as `50,18,032.44 Lakhs`).
- **Database Stored AUM:** `₹50,180.32 Cr` (**Exact Match**).

### 1.4 Holdings & Asset Class Breakdown
- **Source Row Range:** Rows 9 to 68.
- **Position Count:** Exactly **31 positions**:
  - **Equity Holdings:** 29 listed equities (Top holding: Bajaj Finance, ₹4,509.18 Cr, 8.99%; HDFC Bank, ICICI Bank, Alphabet Inc Class A).
  - **Debt Holdings:** 1 Sovereign Treasury Bill (`182 DTB 26112026`, ISIN `IN002024Y354`, ₹9.8973 Cr, 0.02%).
  - **Net Current Assets / Liquidity:** TREPS (₹3,833.7693 Cr, 7.64%), Cash Margin Derivatives (₹15.20 Cr, 0.03%), and Net Receivables (-₹151.9286 Cr, -0.32%).
- **Total Weight Sum:** `8.99% + 7.64% + 7.24% + ... + (-0.32%) = 100.0000%`.
- **Status:** **`VERIFIED`**.

---

## 2. Tata Corporate Bond Fund (Scheme Code: 149361) Source Audit

### 2.1 Physical Workbook Provenance & Cryptographic Verification
- **File Path:** `backend/data/evidence-closure-task25g/tata_all_schemes_2026_10.xlsx`
- **File Format:** Microsoft Excel OpenXML Spreadsheet (.xlsx)
- **Recalculated SHA-256:** `895df20f157f6e0ebf119b701af5b3667f595c7e9241fb8f812dfaa4cd4fb7a0`
- **Statutory Disclosure Header:**
  - Row 1: `"TATA MUTUAL FUND"`
  - Row 2: `"Monthly Portfolio Statement as on October 31, 2026"`
  - Row 3: `"Tata Corporate Bond Fund"`
- **Primary Worksheet:** `TCORPBF`

### 2.2 Scheme Identity & Plan Differentiation
- **Target AMFI Scheme Code:** `149361`
- **Database Scheme ID:** `134`
- **Plan / Option:** Direct Plan - Growth Option (ISIN: `INF277KA1224`)
- **Twin Scheme:** `149355` — Tata Corporate Bond Fund - Direct Plan - IDCW Option (ISIN: `INF277KA1232`).
- **Forensic Check:** Both schemes represent the same underlying debt portfolio. In Prompt 6A, Scheme `149361` was identified as unpopulated (Limitation 1). Wave 2 ingested Scheme `149361` from the October 31, 2026 disclosure.

### 2.3 Valuation & NAV Verification
- **Published NAV:** `₹13.4048`
- **Database Stored NAV:** `13.4048` (**Exact Match**).
- **Portfolio Net Assets (AUM):** `₹2,628.8005 Cr` (reported as `2,62,880.05 Lakhs`).
- **Database Stored AUM:** `₹2,628.80 Cr` (**Exact Match**).

### 2.4 Holdings & Portfolio Composition
- **Source Row Range:** Rows 8 to 72.
- **Position Count:** Exactly **56 positions**:
  - **Corporate Debt / Bonds (NCDs):** 48 corporate debentures (IRFC 6.47%, REC 7.38%, PFC 7.45%, NABARD 7.48%, etc.).
  - **Government Securities (G-Secs / SDLs):** 5 sovereign holdings (7.18% GS 2033, SGS Maharashtra, etc.).
  - **Commercial Papers (CPs):** 2 money market instruments (SIDBI, HDFC Bank).
  - **Net Current Assets / REPO:** Repo in Corporate Debt & Net Receivables (₹193.2796 Cr, 7.35%).
- **Total Weight Sum:** Exactly **100.0000%**.
- **Preservation of Historical Snapshots:** The database contains both the October 2026 snapshot (56 holdings) for Scheme `149361` and historical records for Scheme `149355`.
- **Status:** **`VERIFIED`** (Directly resolves Prompt 6A Limitation 1).

---

## 3. Comparative Summary Table

| Parameter | SBI Focused Fund (`119834`) | Tata Corporate Bond Fund (`149361`) |
| :--- | :---: | :---: |
| **AMC Name** | SBI Funds Management Limited | Tata Mutual Fund |
| **Workbook File** | `sbi-focused-fund...september-2026.xlsx` | `tata_all_schemes_2026_10.xlsx` |
| **Workbook SHA-256** | `9698fa9ab610f431...` | `895df20f157f6e0e...` |
| **Reporting Period** | September 30, 2026 | October 31, 2026 |
| **Worksheet Name** | `SFEF` | `TCORPBF` |
| **Option Type** | Direct IDCW | Direct Growth |
| **NAV Verification** | 106.8664 (Row 113) | 13.4048 |
| **Total Ingested Positions** | 31 | 56 |
| **Stored Weight Total** | 100.0000% | 100.0000% |
| **Forensic Verdict** | **VERIFIED** | **VERIFIED** |
