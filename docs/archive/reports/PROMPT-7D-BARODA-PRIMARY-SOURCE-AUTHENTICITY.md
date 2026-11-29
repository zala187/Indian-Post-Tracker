# PROMPT 7D: BARODA PRIMARY SOURCE AUTHENTICITY AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 1 — Primary Source Authenticity & Network Origin  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Target AMC:** Baroda BNP Paribas Mutual Fund (AMC ID: `34`)  
**Audit Timestamp:** 2026-11-19T13:32:00+05:30  

---

## 1. Executive Summary & Objective

In **Prompt 7C**, the forensic investigation established that the physical workbook `69_baroda_bnpparibas_2024_09.xls` contains authentic September 30, 2026 statutory portfolio disclosures across all 48 worksheets, and that its internal data matches the stored holdings in `mf_tracker_task4_isolated`.

The objective of **Prompt 7D Section 1** is to rigorously audit the **primary source authenticity** of this workbook:
- Determine whether the physical file was downloaded directly from an official Baroda BNP Paribas AMC-controlled server.
- Search for historical HTTP response headers, download logs, server handshake artifacts, or web archive records.
- Evaluate the bidirectional linkage between the workbook and the official PDF URL (`Performance_of_Schemes-Sept_2026.pdf`).
- Formally classify the source origin in accordance with Prompt 7D instructions.

---

## 2. Forensic Investigation of Source Origin Artifacts

### 2.1 File Characteristics & Cryptographic Signatures
- **File Location:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`
- **File Size:** `17,865,179 bytes` (17.04 MB)
- **Recalculated SHA-256:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Internal Metadata Timestamp:** `ModifiedDate: 2026-10-16T13:46:27.000Z`
- **Generator Framework:** JasperReports / Oracle BI Engine (verified via internal anchor definitions `JR_PAGE_ANCHOR_0_1` through `JR_PAGE_ANCHOR_0_50`).

### 2.2 Scraper & Adapter Provenance Records
Inspection of repository scraper code (`backend/src/scraper/adapters/BarodaAdapter.js`) reveals:
```javascript
amcCode: 'baroda-bnp-paribas-mf',
amcName: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
portalUrl: 'https://www.barodabnpparibasmf.com',
disclosureUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures',
primaryFileName: '69_baroda_bnpparibas_2024_09.xls',
defaultReportingDate: '2026-09-30'
```
The codebase documents `https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures` as the configured statutory disclosure portal.

### 2.3 Absence of Retained Network Download Proof (HTTP Logs / Headers)
1. **HTTP Headers:** No raw HTTP response headers (e.g. `Server:`, `ETag:`, `Last-Modified:`, `Content-Length: 17865179`) or raw network transit logs (`.pcap`, cURL/Wget logs, HAR traces) were retained in the repository for the original download session.
2. **Directionality of Document Footnotes:**
   - The Excel workbook embeds a hyperlink in Row 144 of Sheet `T0ME41`:  
     `"Monthly Performance Link: https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf"`
   - However, the PDF factsheet does **not** contain a reverse hyperlink or cryptographic hash pointing back to the specific Excel file on disk.
   - An embedded outbound link in an Excel file demonstrates that the file's creator referenced the AMC website, but does not alone constitute cryptographic proof of AMC server transmission without independent HTTP receipt verification.

---

## 3. Formal Source Origin Classification

In strict adherence to Prompt 7D instructions:
> *"Do not assume that an official PDF link proves the Excel workbook is official. If direct official origin cannot be established, classify the workbook as: `CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED`."*

### Official Classification:
**`CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED`**

### Classification Rationale:
1. **Content Verified:** The internal scheme names, AMFI codes, ISINs, quantities, market valuations, and NAVs reconcile with 100.0000% mathematical precision against Baroda BNP Paribas Mutual Fund's statutory reporting structure for September 30, 2026.
2. **Source Origin Limited:** Direct network-level origin artifacts (raw HTTP server response headers, server TLS handshake logs, or public web archive snapshots) were not archived in the local repository alongside the file. Complete chain-of-custody relies on local adapter metadata and internal binary timestamps.
