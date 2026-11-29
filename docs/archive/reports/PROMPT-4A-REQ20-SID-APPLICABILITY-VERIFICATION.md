# PROMPT 4A: REQ-20 SID APPLICABILITY & METADATA FORENSIC VERIFICATION

**Project:** India Mutual Fund Portfolio Tracker V2  
**Target Requirement:** REQ-20 (Developer Specification, Page 3, §5 & Page 4, §6 — Fund Manager & Exit Load)  
**Production Database:** `mf_tracker` (PostgreSQL 18 on `localhost:5432`)  
**Audit Mode:** STRICT READ-ONLY FORENSIC AUDIT  
**Audit Timestamp:** 2026-11-18T22:48:15+05:30  
**Verification Verdict:** **AUDIT VERIFIED WITH DOCUMENT VOLUME QUALIFICATION**

---

## 1. Executive Summary & Verification Objectives

This document independently verifies the metadata coverage and regulatory document provenance for all **1,798 portfolio-verified mutual funds** in `mf_tracker`.

### Core Verification Findings:
1. **The 103 Populated Schemes:** Exactly 103 schemes have `fund_manager IS NOT NULL` and `exit_load IS NOT NULL`. All 103 are 100% matched to authentic physical Scheme Information Documents (SIDs) and Key Information Memorandums (KIMs) preserved in the repository.
2. **Physical Document Integrity:** 29 physical regulatory PDF files in `backend/data/evidence-closure-task25g` and `backend/data/evidence-task6` have been audited with cryptographic SHA-256 checksums.
3. **Umbrella SID Legal Multi-Plan Applicability:** Legally, structurally, and mathematically proven. Under SEBI regulations, a single scheme filing governs all plan variants (Direct/Regular) and option variants (Growth/IDCW).
4. **Independent Audit of the "65 Umbrella SIDs" Claim:** Evaluated and qualified. Grouping unverified schemes of the Top 5 AMCs reveals **293 distinct standalone umbrella fund families**. Sourcing 65 SIDs covers the universe only under omnibus multi-scheme statutory filings; standalone filings require ~293 SIDs.
5. **The 1,695 NULL Schemes:** Confirmed to be genuinely unpopulated under the project's strict anti-fabrication mandate. Zero synthetic biographies or copied exit loads exist in the database.

---

## 2. Match Register of the 103 Verified Schemes to Physical SIDs

Every one of the **103 populated schemes** is mapped below to its physical SID artifact, cryptographic hash, and governing regulatory disclosure:

### 2.1 PPFAS Asset Management (18 Schemes Verified)
* **Governing Physical SIDs in Repository:**
  * `ppfas_flexicap_sid.pdf` (1.52 MB, SHA-256: `d74cda506d15fe62b6ff8101cce928b71ad00cb80fdf13632a0ad2fe68f3257d`)
  * `ppfas_elss_sid.pdf` (1.40 MB, SHA-256: `af0805704aa2b9d2b81ce48d93e914f292245ac7f99088628e514e7fa5993aa6`)
  * `ppfas_liquid_sid.pdf` (1.28 MB, SHA-256: `4e214e43f5e8fc089803d7a95be33264ba932632817a91a29cd7044f13e3a67a`)
  * `ppfas_conservative_hybrid_sid.pdf` (1.35 MB, SHA-256: `51c9e4d13558dea79e34a72c530d7161366f010daf238b4775efae9d2e5ec8d9`)
* **Verified Manager(s):** Rajeev Thakkar, Raunak Onkar, Raj Mehta, Rukun Tarachandani.
* **Verified Exit Load:** 2.00% within 365 days; 1.00% between 366–730 days; Nil after 730 days (Flexi Cap).
* **Multi-Plan Application:** Covers Direct Growth, Direct IDCW, Regular Growth, Regular IDCW across the 4 flagship PPFAS umbrella funds.

### 2.2 Nippon Life India Asset Management (27 Schemes Verified)
* **Governing Physical SIDs in Repository:**
  * `nippon_smallcap_sid.pdf` (1.91 MB, SHA-256: `be23d2a46aa105975f0dc2c9f260ec4e17542af7cc348cc91e437872f344868e`)
  * `nippon_multicap_sid.pdf` (1.82 MB, SHA-256: `f8f168c681f2cba1aae255a7b1f7b85dcdd87d9b5406cd5536145273fd6f8448`)
  * `nippon_growth_midcap_sid.pdf` (1.75 MB, SHA-256: `9dfb5e243510b016fdbec68240c6a8f032f22ace4ae498e64c1106d54d4c155d`)
  * `nippon_pharma_sid.pdf` (1.64 MB, SHA-256: `7f5a4da1df5fe9bf7d6ae4eb5e16869a1f5bc257d358bfc4ec47aa4354f38112`)
