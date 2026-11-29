# PROMPT 8 — PRIORITIZED REMAINING WORK PLAN

**Project:** India Mutual Fund Portfolio Tracker V2  
**Audit Source:** Independent Forensic Evaluation of Prompt 8  
**Planning Date:** 2026-11-19T15:04:00+05:30  
**Status:** ACTIONABLE IMPLEMENTATION ROADMAP  

---

## 1. Executive Summary

This plan outlines the remaining engineering work required to transition the India Mutual Fund Portfolio Tracker from its current verified state (**B — Ready with Documented Limitations**) to full production release readiness (**A — Production Ready**).

Tasks are prioritized from P0 to P3 and bundled into cohesive implementation prompts to minimize operational overhead.

---

## 2. Priority Classification Ledger

```
========================================================================================
 PRIORITY BREAKDOWN
========================================================================================
 P0: Critical Security, Financial Integrity, or Data-Loss Risks  -----> 0 Tasks (NONE)
 P1: Mandatory PDF Requirements Incomplete                       -----> 2 Tasks
 P2: Important Reliability or Operational Gaps                   -----> 2 Tasks
 P3: Optional Improvements & Production Promotion                -----> 3 Tasks
========================================================================================
```

---

## 3. Detailed Work Breakdown

### Priority 0: Critical Risks (P0)
- **Status:** **NONE DETECTED.**
- The application exhibits strict fail-closed database guards, zero financial fabrication, complete deduplication, and atomic rollback protections.

---

### Priority 1: Mandatory PDF Requirements (P1)

#### Task 1.1: Complete 56-AMC Registered Coverage (REQ-13)
- **Description:** Expand AMC constituent portfolio ingestion beyond the current 16 AMCs to cover the remaining 40 registered AMCs.
- **Current State:** 16 AMCs active in production (`1,798` schemes); 6 additional schemes from Waves 1 & 2 verified in test DB (`1,809` schemes). Remaining 40 AMCs are registered in `amcs` table but marked `PORTFOLIO_UNAVAILABLE`.
- **Action Required:** Execute controlled 3-AMC ingestion waves as official monthly Excel/CSV portfolio disclosures are released by respective AMC portals.
- **Estimated Effort:** 3–4 controlled waves.

#### Task 1.2: Deep Metadata Completion from SID/KIM Filings (REQ-20)
- **Description:** Populate Fund Manager, Benchmark, and Exit Load terms for mutual fund schemes that currently display "Unavailable".
- **Current State:** NAV is 100% populated; AUM is 99.2% populated; TER is 98.0% populated. Fund Manager and Exit Load are populated for 103 verified schemes; remaining schemes are left NULL under anti-fabrication guidelines.
- **Action Required:** Implement a statutory SID/KIM PDF parser to extract manager names, benchmark indices, and exit load tiers from official SEBI/AMC statutory filings.
- **Estimated Effort:** 1 dedicated implementation prompt.

---

### Priority 2: Reliability & Operational Gaps (P2)

#### Task 2.1: Admin API Authentication Gateway
- **Description:** Protect administrative and mutation endpoints (`/admin/*`, `POST /api/sync-logs/retry`, `POST /api/metadata/promote`) with authentication.
- **Current State:** Endpoints operate in unrestricted mode for local development.
- **Action Required:** Introduce Fastify `@fastify/jwt` or pre-shared administrative API keys for mutation endpoints while keeping public query endpoints (`/api/funds`, `/api/securities`) open.
- **Estimated Effort:** 1 prompt (bundled with Wave 3).

#### Task 2.2: Automated Backup Restore & Verification CLI Tooling
- **Description:** Provide a native CLI tool to test database disaster recovery in an isolated sandbox.
- **Current State:** Pre-implementation backup artifacts (`prompt7e_pre_implementation_backup.json`) are cryptographically verified in memory, but physical database restore recoverability was not executed in a live database instance.
- **Action Required:** Add `npm run db:restore:verify` script that boots a temporary isolated database, executes a full restore from JSON/SQL backup, asserts record count invariance, and tears down the temporary instance.
- **Estimated Effort:** 1 prompt (bundled with Wave 4).

---

### Priority 3: Optional Improvements & Production Promotion (P3)

#### Task 3.1: Production Promotion of Verified Wave 1 & Wave 2 Schemes
- **Description:** Promote the 11 verified schemes from Wave 1 (Zerodha, Groww, Tata) and Wave 2 (SBI, Tata, Baroda) from `mf_tracker_task4_isolated` to production `mf_tracker`.
- **Pre-requisite:** User sign-off and production backup snapshot.

#### Task 3.2: Automated Monthly Sync Scheduler Integration
- **Description:** Automate the execution of `monthly-sync.js` via native cloud cron / Windows Task Scheduler.
- **Action Required:** Schedule `backend/run-monthly-sync.bat` to execute on the 11th calendar day of each month (post statutory AMC disclosure deadline).

#### Task 3.3: Portfolio Export Enhancements
- **Description:** Provide one-click CSV and Excel export options for constituent fund holdings and reverse security ownership tables.

---

## 4. Implementation Prompt Packaging Plan

To minimize context churn and operational friction, the remaining work is grouped into two focused prompts:

```mermaid
flowchart TD
  subgraph Prompt_9 ["PROMPT 9: Ingestion Wave 3 & Admin Security"]
    T1["P1: Ingest 3 Qualified AMCs (DSP, Quantum, Samco)"]
    T2["P2: Implement Admin JWT / API Key Authentication"]
    T3["P3: Verify Wave 3 Regression & Database Invariance"]
    T1 --> T2 --> T3
  end

  subgraph Prompt_10 ["PROMPT 10: Metadata Extraction & Recovery Tooling"]
    T4["P1: SID/KIM PDF Metadata Extractor (REQ-20)"]
    T5["P2: Automated Restore Verification CLI (npm run db:restore:verify)"]
    T6["P3: Production Promotion Readiness Final Sign-Off"]
    T4 --> T5 --> T6
  end

  Prompt_9 --> Prompt_10
```

---

## 5. Audit Conclusion

The India Mutual Fund Portfolio Tracker requires zero fundamental architectural rework. The path to a final **A — Production Ready** classification is well-defined, safe, and achievable within two targeted implementation cycles.
