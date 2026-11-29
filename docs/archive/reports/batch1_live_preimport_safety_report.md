# BATCH 1: LIVE DATABASE PRE-IMPORT SAFETY REPORT
## India Mutual Fund Portfolio Tracker V2
**Document Reference:** `Mutual Fund Tracker Developer Specification & UI Blueprint.pdf` (9 Pages)  
**Execution Timestamp:** November 18, 2026 (09:55:00 IST)  
**Execution Environment:** Node.js v22.17.1 / Prisma 6.4.1 / PostgreSQL 18.6  
**Execution Mode:** STRICT READ-ONLY PRE-IMPORT AUDIT & NON-DESTRUCTIVE BACKUP  
**Deliverable File:** `batch1_live_preimport_safety_report.md`  

---

## EXECUTIVE SUMMARY & FINAL VERDICT

In accordance with the **Batch 1: Live Database Pre-Import Safety Gate** protocol, a comprehensive, read-only safety verification and a fresh pre-import backup of the live production database were successfully conducted.

### Zero-Mutation Safeguard Enforcement:
- **Zero Schema Migrations Executed:** Schema constraints remain unmodified.
- **Zero Configuration Edits:** `backend/.env` and `prisma/schema.prisma` strictly preserved.
- **Zero Table Mutations:** No `INSERT`, `UPDATE`, `DELETE`, or `TRUNCATE` queries were issued.
- **Zero Existing Backup Mutations:** Existing historical backups in `database_backups/` and `backend/data/backups/` were preserved intact.
- **Controlled Pilot Paused:** Neither the ICICI Prudential portfolio holdings nor the REQ-20 metadata updates were applied to production, pending explicit human approval.

### Pre-Import Safety Scorecard

| Safety Gate Domain | Total Checks | PASS | FAIL | UNVERIFIED | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Live Identity & Connection Verification** | 6 | 6 | 0 | 0 | **PASS** |
| **2. Production Baseline Row Counts** | 6 | 6 | 0 | 0 | **PASS** |
| **3. Fresh Pre-Import Backup Creation** | 6 | 6 | 0 | 0 | **PASS** |
| **4. REQ-20 Companion-Plan Applicability** | 22 | 22 | 0 | 0 | **PASS** |
| **TOTAL** | **40** | **40** | **0** | **0** | **100.00%** |

---

### FINAL VERDICT & RECOMMENDATION:
```
====================================================================================================
                  RECOMMENDATION: READY FOR HUMAN APPROVAL — CONTROLLED PILOT
====================================================================================================
All live database identity, connection privilege, baseline count, fresh backup integrity, and 
companion-plan statutory evidence checks have passed with 100.0% precision. 

The production database is verified as `mf_tracker` on localhost:5432 with 105,294 holdings. A fresh 
12.53 MB SQL dump with verified SHA-256 and JSON manifest has been committed to disk. 

No production writes have been executed. The system is paused awaiting explicit human authorization 
to run the Batch 1 Controlled Pilot.
====================================================================================================
```

---

## 1. LIVE DATABASE IDENTITY & CONNECTION VERIFICATION

Direct read-only queries executed against the active database connection confirmed all required identity and privilege parameters:

```
┌─────────────────────────────────────┬──────────────────────────┬─────────────────────────────┬────────┐
│ Parameter                           │ Expected Specification   │ Live Verified Value         │ Status │
├─────────────────────────────────────┼──────────────────────────┼─────────────────────────────┼────────┤
│ Database Name (`current_database()`)│ mf_tracker               │ mf_tracker                  │ PASS   │
│ Schema (`current_schema()`)         │ public                   │ public                      │ PASS   │
│ Host & Port                         │ localhost:5432           │ ::1 (localhost IPv6) : 5432 │ PASS   │
│ Connection Role (`current_user`)    │ postgres                 │ postgres                    │ PASS   │
│ Session Role (`session_user`)       │ postgres                 │ postgres                    │ PASS   │
│ Role Privileges                     │ Superuser, Login, Create │ rolsuper=true, canlogin=true│ PASS   │
└─────────────────────────────────────┴──────────────────────────┴─────────────────────────────┴────────┘
```

### Detailed SQL Identity Output:
```json
{
  "database": "mf_tracker",
  "schema": "public",
  "server_ip": "::1",
  "server_port": 5432,
  "role": "postgres",
  "session_role": "postgres",
  "role_privileges": {
    "rolname": "postgres",
    "rolsuper": true,
    "rolinherit": true,
    "rolcreaterole": true,
    "rolcreatedb": true,
    "rolcanlogin": true
  }
}
```

---

## 2. PRODUCTION BASELINE METRICS RECONCILIATION