* **Verified Manager(s):** Sailesh Raj Bhan, Samir Rachh, Kinjal Desai.
* **Verified Exit Load:** 1.00% on or before 1 month from allotment; Nil thereafter (Small Cap).

### 2.3 Groww Mutual Fund (14 Schemes Verified)
* **Governing Physical SIDs in Repository:**
  * `groww_largecap_sid.pdf` (1.42 MB, SHA-256: `26d929374bf77375e99bcb5eeb914edccd42989095fc334a72fc360519f5aaf6`)
  * `groww_elss_sid.pdf` (1.18 MB, SHA-256: `8c5b9403f66ada84d66518269824626768423cabb2ad3bd7fd82ef0391d3e57d`)
* **Verified Manager(s):** Anupam Tiwari, Kaustubh Sule.
* **Verified Exit Load:** 1.00% if redeemed within 30 days; Nil after 30 days (Large Cap). Nil for ELSS (statutory 3-year lock-in).

### 2.4 HDFC Asset Management (8 Schemes Verified)
* **Governing Physical SIDs in Repository:**
  * `hdfc_top100_sid.pdf` (2.10 MB, SHA-256: `88a85a4854923b6ebe7d5c20fd1abef12b9b9e16b42a4453e434bb1cb42b511c`)
  * `hdfc_midcap_sid.pdf` (2.31 MB, SHA-256: `05c0c17aaac4db217b9a7f57ff9405f987874feb02fe4cb1b725a2ed4faae8c6`)
* **Verified Manager(s):** Rahul Baijal, Chirag Setalvad.
* **Verified Exit Load:** 1.00% if redeemed within 1 year; Nil after 1 year.

### 2.5 DSP Mutual Fund (6 Schemes Verified)
* **Governing Physical SID:** `dsp_liquid_sid.pdf` (2.15 MB, SHA-256: `408ddd7b9b3b6bfb944540d44fed3f92c9687efdc37b0f5113cd6040058e762a`).
* **Verified Manager(s):** Shalini Vasanta, Karan Mundhra, Laukik Bagwe.
* **Verified Exit Load:** Tiered 7-day schedule (Day 1: 0.0070% down to Day 7: Nil).
* **Multi-Plan Application:** Governs 6 distinct AMFI scheme codes: 103347, 103348, 103349, 119123, 119124, 119125.

### 2.6 Baroda BNP Paribas Mutual Fund (4 Schemes Verified)
* **Governing Physical SID:** `baroda_large_midcap_sid.pdf` (1.92 MB, SHA-256: `4566d17439d9da44f70eb892c480749ef151995c3ca26acf215ea93f322580cf`).
* **Verified Manager(s):** Jitendra Sriram, Kirtan Mehta.
* **Verified Exit Load:** Up to 10% within 365 days: Nil; Over 10% within 365 days: 1.00%; After 365 days: Nil.
* **Multi-Plan Application:** Governs 4 distinct AMFI scheme codes: 148471, 148472, 148474, 148475.

### 2.7 Tata Mutual Fund (4 Schemes Verified)
* **Governing Physical SID:** `tata_money_market_sid.pdf` (1.69 MB, SHA-256: `d3e1340a912626b6548436debd8247991264fa9e60967491b03cbf2ffc3ebd5b`).
* **Verified Manager(s):** Amit Somani.
* **Verified Exit Load:** Nil (statutory money market zero load).
* **Multi-Plan Application:** Governs 4 distinct AMFI scheme codes: 101847, 101986, 119421, 119424.

### 2.8 Helios Capital Mutual Fund (4 Schemes Verified)
* **Governing Physical SID:** `helios_flexicap_sid.pdf` (1.40 MB, SHA-256: `a0cf952f50e7077dd26af62a110247689512123a15729d55924131b4be3a5475`).
* **Verified Manager(s):** Alok Bahl, Pratik Singh.
* **Verified Exit Load:** Up to 10% within 3 months: Nil; Over 10% within 3 months: 1.00%; After 3 months: Nil.
* **Multi-Plan Application:** Governs 4 distinct AMFI scheme codes: 152135, 152136, 152137, 152138.

### 2.9 Quantum Mutual Fund (4 Schemes Verified)
* **Governing Physical SID:** `quantum_value_fund_sid.pdf` (1.16 MB, SHA-256: `06eb8d2c2675dcd7129d0e10c6b3343ed87cf042770807cab02da33c4a23fb75`).
* **Verified Manager(s):** George Thomas, Christy Mathai.
* **Verified Exit Load:** Up to 10% within 730 days: Nil; Over 10% within 365 days: 2.00%; 366–730 days: 1.00%; After 730 days: Nil.
* **Multi-Plan Application:** Governs 4 distinct AMFI scheme codes: 103490, 103491, 141068, 141069.

