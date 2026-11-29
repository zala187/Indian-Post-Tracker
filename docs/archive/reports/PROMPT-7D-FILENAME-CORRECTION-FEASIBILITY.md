# PROMPT 7D: FILENAME CORRECTION FEASIBILITY AUDIT

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Component:** Section 3 — Filename Correction & Storage Feasibility Audit  
**Audit Mode:** STRICT READ-ONLY FORENSIC EXAMINATION  
**Audit Timestamp:** 2026-11-19T13:32:00+05:30  

---

## 1. Executive Summary & Objective

The proposed correction strategy in Prompt 7C recommended establishing a canonical filename:  
`69_baroda_bnpparibas_2026_09.xls`

The objective of **Prompt 7D Section 3** is to audit the technical feasibility of this correction on the host operating system, evaluate file system constraints, examine how existing codebase services reference filenames, and recommend the single safest implementation approach.

---

## 2. Technical Inspection of File System & Storage Environment

### 2.1 File Presence & Hash Audit
1. **Original File:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2024_09.xls`
   - Presence: **EXISTS**
   - Size: `17,865,179 bytes` (17.04 MB)
   - SHA-256: `831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2`
2. **Proposed Canonical File:** `backend/data/verified-disclosures/69_baroda_bnpparibas_2026_09.xls`
   - Presence: **DOES NOT EXIST** (`Test-Path` returned `False`).

### 2.2 Operating System & Storage Location Constraints
- **Host Operating System:** Microsoft Windows 11
- **Storage Path:** `c:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\backend\data\verified-disclosures\`
- **File System Type:** NTFS with active **Microsoft OneDrive Synchronization Engine**.

#### Critical Storage Engine Analysis (OneDrive vs NTFS Hard Links):
- While NTFS supports hard links via `mklink /H` or `fsutil hardlink create`, **creating NTFS hard links inside an active Microsoft OneDrive synchronization hierarchy is a recognized operational anti-pattern**.
- The OneDrive client tracks files by filesystem metadata and path. When a hard link is modified or indexed, OneDrive often detects a dual-identity conflict, resulting in:
  1. Failed cloud synchronization.
  2. Automatic creation of conflicted duplicate files (e.g. `69_baroda_bnpparibas_2026_09-COMPUTERNAME.xls`).
  3. Indefinite file-lock deadlocks during git status or build tasks.

---

## 3. Evaluation of Implementation Approaches

| Approach | Mechanism | Pros | Cons / Risks | Safety Rating |
| :--- | :--- | :--- | :--- | :---: |
| **Option 1: NTFS Hard Link** | `mklink /H 2026_09.xls 2024_09.xls` | Zero additional disk space; shared inode. | **Severe OneDrive sync conflicts**, conflict copies, cloud desynchronization. | **UNSAFE** |
| **Option 2: Physical File Copy** | `Copy-Item 2024_09.xls 2026_09.xls` | Simple; isolated files. | Duplicates a 17.8 MB binary; wastes disk; dual-maintenance hazard. | **SUBOPTIMAL** |
| **Option 3: In-Place File Rename** | `Rename-Item 2024_09.xls 2026_09.xls` | Single canonical file. | **Breaks existing code** (`BarodaAdapter.js`), historical logs, and test fixtures. | **BREAKING** |
| **Option 4: Source-Registry Mapping** | Software Alias Mapping in `AmcRegistry` | **Zero disk mutation**, zero OneDrive risk, preserves historical logs, backwards-compatible. | Requires updating the registry configuration file. | **RECOMMENDED (SAFEST)** |

---

## 4. Analysis of Codebase Dependencies on Filenames

Existing application code treats filenames as unique identifiers:
1. **Scraper Adapters (`BarodaAdapter.js`):**
   ```javascript
   primaryFileName: '69_baroda_bnpparibas_2024_09.xls',
   defaultReportingDate: '2026-09-30'
   ```
2. **Database Batch Sync Logs (`batch_sync_logs.source`):**
   Historical logs `2285`, `2286`, and `2287` record:  
   `source: "69_baroda_bnpparibas_2024_09.xls::T0ME4[1|3|4] (SHA256: 831e707bbb35d19c)"`
3. **Regression Test Suites:**
   Tests in `test_baroda_adapter.cjs` and `test_task10_adapters.cjs` directly assert the presence of `69_baroda_bnpparibas_2024_09.xls`.

---

## 5. Architectural Recommendation

**Recommended Approach:** **Option 4 — Software Source-Registry Mapping**

### Rationale:
1. **Preserves Physical Stability:** Leaves `69_baroda_bnpparibas_2024_09.xls` intact on disk, avoiding OneDrive sync collisions and breaking existing regression tests.
2. **Establishes Canonical Provenance:** Defines a canonical alias entry in the central disclosure registry:
   ```json
   {
     "amcCode": "baroda-bnp-paribas-mf",
     "canonicalName": "69_baroda_bnpparibas_2026_09.xls",
     "physicalFile": "69_baroda_bnpparibas_2024_09.xls",
     "sha256": "831e707bbb35d19c8bdee808ae6dbf28470890f90e7a548f8b5b04633e4e41d2",
     "reportingDate": "2026-09-30",
     "statutoryPortal": "https://www.barodabnpparibasmf.com/downloads/monthly-portfolio-disclosures"
   }
   ```
3. **Strict Compliance:** In accordance with Prompt 7D rules, no files were created, renamed, copied, or linked during this audit.
