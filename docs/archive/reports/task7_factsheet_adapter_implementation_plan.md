# TASK 7 — REQ-20 FACTSHEET ADAPTER IMPLEMENTATION PLAN

**Project**: India-Mutual-Fund-Tracker-V2  
**Target Specification**: `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (Page 2, REQ-20)  
**Target Production Database**: `mf_tracker` (PostgreSQL 18.6 on `localhost:5432`)  
**Document Status**: **ARCHITECTURAL IMPLEMENTATION PLAN ONLY (Zero Code / Zero Database Writes)**  
**Planning Timestamp**: 2026-11-17T11:40:00+05:30  
**Pilot Cohort**: 10 Portfolio-Verified Schemes Across 10 Distinct AMCs  

---

## 1. Executive Summary & Objective

The objective of **TASK 7** is to formulate a comprehensive, forensically safe engineering implementation plan for extracting missing **Fund Manager** and **Exit Load** metadata from authentic official Asset Management Company (AMC) documents to satisfy **REQ-20** (Screen 2: Fund Details metadata completeness).

### Guiding Principles:
1. **Zero Fabrication**: Under no circumstances will fallback heuristics, placeholder strings, or synthetic financial figures be introduced. If evidence is ambiguous, the field **must remain `NULL`**.
2. **Strict Provenance Tracking**: Every ingested data point must be accompanied by its source URL, document publication date, effective date, physical SHA-256 hash, PDF page reference, and raw verbatim text excerpt.
3. **Staging Before Production**: All extracted data will land in an isolated staging table (`metadata_staging_records`). Production `mutual_funds` records will never be modified without explicit human verification and approval.
4. **No Premature Statutory Claims**: Official Scheme Information Documents (SIDs) and controlling statutory addenda form the primary legal standard. Where only secondary operational evidence is available (such as Nippon's Product Note), it will be strictly segregated with statutory cross-referencing marked pending.

---

## 2. Pilot Scope & Scheme Inventory

The implementation plan is restricted strictly to the **10 pilot schemes** evaluated in Tasks 6, 6A, 6B, and 6C. No new schemes will be introduced during this phase.

```
================================================================================================================================================================================================
                                                                    TASK 7 PILOT SCHEME INVENTORY & BASELINE
================================================================================================================================================================================================
#   AMC Code                 AMFI    Scheme Name                    Category                           Plan     Option   Primary Source Document / Controlling Addendum     Status
------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
1   tata-mf                  119421  Tata Money Market Fund         Debt - Money Market Fund           Direct   IDCW     Scheme Information Document (Dec 2025)             VERIFIED (SID)
2   baroda-bnp-paribas-mf    148475  Baroda BNP Paribas L&M Cap     Equity - Large & Mid Cap Fund      Direct   IDCW     Scheme Information Document (Sep 2025)             VERIFIED (SID)
3   dsp-mf                   103349  DSP Liquid Fund                Debt - Liquid Fund                 Regular  IDCW     Scheme Information Document (Nov 2024 / 2026)      VERIFIED (SID)
4   quantum-mf               103491  Quantum Value Fund             Equity - Value Fund                Direct   IDCW     Scheme Information Document (Oct 2025)             VERIFIED (SID)
5   samco-mf                 151753  Samco Active Momentum Fund     Equity - Thematic Fund             Direct   Growth   KIM (Sep 2026) + Notice-cum-Addendum 49/2026       VERIFIED (Addendum 49)
6   helios-mf                152137  Helios Flexi Cap Fund          Equity - Flexi Cap Fund            Regular  IDCW     Scheme Information Document (May 2024 / 2026)      VERIFIED (SID)
7   zerodha-case-mf          152327  Zerodha CASE 1D Liq ETF        Exchange Traded Funds (ETFs)       Direct   Growth   Scheme Information Document (Jan 2025)             VERIFIED (SID)
8   capitalmind-mf           153739  Capitalmind Flexi Cap Fund     Equity - Flexi Cap Fund            Regular  Growth   Scheme Information Document (Apr 2026)             VERIFIED (SID)
9   monarch-mf               154705  Monarch Overnight Fund         Debt - Overnight Fund              Direct   IDCW     Scheme Information Document (Sep 2026)             VERIFIED (SID)
10  nippon-mf                109472  Nippon India Corp Bond Fund    Debt - Corporate Bond Fund         Regular  IDCW     Product Note (Jun 2026 / Secondary Operational)    PARTIALLY VERIFIED
================================================================================================================================================================================================
```

---

## 3. Modular Adapter Architecture

To prevent fragile monolithic scrapers from corrupting data across disparate AMC layouts, a modular adapter pattern will be implemented under `backend/src/services/adapters/factsheet/`.

```mermaid
flowchart TD
    subgraph Discovery ["1. Source Discovery & Fetch"]
        A[AMC Portal Webhook / Cron] --> B{AMC Adapter}
        B -->|Fetch URL| C[HTTP Request with Custom Headers]
        C -->|Validate| D[SHA-256 Hash & File Size Verification]
    end

    subgraph Extraction ["2. Deterministic Extraction Engine"]
        D --> E[PDF Vector Text Stream Decompressor]
        E --> F[CMap / Glyph Translation Table]
        F --> G[Section & Header Boundary Detector]
        G --> H[Verbatim Text Extractor]
    end

    subgraph Addenda ["3. Statutory Addenda Precedence Engine"]
        H --> I{Addenda Active?}
        I -->|Yes| J[Apply Controlling Addendum Override]
        I -->|No| K[Preserve Base Offer Document Terms]
    end

    subgraph Staging ["4. Air-Gapped Staging & Approval"]
        J --> L[Insert into metadata_staging_records]
        K --> L
        L --> M{Automated Quality Gates}
        M -->|Pass| N[PENDING_HUMAN_APPROVAL]
        M -->|Fail/Ambiguous| O[QUARANTINED / REVIEW_REQUIRED]
        N -->|Human Admin Review| P[CLI / Admin Token Approval]
        P --> Q[Atomic Safe Update into mutual_funds]
    end