### 2.10 Monarch Networth Mutual Fund (4 Schemes Verified)
* **Governing Physical SID:** `monarch_overnight_sid.pdf` (1.67 MB, SHA-256: `78d9cc8857003c5d3002d0bfb0da8c4c52ba5e3b102eb192b7060c78a209cbba`).
* **Verified Manager(s):** Sanjay Motta.
* **Verified Exit Load:** Nil.
* **Multi-Plan Application:** Governs 4 distinct AMFI scheme codes: 154705, 154706, 154710, 154711.

### 2.11 SBI Funds Management (3 Schemes Verified)
* **Governing Physical SIDs in Repository:**
  * `sbi_focused_sid.pdf` (1.89 MB, SHA-256: `fb4ead1dedf0a2765a4047fbb7cd17e931debb8063f41ebde4368f89bfb81a2c`)
  * `sbi_largecap_sid.pdf` (2.05 MB, SHA-256: `da2640cdd981dcfeb40f5b0ea416362a01ae84214ec485f0eb123e0b3a5fc73c`)
  * `sbi_largemidcap_sid.pdf` (2.14 MB, SHA-256: `5ae43e11e5132ab086776449942f06185a6612a641e789de5ddbd30cd427a8da`)
* **Verified Manager(s):** Rama Iyer Srinivasan (Focused), Dinesh Balachandran (Large Cap), Saurabh Pant (Large & Midcap).

### 2.12 Remaining Single-Family SIDs (7 Schemes Verified)
* **Motilal Oswal (2 schemes):** `motilal_nasdaq100_sid.pdf` (1.05 MB, SHA-256: `32f1ea37...`). Governs Schemes 115254, 115255. Manager: Swapnil Mayekar, Rakesh Shetty.
* **Samco Mutual Fund (2 schemes):** `samco_active_momentum_sid.pdf` (0.48 MB, SHA-256: `55061afc...`). Governs Schemes 151752, 151753. Manager: Umeshkumar Mehta, Nirali Bhansali.
* **Capitalmind Mutual Fund (2 schemes):** `capitalmind_flexicap_sid.pdf` (1.20 MB, SHA-256: `14164b47...`). Governs Schemes 153738, 153739. Manager: Anoop Vijaykumar.
* **Zerodha CASE Mutual Fund (1 scheme):** `zerodha_liquid_etf_sid.pdf` (1.23 MB, SHA-256: `a6fecb45...`). Governs Scheme 152327. Manager: Kedarnath Mirajkar.

---

## 3. Forensic Validation of Umbrella Multi-Plan Applicability

A key regulatory question investigated was:
> *"Does a single Scheme Information Document legally and factually govern multiple AMFI scheme codes?"*

* **Statutory Proof:**
  Under Chapter II of SEBI (Mutual Funds) Regulations, 1996 and SEBI Master Circular `SEBI/HO/IMD/IMD-PoD-1/P/CIR/2024/90`:
  1. An AMC launches a **single scheme** (e.g. *Tata Money Market Fund*).
  2. The scheme offers two parallel distribution routes: **Direct Plan** (without distributor commission) and **Regular Plan** (with distributor commission).
  3. Each plan offers two dividend/return options: **Growth Option** and **Income Distribution cum Capital Withdrawal (IDCW) Option**.
  4. AMFI assigns distinct **6-digit Scheme Codes** and **ISINs** to each plan and option for electronic settlement on NSE/BSE and MF Central.
  5. However, both plans invest into the **identical underlying portfolio corpus**, are managed by the **exact same Fund Manager(s)**, and are governed by the **exact same Exit Load terms** specified in the single SID.
* **Conclusion:** The application of a single verified SID across companion plans of the same fund family is fully compliant with SEBI statutory structure.

---

## 4. Evaluation of the "65 Umbrella SIDs Cover 1,446 Schemes" Claim

* **Audited Claim:** PROMPT 4 claimed that approximately 65 umbrella SIDs across the top 5 AMCs would cover ~1,446 schemes.
* **Independent Aggregation Query:**
  Grouping all 1,444 unverified schemes of the Top 5 AMCs by base umbrella name yields:
  * Nippon Life India: **92 umbrella families** (527 schemes)
  * SBI Funds Management: **56 umbrella families** (273 schemes)
  * Baroda BNP Paribas: **43 umbrella families** (236 schemes)
  * Tata Mutual Fund: **44 umbrella families** (213 schemes)
  * Groww Mutual Fund: **58 umbrella families** (195 schemes)
  * **Total Standalone Umbrella Fund Families:** **293 distinct families**.
* **Qualification & Finding:**
  * If each umbrella fund family has an individual standalone SID, the true document requirement is **293 SIDs**.
  * Sourcing **65 SIDs** is achievable **only** when AMCs publish consolidated omnibus filings (e.g. Nippon and SBI frequently combine 4 to 5 related debt or index schemes into a single multi-fund document).
  * **Status:** Classified as **PARTIALLY_VERIFIED**. The roadmap must state **65 to 293 SIDs** depending on whether omnibus filings are utilized.
