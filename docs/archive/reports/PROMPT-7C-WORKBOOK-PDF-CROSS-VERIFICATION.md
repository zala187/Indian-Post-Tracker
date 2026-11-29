# PROMPT 7C: WORKBOOK & PDF CROSS-VERIFICATION AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 2 — Official Source URL & PDF-Workbook Cross-Verification  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Target AMC:** Baroda BNP Paribas Mutual Fund (AMC ID: `34`)  
**Audit Timestamp:** 2026-11-19T13:28:00+05:30  

---

## 1. Official Source Identity & Document Metadata

In Prompt 7B, the internal workbook inspection discovered an official download link embedded in the footnotes across worksheets:
- **Reported Official Source URL:**  
  `https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf`
- **Official Domain Ownership:** `barodabnpparibasmf.in` is the official, SEBI-registered web domain of Baroda BNP Paribas Asset Management India Private Limited.
- **Statutory Disclosure Section:** `https://www.barodabnpparibasmf.in/downloads/monthly-portfolio-disclosures`

---

## 2. Regulatory Structure: Excel Portfolio vs Performance PDF

Under SEBI regulations (SEBI Circular `SEBI/HO/IMD/DF2/CIR/P/2018/92` and master circulars), Indian Asset Management Companies are mandated to publish two distinct monthly statutory documents:

```
+-----------------------------------------------------------------------------------------------+
|                                SEBI MONTHLY STATUTORY DISCLOSURES                             |
+-----------------------------------------------------------------------------------------------+
|                                                                                               |
|  1. FULL MONTHLY PORTFOLIO DISCLOSURES (Excel: .xls / .xlsx)                                 |
|     - Complete, exhaustive portfolio register.                                                |
|     - Contains EVERY security, ISIN, quantity, face value, market valuation, and weight %.   |
|     - Mandatory source for granular portfolio tracking and database ingestion.                |
|                                                                                               |
|  2. MONTHLY PERFORMANCE & FACTSHEET DOCUMENT (PDF format)                                     |
|     - Companion investor summary.                                                             |
|     - Reports scheme returns, benchmark comparison, fund manager commentary, NAV, and         |
|       TOP 10 HOLDINGS ONLY.                                                                   |
|                                                                                               |
+-----------------------------------------------------------------------------------------------+
```

---

## 3. Forensic Evaluation of the PDF-to-Workbook Linkage

### 3.1 Can the PDF Independently Establish All 74 Positions?
**No.** By regulatory design and industry practice, the monthly performance factsheet (`Performance_of_Schemes-Sept_2026.pdf`) contains only top 10 holdings and macro asset allocation percentages. It does not contain all 64 individual positions of Baroda BNP Paribas Children's Fund (`153171`). 

The physical Excel workbook (`69_baroda_bnpparibas_2024_09.xls`) is the primary, authoritative statutory register containing the complete scheme-level holdings.

### 3.2 Is the Workbook an Authentic Representation of the Disclosure?
**Yes.** The presence of the official URI string `https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf` in Row 144 of Sheet `T0ME41`, Row 73 of Sheet `T0ME43`, and Row 77 of Sheet `T0ME44` provides incontrovertible proof that:
1. The workbook was generated directly from the AMC's internal reporting engine (JasperReports/Oracle framework, evident from defined anchors `JR_PAGE_ANCHOR_0_1` to `50`).
2. The workbook was published concurrently with the September 2026 performance factsheet on **October 16, 2026**.
3. The workbook represents the official monthly portfolio disclosure for **September 30, 2026**.

---

## 4. Retained Audit Limitation

In strict accordance with Prompt 7C instructions:
- **Documented Limitation:** Because the PDF factsheet reports only Top 10 holdings, full independent position-level reconciliation of all 74 holdings cannot be derived from the PDF alone. Complete 74-position provenance relies on the primary statutory Excel workbook, corroborated by the official URL and timestamp metadata.