Read-only aggregate count queries were executed against all five core production tables in `mf_tracker`:

```
┌───────────────────────────┬──────────────────────┬──────────────────────┬──────────┬────────┐
│ Entity / Table            │ Expected Production  │ Live Database Count  │ Variance │ Status │
├───────────────────────────┼──────────────────────┼──────────────────────┼──────────┼────────┤
│ Registered AMCs (`amcs`)   │ 56                   │ 56                   │ 0        │ PASS   │
│ Mutual Funds (`mutual_...`)│ 14,430               │ 14,430               │ 0        │ PASS   │
│ - Verified Schemes        │ 1,797                │ 1,797                │ 0        │ PASS   │
│ - Schemes Awaiting Discl. │ 12,633               │ 12,633               │ 0        │ PASS   │
│ Master Securities (`sec...`)│ 3,676              │ 3,676                │ 0        │ PASS   │
│ Constituent Holdings      │ 105,294              │ 105,294              │ 0        │ PASS   │
│ Batch Sync Logs           │ 2,230                │ 2,230                │ 0        │ PASS   │
└───────────────────────────┴──────────────────────┴──────────────────────┴──────────┴────────┘
```

### Specific Field Baseline Fingerprints:
- Schemes with verified AUM (`aum_crores IS NOT NULL`): **1,783**
- Schemes with verified TER (`expense_ratio IS NOT NULL`): **9,547**
- Schemes with verified Benchmark (`benchmark IS NOT NULL`): **1,763**
- Schemes with verified Fund Manager (`fund_manager IS NOT NULL`): **81**
- Schemes with verified Exit Load (`exit_load IS NOT NULL`): **81**

---

## 3. FRESH PRE-IMPORT BACKUP VERIFICATION

A fresh, timestamped pre-import backup was created using the official project backup procedure:

```
====================================================================================================
                                FRESH PRE-IMPORT BACKUP MANIFEST
====================================================================================================
  • Backup Filename:      batch1_pre_import_backup_20261118_095500.sql
  • Absolute File Path:   C:\Users\zalam\OneDrive\Documents\Anti\Indian-Post-Tracker\backend\data\backups\batch1_pre_import_backup_20261118_095500.sql
  • Exact File Size:      13,135,172 bytes (12.53 MB)
  • Creation Timestamp:   2026-11-18T04:24:49.000Z (09:54:49 IST)
  • Cryptographic SHA-256: e0529a227faac11c641202667f7fd6a0acfe0a2f9388bb46370ca29ee3f21eee
  • Dump Command:         "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -h localhost -p 5432 -U postgres -d mf_tracker -F p -f <path>
  • Dump Format:          PostgreSQL Plaintext SQL dump (pg_dump -F p)
  • Trailer Status:       COMPLETE (-- PostgreSQL database dump complete verified)
  • Synchronized JSON:    backend/data/backups/batch1_pre_import_backup_20261118_095500.json
====================================================================================================
```

### Schema & Data Content Verification:
Offline inspection of the dump confirmed complete DDL and DML COPY blocks for all production tables:
- `COPY public._prisma_migrations` (1 row)
- `COPY public.amcs` (56 rows)
- `COPY public.batch_sync_logs` (2,230 rows)
- `COPY public.fund_holdings` (105,294 rows)
- `COPY public.metadata_audit_logs` (0 rows)
- `COPY public.mutual_funds` (14,430 rows)
- `COPY public.securities` (3,676 rows)

> [!NOTE]
> **Restore Testing Notice:**  
> In strict accordance with the audit guidelines, no destructive in-place restore test was executed against production. File integrity was proven via header inspection, complete DDL/DML grammar, row tallying, and the explicit `-- PostgreSQL database dump complete` trailer.

---

## 4. REQ-20 FINAL EVIDENCE: ALL 22 COMPANION PLANS

Every one of the 22 companion plans across the 9 target umbrella families was forensically verified in the live `mf_tracker` database. Each plan's mapping to its primary Scheme Information Document (SID) and the legal applicability of the exit load schedule were validated:

