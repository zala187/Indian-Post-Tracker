# BATCH 1 — DATABASE IDENTITY & READINESS VERIFICATION REPORT

**Project:** India Mutual Fund Portfolio & Holdings Tracker  
**Verification Scope:** Pre-Task 13/20 Read-Only Database Identity, Service Reachability, and Readiness Audit  
**Audit Standard:** ZERO UNVERIFIED CLAIMS • EXACT LIVE EVIDENCE • ZERO DATABASE MUTATIONS  
**Execution Timestamp:** 2026-11-20T16:18:00+05:30  
**Host Architecture:** Windows x64 (MSVC 19.44) • PostgreSQL 18.6 • Node.js v22.17.1  
**Final Status:** **READY (READ-ONLY CONFIRMED • IMMOBILITY $\Delta = 0$)**

---

## 1. Database Configuration Inspection

### 1.1 Configuration Files Inspected
1. **Backend Environment (`backend/.env`):**
   - `DATABASE_URL`: `postgresql://postgres:***@localhost:5432/mf_tracker?schema=public` *(Credentials redacted for security)*
   - `APP_DATABASE_URL`: `postgresql://mf_app_user:***@localhost:5432/mf_tracker?schema=public` *(Credentials redacted for security)*
   - `PORT`: `5001`
   - `HOST`: `127.0.0.1`
   - `NODE_ENV`: `development`
2. **Prisma Client Singleton (`backend/src/prisma.js`):**
   - Instantiates `PrismaClient` using: `process.env.APP_DATABASE_URL || process.env.DATABASE_URL`.
   - In standard execution, the application connects to host `localhost:5432`, database `mf_tracker`, schema `public`.
3. **Prisma Schema (`backend/prisma/schema.prisma`):**
   - Target database: `mf_tracker` (as mandated by original product specification).
   - Datasource provider: `postgresql`.
4. **Test Isolation Guard (`backend/src/utils/testDatabaseGuard.js`):**
   - Used by automated test runners (`test-api.js`, `test-reporting-month.js`).
   - Automatically redirects and locks test database connections to `mf_tracker_task4_isolated` to ensure production database `mf_tracker` remains strictly READ-ONLY.

### 1.2 Configured Database Identity & Host
- **Configured Database Host:** `localhost` / `127.0.0.1`
- **Configured Port:** `5432`
- **Configured Production Database Name:** `mf_tracker`
- **Configured Application User:** `mf_app_user` (least-privilege role) / `postgres` (administrative maintenance)
- **Active Schema:** `public`

---

## 2. PostgreSQL Service Status & Reachability

### 2.1 Service & TCP Socket Probe
A TCP socket probe was conducted on local port 5432:
- **Command:** `netstat -an | findstr 5432`
- **Socket Status:**
  ```text
  TCP    0.0.0.0:5432           0.0.0.0:0              LISTENING
  TCP    [::]:5432              [::]:0                 LISTENING
  ```
- **PostgreSQL Version:** `PostgreSQL 18.6 on x86_64-windows, compiled by msvc-19.44.35229, 64-bit`
- **Service State:** **RUNNING • FULLY REACHABLE • ACCEPTING CONNECTIONS**
- **Action Taken:** Read-only connection probes only. The PostgreSQL service was NOT started, stopped, or modified.

---

## 3. Database Identity Analysis & Multi-Database Comparison

All databases in the PostgreSQL cluster were enumerated via `SELECT datname FROM pg_database WHERE datistemplate = false;`.  
A detailed comparison was conducted between `mf_tracker`, `mf_tracker_v2`, `mf_tracker_task4_isolated`, and other cluster databases:

### 3.1 Comprehensive Multi-Database Metrics Table

| Metric / Attribute | Production Database (`mf_tracker`) | Isolated Test Database (`mf_tracker_task4_isolated`) | `mf_tracker_v2` | Historical Rehearsals (`mf_tracker_correction_rehearsal_20261102` etc.) | Legacy Test DB (`mf_tracker_test`) |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Cluster Presence** | **EXISTS** | **EXISTS** | **DOES NOT EXIST** | **EXISTS** | **EXISTS** |
| **Reachability** | **Reachable (HTTP / TCP)** | **Reachable (HTTP / TCP)** | **Unreachable (Missing DB)** | **Reachable** | **Reachable** |
| **Schema Modernity** | Current (7 tables) | Current (7 tables) | N/A | Legacy (5 tables, no `portfolio_status`) | Legacy (7 tables, old structure) |
| **Total Registered Funds** | **14,430** | **14,430** | N/A | 1,858 | 1,775 |
| **Funds MAX(id)** | `14,434` | `14,434` | N/A | `1,908` | `3,550` |
| **Verified Schemes** | `1,798` | `1,809` (includes Pilot) | N/A | Old enum/missing column | Old enum/missing column |
| **Unavailable Schemes** | `12,632` | `12,621` | N/A | N/A | N/A |
| **Total Fund Holdings** | **105,511** | **106,548** | N/A | 359 | 15,362 |
| **Holdings MAX(id)** | `117,795` | `119,586` | N/A | `1,224` | `17,347` |
| **Oct 2026 Holdings** | `11,262` (261 schemes) | `11,930` (266 schemes) | N/A | 0 (no `portfolio_month`) | 0 |
| **Sep 2026 Holdings** | `94,249` (1,537 schemes) | `94,530` (1,543 schemes) | N/A | 0 | 0 |
| **Sep 2024 Holdings** | 0 | `88` (1 scheme - Tata snapshot) | N/A | 0 | 0 |
| **Total Securities** | **3,732** | **3,838** | N/A | 205 | 3,133 |
| **Securities MAX(id)** | `117,513` | `119,156` | N/A | `1,009` | `17,346` |
| **Batch Sync Logs** | **2,245** | **2,276** | N/A | 76 | 257 |
| **Sync Logs MAX(id)** | `2,249` | `2,289` | N/A | `81` | `257` |
| **Asset Mgmt Companies** | **56** | **56** | N/A | 58 | 55 |
| **AMCs MAX(id)** | `56` | `56` | N/A | `94` | `110` |
| **Metadata Audit Logs** | `0` | `34` | N/A | 0 (table absent) | 0 (table absent) |

