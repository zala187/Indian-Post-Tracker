# PROMPT 7F — SOURCE REGISTRY & ADAPTER FORENSIC VERIFICATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Components Audited:**  
1. `backend/src/scraper/sourceRegistry.js`  
2. `backend/src/scraper/adapters/BarodaAdapter.js`  
3. Physical workbook on disk: `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`  
**Execution Type:** READ-ONLY CODE & FILESYSTEM AUDIT  
**Audit Timestamp:** 2026-11-19T14:49:15+05:30  
**Verification Status:** VERIFIED WITH SOURCE LIMITATION ACKNOWLEDGED  

---

## 1. Executive Summary

This report independently verifies the configuration of the source registry and scraper adapter for Baroda BNP Paribas Mutual Fund disclosures following the Prompt 7E provenance update.

The implementation resolves the naming ambiguity at the software layer through canonical mapping while strictly preserving backward compatibility, filesystem immutability, and authentic source classification.

---

## 2. Physical File & Cryptographic Verification

The underlying workbook was inspected on the filesystem:
- **Absolute File Path:** `c:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\backend\data\verified-disclosures\69_baroda_bnpparibas_2024_09.xls`
- **File Existence:** Verified (present on disk)
- **File Size:** `17,865,179` bytes
- **Computed SHA-256 Checksum:** `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
- **Filesystem Action:** No file was renamed, symlinked, copied, or modified. The original filename and directory structure remain intact.

---

## 3. Source Registry (`sourceRegistry.js`) Inspection

### 3.1 AMC-Level Statutory Configuration
In `AMC_STATUTORY_REGISTRY['baroda-bnp-paribas-mf']`:
```javascript
'baroda-bnp-paribas-mf': {
  code: 'baroda-bnp-paribas-mf',
  name: 'Baroda BNP Paribas Asset Management India Pvt. Ltd.',
  portalUrl: 'https://www.barodabnpparibasmf.com',
  disclosureUrl: 'https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures',
  format: 'xls',
  status: 'ACTIVE_DISCLOSURE',
  primaryFileName: '69_baroda_bnpparibas_2024_09.xls',
  canonicalReportingIdentity: '69_baroda_bnpparibas_2026_09.xls',
  sha256: '831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2',
  defaultReportingDate: '2026-09-30',
  companionPdfUrl: 'https://www.barodabnpparibasmf.in/assets/download_documents/Performance_of_Schemes-Sept_2026.pdf',
  sourceOriginClassification: 'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED',
}
```

### 3.2 Scheme-Level Verified Source Entries
Schemes `153536`, `153552`, and `153171` in `VERIFIED_SOURCES`:
- **Scheme 153536 (Income Plus Arbitrage FoF):**
  - `fileName`: `'69_baroda_bnpparibas_2024_09.xls'` (physical file compatibility preserved)
  - `canonicalReportingIdentity`: `'69_baroda_bnpparibas_2026_09.xls'`
  - `sheetName`: `'T0ME43'`
  - `defaultPortfolioMonth`: `'2026-09-30'`
  - `sourceOriginClassification`: `'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED'`
- **Scheme 153552 (Multi Asset Active FoF):**
  - `fileName`: `'69_baroda_bnpparibas_2024_09.xls'`
  - `canonicalReportingIdentity`: `'69_baroda_bnpparibas_2026_09.xls'`
  - `sheetName`: `'T0ME44'`
  - `defaultPortfolioMonth`: `'2026-09-30'`
  - `sourceOriginClassification`: `'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED'`
- **Scheme 153171 (Children's Fund):**
  - `fileName`: `'69_baroda_bnpparibas_2024_09.xls'`
  - `canonicalReportingIdentity`: `'69_baroda_bnpparibas_2026_09.xls'`
  - `sheetName`: `'T0ME41'`
  - `defaultPortfolioMonth`: `'2026-09-30'`
  - `sourceOriginClassification`: `'CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED'`

---

## 4. Baroda Adapter (`BarodaAdapter.js`) Inspection

Inspection of `backend/src/scraper/adapters/BarodaAdapter.js` confirms:
1. **Constructor Inheritance:**
   - Inherits `primaryFileName: '69_baroda_bnpparibas_2024_09.xls'`.
   - Inherits `canonicalReportingIdentity: '69_baroda_bnpparibas_2026_09.xls'`.
   - Inherits `sha256: '831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2'`.
   - Inherits `defaultReportingDate: '2026-09-30'`.
   - Classifies source as `CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED`.
2. **Worksheet Discovery:**
   - Retains dynamic `Index` worksheet reading to resolve short-code worksheets (`T0ME43`, `T0ME44`, `T0ME41`) to scheme names.
3. **Execution Safety:**
   - Legacy scraper invocations continue to find and load `69_baroda_bnpparibas_2024_09.xls` without runtime errors or broken paths.

---

## 5. Source Origin Limitation Disclosure

> [!IMPORTANT]
> In strict accordance with prompt instructions, this audit **does NOT claim that the official source origin is fully proven**.
> 
> - **Financial Content:** Verified authentic against the official companion PDF disclosure (`Performance_of_Schemes-Sept_2026.pdf`).
> - **Source Origin:** Classified strictly as `CONTENT_VERIFIED_SOURCE_ORIGIN_LIMITED` because direct HTTP download logs or server headers from the AMC web server at download time were not retained in the repository.
> 
> The system accurately reflects this limitation in both code registries and database audit logs.