```

### Common Adapter Interface (`IFactsheetAdapter`)
Every adapter must implement the strict TypeScript/JavaScript interface:

```typescript
interface FactsheetExtractionResult {
  schemeCode: string;
  fundManager: string;
  exitLoad: string;
  sourceUrl: string;
  documentType: 'SID' | 'KIM' | 'ADDENDUM' | 'FACTSHEET' | 'PRODUCT_NOTE';
  documentDate: Date;
  effectiveDate: Date;
  sha256: string;
  managerPage: number;
  exitLoadPage: number;
  rawManagerText: string;
  rawExitLoadText: string;
  isAddendumOverride: boolean;
  controllingAddendumRef?: string;
  confidenceScore: number; // Must be 1.0 for automatic staging; < 1.0 triggers quarantine
}

interface IFactsheetAdapter {
  amcCode: string;
  discoverDocumentUrl(schemeCode: string): Promise<string>;
  validateDocument(buffer: Buffer): Promise<boolean>;
  extractMetadata(buffer: Buffer, schemeCode: string): Promise<FactsheetExtractionResult>;
  checkAddendaPrecedence(schemeCode: string, baseResult: FactsheetExtractionResult): Promise<FactsheetExtractionResult>;
}
```

---

## 4. AMC-Specific Adapter Specifications

### 1. `TataFactsheetAdapter` (`tata-mf`)
- **Official Source Discovery**: Programmatically monitors `https://www.tatamutualfund.com/statutory-disclosures/offer-documents`.
- **Validation**: Requires standard PDF header `%PDF-1.x`. Verified SHA-256 baseline: `d3e1340a912626b6548436debd8247991264fa9e60967491b03cbf2ffc3ebd5b`.
- **Font & Text Layer**: Uses 2-byte CIDFont glyph encoding. Must inflate `/FlateDecode` streams and resolve character mappings through uncompressed `/ToUnicode` CMaps (Object 10 / Object 18).
- **Scheme Matching**: Matches `Tata Money Market Fund` across Direct and Regular plans.
- **Fund Manager Extraction**: Locates Section `E. WHO MANAGES THE SCHEME ?` (Page 17). Parses tabular column: `Amit Somani (managing since 16.10.2013)`. Discards CAMS ISC branch address list to avoid false positives.
- **Exit Load Extraction**: Locates Section `D. LOAD STRUCTURE` (Page 21). Extracts: `Exit Load (For SIP & Non-SIP Transactions): NIL`.
- **Addenda Check**: Money Market debt funds have permanent Nil exit load under SEBI regulations; verifies no active restructuring addendum exists.