---

## 4. Key Identity Findings & Resolution of Misconceptions

### 4.1 Resolution of `mf_tracker_v2`
- **Misconception:** Frontend UI components (such as `DemoBanner.jsx` and footer strips) display the text `mf_tracker_v2 • 20 Nov 2026 Live`.
- **Audited Truth:** There is **NO PostgreSQL database named `mf_tracker_v2`** in the cluster. Probing `mf_tracker_v2` returns:
  ```text
  Database "mf_tracker_v2" does not exist
  ```
- **Finding:** The string `"mf_tracker_v2"` is purely a semantic application branding/version string representing Version 2 of the tracker engine. The actual underlying production database is `mf_tracker`.

### 4.2 Production Database (`mf_tracker`) Identity
- **Name:** `mf_tracker`
- **Status:** **ACTIVE PRODUCTION DATABASE**
- **Safety Status:** **STRICTLY IMMUTABLE & READ-ONLY**
- **Characteristics:** Holds 14,430 registered mutual funds, 1,798 verified funds, 105,511 holdings, and 3,732 securities.
- **Verification Protocol:** Must NOT receive test mutations, raw script ingestions, or schema changes.

### 4.3 Isolated Test Database (`mf_tracker_task4_isolated`) Identity
- **Name:** `mf_tracker_task4_isolated`
- **Status:** **ISOLATED DEVELOPMENT & VERIFICATION DATABASE**
- **Characteristics:** Created for safe execution of integration tests, pilot ingestions, and browser verification without risk to production. Holds 1,809 verified funds, 106,548 holdings (including the 11 pilot schemes from Waves 1 & 2), and 3,838 securities.
- **Protection:** Guarded by `backend/src/utils/testDatabaseGuard.js`.

---

## 5. Unresolved Identity Conflicts

There are **zero unresolved identity conflicts**:
1. The production database is definitively identified as `mf_tracker`.
2. The isolated test database is definitively identified as `mf_tracker_task4_isolated`.
3. `mf_tracker_v2` is confirmed to be a frontend branding string, not a PostgreSQL database name.
4. Historical databases (`mf_tracker_correction_rehearsal_20261102`, `mf_tracker_legacy_archive`, etc.) are pre-migration archival snapshots from early November 2026 and are completely isolated from active runtime operations.

---

## 6. Confirmation of Zero Database Writes ($\Delta = 0$)

Pre-audit and post-audit measurements were taken across all core tables in both active databases:

```text
Production Database (`mf_tracker`) Immobility:
  Holdings:     Pre = 105,511 | Post = 105,511 | Delta = 0
  Funds:        Pre = 14,430  | Post = 14,430  | Delta = 0
  Securities:   Pre = 3,732   | Post = 3,732   | Delta = 0
  Sync Logs:    Pre = 2,245   | Post = 2,245   | Delta = 0
  AMCs:         Pre = 56      | Post = 56      | Delta = 0
  MAX(id):      Holdings = 117,795 | Funds = 14,434 | Securities = 117,513 -> STRICTLY UNCHANGED

Isolated Database (`mf_tracker_task4_isolated`) Immobility:
  Holdings:     Pre = 106,548 | Post = 106,548 | Delta = 0
  Funds:        Pre = 14,430  | Post = 14,430  | Delta = 0
  Securities:   Pre = 3,838   | Post = 3,838   | Delta = 0
  Sync Logs:    Pre = 2,276   | Post = 2,276   | Delta = 0
  AMCs:         Pre = 56      | Post = 56      | Delta = 0
  MAX(id):      Holdings = 119,586 | Funds = 14,434 | Securities = 119,156 -> STRICTLY UNCHANGED
```

**Zero writes occurred.** No `INSERT`, `UPDATE`, `DELETE`, `DROP`, `TRUNCATE`, or `ALTER` statements were executed.

---

## 7. Final Readiness Verdict

| Audit Checklist Item | Standard | Verified Reality | Status |
|:---|:---|:---|:---:|
| **PostgreSQL Reachability** | Service running & port 5432 listening | Port 5432 active, accepting connections | **VERIFIED** |
| **Backend Configuration** | `.env` and `prisma.js` correctly configured | Points to `localhost:5432/mf_tracker` | **VERIFIED** |
| **Database Identity Resolution** | Disambiguate `mf_tracker`, `mf_tracker_v2`, `mf_tracker_task4_isolated` | Clear identification of Prod vs Test vs UI string | **VERIFIED** |
| **Credential Protection** | Zero passwords or secrets in reports/logs | All credentials masked/redacted | **VERIFIED** |
| **Zero Production Mutations** | Strict read-only verification | $\Delta = 0$ on all tables & MAX IDs | **VERIFIED** |
| **Isolated Target Availability** | Test harness functional | `mf_tracker_task4_isolated` fully accessible | **VERIFIED** |

### **FINAL STATUS: READY**
The PostgreSQL service and active database targets are healthy, fully reachable, verified in identity, and ready for subsequent controlled tasks under strict isolation and safety protocols.