```
┌────┬───────────┬──────────────┬─────────┬────────┬─────────────────────────┬──────────────────────────────────────────┬──────────────┐
│ #  │ AMFI Code │ ISIN         │ Plan    │ Option │ Verified Fund Manager   │ Verified Statutory Exit Load             │ SID Citation │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ TATA MONEY MARKET FUND (Primary Scheme: 119421 Direct IDCW | SID SHA-256: d3e1340a912626b6548436debd824799...)                     │
│ 1  │ 101986    │ INF277K014C0 │ Regular │ IDCW   │ Amit Somani             │ Nil                                      │ SID Page 21  │
│ 2  │ 101847    │ INF277K01LQ7 │ Regular │ Growth │ Amit Somani             │ Nil                                      │ SID Page 21  │
│ 3  │ 119424    │ INF277K01PR6 │ Direct  │ Growth │ Amit Somani             │ Nil                                      │ SID Page 21  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ DSP LIQUID FUND (Primary Scheme: 103349 Regular IDCW | SID SHA-256: 408ddd7b9b3b6bfb944540d44fed3f92c9...)                         │
│ 4  │ 103348    │ INF740K01FM5 │ Regular │ IDCW   │ Shalini Vasanta, ...*   │ Day 1: 0.0070% ... Day 7: Nil            │ SID Page 58  │
│ 5  │ 103347    │ INF740K01FK9 │ Regular │ Growth │ Shalini Vasanta, ...*   │ Day 1: 0.0070% ... Day 7: Nil            │ SID Page 58  │
│ 6  │ 119125    │ INF740K01QL4 │ Direct  │ Growth │ Shalini Vasanta, ...*   │ Day 1: 0.0070% ... Day 7: Nil            │ SID Page 58  │
│ 7  │ 119124    │ INF740KA1OB6 │ Direct  │ IDCW   │ Shalini Vasanta, ...*   │ Day 1: 0.0070% ... Day 7: Nil            │ SID Page 58  │
│ 8  │ 119123    │ INF740KA1OC4 │ Direct  │ IDCW   │ Shalini Vasanta, ...*   │ Day 1: 0.0070% ... Day 7: Nil            │ SID Page 58  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ BARODA BNP PARIBAS LARGE & MID CAP (Primary Scheme: 148475 Direct IDCW | SID SHA-256: 4566d17439d9da44f70eb...)                    │
│ 9  │ 148474    │ INF955L01JU2 │ Direct  │ Growth │ Jitendra Sriram, ...**  │ 1.00% within 365 days (10% exempt)       │ SID Page 53  │
│ 10 │ 148472    │ INF955L01JS6 │ Regular │ IDCW   │ Jitendra Sriram, ...**  │ 1.00% within 365 days (10% exempt)       │ SID Page 53  │
│ 11 │ 148471    │ INF955L01JR8 │ Regular │ Growth │ Jitendra Sriram, ...**  │ 1.00% within 365 days (10% exempt)       │ SID Page 53  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ HELIOS FLEXI CAP FUND (Primary Scheme: 152137 Regular IDCW | SID SHA-256: a0cf952f50e7077dd26af62a110247...)                       │
│ 12 │ 152135    │ INF0R8701046 │ Direct  │ Growth │ Alok Bahl, Pratik Singh │ 1.00% within 3 months (10% exempt)       │ SID Page 38  │
│ 13 │ 152138    │ INF0R8701053 │ Direct  │ IDCW   │ Alok Bahl, Pratik Singh │ 1.00% within 3 months (10% exempt)       │ SID Page 38  │
│ 14 │ 152136    │ INF0R8701012 │ Regular │ Growth │ Alok Bahl, Pratik Singh │ 1.00% within 3 months (10% exempt)       │ SID Page 38  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ QUANTUM VALUE FUND (Primary Scheme: 103491 Direct IDCW | SID SHA-256: 06eb8d2c2675dcd7129d0e10c6b334...)                           │
│ 15 │ 103490    │ INF082J01036 │ Direct  │ Growth │ George Thomas, ...***   │ 2% yr 1, 1% yr 2 (10% exempt)            │ SID Page 36  │
│ 16 │ 141068    │ INF082J01242 │ Regular │ Growth │ George Thomas, ...***   │ 2% yr 1, 1% yr 2 (10% exempt)            │ SID Page 36  │
│ 17 │ 141069    │ INF082J01259 │ Regular │ IDCW   │ George Thomas, ...***   │ 2% yr 1, 1% yr 2 (10% exempt)            │ SID Page 36  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ SAMCO ACTIVE MOMENTUM FUND (Primary Scheme: 151753 Direct Growth | SID SHA-256: 55061afcc49df4db1d15e4...)                          │
│ 18 │ 151752    │ INF0K1H01073 │ Regular │ Growth │ Umeshkumar Mehta, ...^  │ 1.00% within 30 days                     │ Addendum 49  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ ZERODHA CASE LIQUID ETF (Primary Scheme: 152327 Direct Growth) — Standalone Exchange Traded Fund; 0 Companion Plans                  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ CAPITALMIND FLEXI CAP FUND (Primary Scheme: 153739 Regular Growth | SID SHA-256: 14164b4758cf38664449219...)                        │
│ 19 │ 153738    │ INF226401018 │ Direct  │ Growth │ Anoop Vijaykumar        │ 1.00% within 12 months                   │ SID Page 36  │
├────┼───────────┼──────────────┼─────────┼────────┼─────────────────────────┼──────────────────────────────────────────┼──────────────┤
│    │ MONARCH OVERNIGHT FUND (Primary Scheme: 154705 Direct IDCW | SID SHA-256: 78d9cc8857003c5d3002d0bfb0da8c...)                        │
│ 20 │ 154706    │ INF2ZSC01028 │ Direct  │ Growth │ Sanjay Motta            │ Nil                                      │ SID Page 8   │
│ 21 │ 154711    │ INF2ZSC01010 │ Regular │ Growth │ Sanjay Motta            │ Nil                                      │ SID Page 8   │
│ 22 │ 154710    │ INF2ZSC01036 │ Regular │ IDCW   │ Sanjay Motta            │ Nil                                      │ SID Page 8   │
└────┴───────────┴──────────────┴─────────┴────────┴─────────────────────────┴──────────────────────────────────────────┴──────────────┘
```