### 2. `BarodaFactsheetAdapter` (`baroda-bnp-paribas-mf`)
- **Official Source Discovery**: Resolves downloads from `https://www.barodabnpparibasmf.in/downloads/offer-documents`.
- **Validation**: Verified SHA-256 baseline: `4566d17439d9da44f70eb892c480749ef151995c3ca26acf215ea93f322580cf` (Size: 1,920,458 bytes).
- **Scheme Matching**: Matches AMFI `148475` (`Baroda BNP Paribas Large and Mid Cap fund`).
- **Fund Manager Extraction**: Locates Section `Key Personnel — Fund Managers of the Scheme` (Page 52). Captures co-managers: `Mr. Sanjay Chawla (Managing since September 4, 2020), Mr. Kirtan Mehta (Managing since January 1, 2025)`.
- **Exit Load Extraction (Complex Conditional Gate)**:
  - Locates Section `Fees and Expenses — Load Structure` (Page 64).
  - Evaluates conditional exemption: Must distinguish the **10% free unit exemption** from the **1.00% penalty fee**.
  - Target Extracted Rule: `1.00% for redemptions exceeding 10% of units within 365 days; Nil after 365 days`.
- **Failure Handling**: Any regex returning "10%" as the exit fee is automatically rejected by the sanity validator.

### 3. `DspFactsheetAdapter` (`dsp-mf`)
- **Official Source Discovery**: Scrapes active document slug from `https://www.dspim.com/mandatory-disclosures/portfolio-disclosures`.
- **Validation**: Verified SHA-256 baseline: `408ddd7b9b3b6bfb944540d44fed3f92c9687efdc37b0f5113cd6040058e762a` (Size: 2,152,479 bytes).
- **Scheme Matching**: Handles title alias between statutory title (`DSP Liquidity Fund`) and AMFI feed (`DSP Liquid Fund`, AMFI `103349`).
- **Fund Manager Extraction**: Locates Section `Key Personnel — Fund Managers` (Page 44). Extracts: `Mr. Karan Mundhra, Ms. Shalini Vasanta, Mr. Kunal Khudania`.
- **Exit Load Extraction (Matrix Gate)**:
  - Locates Section `Fees and Expenses — C. Load Structure` (Page 58).
  - Captures SEBI 7-day graded declining schedule:  
    `Day 1: 0.0070% | Day 2: 0.0065% | Day 3: 0.0060% | Day 4: 0.0055% | Day 5: 0.0050% | Day 6: 0.0045% | Day 7 onwards: Nil`.
- **Storage Strategy**: Formats the 7-day schedule into a structured textual matrix string; prevents flattening into a single decimal.

### 4. `QuantumFactsheetAdapter` (`quantum-mf`)
- **Official Source Discovery**: Direct regulatory repository `https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102`.
- **Validation**: Verified SHA-256 baseline: `06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75`.
- **Scheme Matching**: AMFI `103491`. Handles historical alias `Quantum Long Term Equity Value Fund` mapped to `Quantum Value Fund`.
- **Fund Manager Extraction**: Locates Section `Key Personnel — Management of the Scheme` (Page 39). Extracts: `Mr. Christy Mathai, Mr. George Thomas`.
- **Exit Load Extraction (Multi-Year Tiered Gate)**:
  - Locates Section `Fees and Expenses — Load Structure` (Page 55).
  - Captures 2-year tiered schedule with 10% carve-out:  
    `10% exempt within 730 days; 2.00% on or before 365 days; 1.00% between 366-730 days; Nil after 730 days`.

### 5. `SamcoFactsheetAdapter` (`samco-mf`)
- **Official Source Discovery**:
  - Base Document: `https://www.samcomf.com/amc-document-download/KIM_ActiveMomentum_1764331310.pdf`.
  - Notices Hub: `https://www.samcomf.com/downloads/#Noticecumaddendum`.
- **Controlling Addendum Precedence Logic**:
  - **Mandatory Addenda Check**: Before extracting from base KIM, query notices feed for active addenda matching `Samco Active Momentum Fund` and keyword `Exit Load`.
  - Ingests **`Notice-cum-Addendum No. 49/2026`** (Dated September 10, 2026).
  - Precedence Rule: Addendum terms (`1% if redeemed within 30 days; Nil after 30 days`) explicitly override base KIM terms (`1% within 365 days`).
- **Fund Manager Extraction**: Base KIM Page 12: `Mr. Umeshkumar Mehta, Ms. Nirali Bhansali, Mr. Dhawal Ghanshyam Dhanani, Mr. Vishal Shinde`.
- **Exit Load Extraction**: Addendum No. 49/2026 Page 1: `1.00% if redeemed or switched out within 30 days; Nil after 30 days`.

### 6. `HeliosFactsheetAdapter` (`helios-mf`)
- **Official Source Discovery**: `https://www.heliosmf.in/wp-content/uploads/2024/05/SID-Helios-Flexi-Cap-Fund.pdf`.
- **Validation**: Verified SHA-256 baseline: `a0cf952f50e7077dd26af62a110247689512123a15729d55924131b4be3a5475`.
- **Font & Text Layer**: Strips numeric kerning adjustments in `TJ` arrays (`[(text) 2.5 (text)] TJ`) to yield continuous clean strings.
- **Fund Manager Extraction**: Locates Section `Key Personnel` (Page 23, Stream #69). Extracts: `Mr. Alok Bahl, Mr. Pratik Singh`.
- **Exit Load Extraction**: Locates Section `Load Structure` (Page 30, Stream #81). Extracts: `10% exempt within 3 months; 1.00% on units in excess of 10% within 3 months; Nil after 3 months`.

### 7. `ZerodhaFactsheetAdapter` (`zerodha-case-mf`)
- **Official Source Discovery**: `https://assets.zerodhafundhouse.com/offer-documents/sid/Zerodha%20Nifty%201D%20Rate%20Liquid%20ETF%20-%20SID.pdf`.
- **Validation**: Verified SHA-256 baseline: `a6fecb45b1fad8080c6cdac03c3eb75c24bfd2077a442e2c71389f0581311786`.
- **Font & Text Layer**: Tagged PDF structure. Resolves 2-byte hex glyph codes (`<0003> Tj`) through font `/ToUnicode` CMaps.
- **Scheme Matching**: Resolves brand token discrepancy: AMFI feed has `Zerodha CASE Nifty 1D Rate Liquid ETF`, document title has `Zerodha Nifty 1D Rate Liquid ETF`.
- **Fund Manager Extraction**: Page 28: `Mr. Kedarnath Mirajkar`.
- **Exit Load Extraction**: Page 34: `Nil (0.00%)` (Exchange Traded Fund secondary trading).

### 8. `CapitalmindFactsheetAdapter` (`capitalmind-mf`)
- **Official Source Discovery**: `https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf`.
- **WAF Defense & Header Handling**: Programmatic HTTP requests must include browser headers:
  - `User-Agent: Mozilla/5.0 ...`
  - `Referer: https://capitalmindmf.com/flexicap-fund.html`
  - Failure to provide `Referer` results in HTTP 200 "Request Rejected" WAF block.
- **Validation**: Verified SHA-256 baseline: `14164b4758cf38664449219acd1f1d5f335a396c563d60c8899de43c48a5d639`.
- **Fund Manager Extraction**: Page 36: Extracts multi-tier management team: `Mr. Anoop Vijaykumar (Head of Equity), Mr. Prateek Jain (Head of Fixed Income), Mr. Divyansh Agnani (Associate Fund Manager)`.
- **Exit Load Extraction**: Page 48: `1.00% if redeemed or switched out within 1 month; Nil after 1 month`.

### 9. `MonarchFactsheetAdapter` (`monarch-mf`)
- **Official Source Discovery (Dynamic CMS Token Resolution)**:
  - Must scrape regulatory directory `https://www.monarchamc.in/forms-downloads/scheme-documents/scheme-information-document`.
  - Dynamically extracts current hashed PDF link (`SID_Monarch_Overnight_Fund_268532c8f1.pdf`). Hardcoded links are prohibited.
- **Validation**: Verified SHA-256 baseline: `78d9cc8857003c5d3002d0bfb0da8c4c52ba5e3b102eb192b7060c78a209cbba`.
- **Fund Manager Extraction**: Page 24: `Mr. Sanjay Motta (Fund Manager - Fixed Income)`.
- **Exit Load Extraction**: Page 30: `Nil` (statutory overnight fund zero-load).

---

## 5. Nippon India Secondary Evidence Isolation & Statutory Handling

In strict compliance with audit instructions:
1. **Statutory Adapter Prohibited**: No automated statutory adapter will be built using the Product Note alone.
2. **Secondary Evidence Retained**:
   - Product Note URL: `https://mf.nipponindiaim.com/FundsAndPerformance/ProductNotes/NipponIndia-Corporate-Bond-Fund-Jun-2026.pdf`
   - SHA-256: `7108ff133a8b9fe113df2950a9b4250b161751e4db07ed5b13b6fed66dcf488b`
   - Manager: `Mr. Vivek Sharma (Domestic Fixed Income), Ms. Kinjal Desai (Overseas Investment)` (Page 2)
   - Exit Load: `Nil` (Page 1)
3. **Segregation Architecture**:
   - Staged in `metadata_staging_records` with flag `is_secondary_evidence: true`.
   - Review Status marked: **`PENDING_STATUTORY_CROSS_REFERENCE`**.
   - Will NOT be promoted to `mutual_funds.fund_manager` or `mutual_funds.exit_load` until Nippon's primary statutory SID is discovered and cross-referenced.

---

## 6. Staging Workflow & Proposed Database Schema

To guarantee zero accidental mutations or corruption of production financial records, all adapter outputs will land in a dedicated staging table:

```sql
CREATE TABLE metadata_staging_records (
    id SERIAL PRIMARY KEY,
    scheme_code VARCHAR(32) NOT NULL,
    amc_code VARCHAR(64) NOT NULL,
    scheme_name VARCHAR(255) NOT NULL,
    plan_type VARCHAR(32) NOT NULL,
    option_type VARCHAR(32) NOT NULL,
    proposed_fund_manager TEXT NOT NULL,
    proposed_exit_load TEXT NOT NULL,
    proposed_benchmark VARCHAR(255),
    source_url TEXT NOT NULL,
    document_type VARCHAR(32) NOT NULL, -- 'SID', 'KIM', 'ADDENDUM', 'PRODUCT_NOTE'
    document_publication_date DATE NOT NULL,
    document_effective_date DATE NOT NULL,
    document_sha256 CHAR(64) NOT NULL,
    manager_page_number INT NOT NULL,
    exit_load_page_number INT NOT NULL,
    raw_extracted_manager_text TEXT NOT NULL,
    raw_extracted_exit_load_text TEXT NOT NULL,
    is_secondary_evidence BOOLEAN DEFAULT FALSE,
    is_addendum_override BOOLEAN DEFAULT FALSE,
    controlling_addendum_ref TEXT,
    review_status VARCHAR(32) DEFAULT 'PENDING_APPROVAL', -- 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'QUARANTINED'
    rejection_reason TEXT,
    reviewed_by VARCHAR(64),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_staging_scheme FOREIGN KEY (scheme_code) REFERENCES mutual_funds(scheme_code) ON DELETE RESTRICT
);

CREATE INDEX idx_staging_review_status ON metadata_staging_records(review_status);
CREATE INDEX idx_staging_scheme_code ON metadata_staging_records(scheme_code);
```

### Promotion Governance Rules:
1. **Never Overwrite Stronger Evidence**: An existing verified metadata record in `mutual_funds` can only be updated if the staged document has a later `document_effective_date` from an authoritative source.
2. **Mandatory Human Sign-off**: No automated job may execute `UPDATE mutual_funds` directly. A human administrator must invoke a signed promotion command (e.g. `npm run promote:metadata -- --id=<staging_id> --approver="lead-auditor"`).
3. **Preserve NULL**: If extraction fails, confidence is < 1.0, or document is unavailable, the status is set to `QUARANTINED` and the production field remains `NULL`.

---

## 7. Exhaustive Testing Strategy

A dedicated test suite (`backend/test/factsheet-adapters/`) will validate extraction against local physical files before any network or database interaction.

```
================================================================================================================================================================================================
                                                                    ADAPTER TEST SUITE SPECIFICATION
================================================================================================================================================================================================
Test Suite Name                  Target AMC / Scheme            Test Assertion & Failure Condition
------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
1. Manager Extraction Unit Test   Tata Money Market (`119421`)    Asserts extracted manager is exactly "Amit Somani". Fails if CAMS ISC branch address list is parsed.
2. Complex Exemption Test        Baroda Large & Mid (`148475`)  Asserts exit load contains 1% penalty AND 10% exemption clause. Fails if single regex captures "10%".
3. Graded Liquid Schedule Test   DSP Liquid Fund (`103349`)     Asserts extracted text matches full 7-day scale (0.0070% to Nil). Fails if flattened to scalar number.
4. Tiered Multi-Year Test        Quantum Value (`103491`)       Asserts 2-year structure (2% yr 1, 1% yr 2, 10% exempt). Fails if truncated to 1-year window.
5. Addendum Override Test        Samco Active Momentum (`151753`)Asserts controlling exit load is 30 days (Addendum 49/2026). Fails if stale KIM 365-day term is extracted.
6. Decoded Stream Cleanliness    Helios Flexi Cap (`152137`)    Asserts raw TJ arrays are completely decoded into readable prose. Fails if numeric kerning tags remain.
7. Tagged PDF Glyph Test         Zerodha 1D Liquid (`152327`)   Asserts CMap translation converts `<0003>` glyph streams into valid ASCII characters.
8. WAF Referer Resilience Test   Capitalmind Flexi (`153739`)   Asserts downloader supplies valid Referer header. Fails if HTTP 200 "Request Rejected" is returned.
9. Dynamic CMS Slug Test         Monarch Overnight (`154705`)   Asserts dynamic scraper discovers hash-suffixed filename. Fails on hardcoded URL 404.
10. Secondary Evidence Isolation Nippon Corp Bond (`109472`)    Asserts Product Note is staged with `is_secondary_evidence: true` and status `PENDING_STATUTORY_CROSS_REFERENCE`.
11. Anti-Fabrication Invariant   Synthetic Test Scheme          Asserts corrupt or unparseable document yields NULL in production and QUARANTINED in staging.
================================================================================================================================================================================================
```

---

## 8. Risk Management & Defensive Protocols

| Risk Category | Technical Manifestation | Automated Defensive Countermeasure |
|---|---|---|
| **WAF / Anti-Bot Challenges** | Capitalmind / AMC servers reject automated curl/node requests. | Include standard browser headers, referers, and fallback to manual stage drop for blocked IPs. |
| **Dynamic CMS URL Mutation** | Monarch / KFintech appends dynamic build hashes to PDF paths. | Scrape regulatory directory listing page on each execution rather than hardcoding static links. |
| **Addenda Obsolescence** | Samco / AMCs publish load revisions via notices without updating base SIDs. | Pre-extraction check against AMC notices registry; controlling addenda override base offer documents. |
| **Exemption Parsing False Positives** | Baroda / Helios 10% exemption limit misidentified as exit load fee. | Semantic parsing gate requiring both exemption threshold and fee percentage in rule evaluation. |
| **Font CMap Glyph Corruption** | Tata / Zerodha CIDFont streams yield garbled unmapped characters. | Decompress `/ToUnicode` CMaps before text extraction; fail extraction if unmapped glyph ratio > 5%. |
| **Accidental Production Overwrite** | Background worker mutates verified production data. | Database schema permissions: Staging worker has `INSERT/SELECT` on staging table only; zero write permissions on `mutual_funds`. |

---

## 9. Phased Implementation Sequence

The rollout is divided into four strictly gated phases. Progression between phases requires 100% test pass rates.

```
PHASE 1: Staging Infrastructure & Safety Gates
├── 1.1 Create migration for `metadata_staging_records` table.
├── 1.2 Implement read-only staging Prisma client with restricted credentials.
└── 1.3 Build CLI approval interface (`scripts/review-staged-metadata.cjs`).

PHASE 2: Offline Extraction Engine Implementation
├── 2.1 Implement `PdfStreamDecompressor` using native Node `zlib` and CMap resolver.
├── 2.2 Implement 9 AMC-specific adapters for verified pilot cohort.
└── 2.3 Execute offline test suite against physical archive files in `backend/data/evidence-task6/`.

PHASE 3: Addenda Precedence & Staging Integration
├── 3.1 Implement Samco Addendum No. 49/2026 controlling precedence engine.
├── 3.2 Implement Nippon secondary evidence segregation handler.
└── 3.3 Execute staging pipeline in DRY-RUN mode; confirm 9 VERIFIED and 1 PENDING records in staging.

PHASE 4: Controlled Production Promotion
├── 4.1 Execute pre-promotion database snapshot and baseline count verification.
├── 4.2 Lead Auditor review and manual approval of the 9 verified staged records.
├── 4.3 Atomic promotion of approved records into `mutual_funds`.
└── 4.4 Post-promotion verification confirming exactly 9 records updated and zero regressions.
```

---

## 10. Conclusion

This implementation plan provides an airtight, deterministic engineering roadmap to resolve the remaining REQ-20 metadata gaps for the 10 pilot schemes. By enforcing modular AMC adapters, cryptographic SHA-256 provenance tracking, addenda precedence logic, and air-gapped human approval workflows, the project can achieve metadata closure with 100% audit integrity and zero risk of data corruption.