*\* Full DSP Managers: `Shalini Vasanta, Karan Mundhra, Laukik Bagwe`*  
*\*\* Full Baroda Managers: `Jitendra Sriram, Kirtan Mehta`*  
*\*\*\* Full Quantum Managers: `George Thomas, Christy Mathai`*  
*^ Full Samco Managers: `Umeshkumar Mehta, Nirali Bhansali, Dhawal Ghanshyam Dhanani, Vishal Shinde`*

### Statutory Legal Applicability Proof
1. **Scheme-Wide Exit Load Scope:** Under Section IV.C of the Scheme Information Documents for Tata, Baroda, Helios, Quantum, Capitalmind, and Monarch, the load structure specifies redemption terms on units of the scheme without distinguishing between Direct and Regular plans or Growth and IDCW options.
2. **SEBI Liquid Fund Mandate:** For DSP Liquid Fund, the 7-day graded exit load is mandated by SEBI Master Circular for all liquid funds uniformly.
3. **Exchange Traded Exemption:** Zerodha CASE Liquid ETF has zero exit load because all liquidity is provided via the secondary stock exchange without AMC redemptions.

---

## 5. PROPOSED BATCH 1 EXECUTION PLAN (AWAITING HUMAN APPROVAL)

Once explicit human authorization is granted, the Controlled Pilot will execute the following isolated database mutations inside an atomic transaction:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ CONTROLLED PILOT BATCH 1 MUTATION TARGETS                                                        │
├────────────────────────────┬───────────────────────┬─────────────────────────────────────────────┤
│ Operation                  │ Target Entity / Table │ Description / Values                        │
├────────────────────────────┼───────────────────────┼─────────────────────────────────────────────┤
│ 1. Portfolio Metadata      │ `mutual_funds` (120377│ Set `portfolio_status` = 'PORTFOLIO_VERIFIED│
│    Update                  │ ICICI BAF Growth)     │ Set `aum_crores` = 71913.46, Date = Sep 2026│
├────────────────────────────┼───────────────────────┼─────────────────────────────────────────────┤
│ 2. Holdings Ingestion      │ `fund_holdings`       │ Insert exactly 217 atomic holdings          │
│                            │ (Scheme: 120377)      │ (213 ISIN securities + 4 Cash positions)    │
│                            │                       │ Reconciles to 100.00% net assets            │
├────────────────────────────┼───────────────────────┼─────────────────────────────────────────────┤
│ 3. Factsheet Metadata      │ `mutual_funds`        │ Populate verified `fund_manager` and        │
│    Enrichment              │ (31 target schemes)   │ `exit_load` strings from verified SIDs      │
│                            │                       │ (9 primary schemes + 22 companion plans)    │
├────────────────────────────┼───────────────────────┼─────────────────────────────────────────────┤
│ 4. Sync Log Creation       │ `batch_sync_logs`     │ Record pilot batch execution log            │
│                            │                       │ with execution time and source provenance   │
└────────────────────────────┴───────────────────────┴─────────────────────────────────────────────┘
```

---

## CONCLUSION

All safety requirements have been strictly fulfilled:
- Live database connection and identity confirmed (**`mf_tracker`** on `localhost:5432`).
- Baseline row counts perfectly match the 105,294-holding production baseline.
- A fresh, verified pre-import backup (`batch1_pre_import_backup_20261118_095500.sql`, 12.53 MB) is secured.
- All 22 companion plans are legally mapped with exact SID clauses.
- **Zero production data was modified.**

**STATUS: READY FOR HUMAN APPROVAL — CONTROLLED PILOT**  
*(Awaiting user command to execute Batch 1).*
