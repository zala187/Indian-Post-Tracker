# India Mutual Fund Portfolio & Reverse Holdings Tracker

> **A high-performance, full-stack financial analytics platform tracking 14,430 AMFI mutual fund schemes, 105,511 authentic monthly constituent holdings, and 3,732 master market securities with reverse cross-holding discovery.**

---

## 1. Project Overview & Architecture

The **India Mutual Fund Portfolio Tracker** is engineered to provide institutional-grade transparency into Indian mutual fund disclosures. Based strictly on official SEBI monthly portfolio filings (`.xlsx`/`.xls`) and the AMFI daily master NAV feed, the application enables bidirectional exploration between funds and their underlying portfolio assets (Equities, Debt instruments, Cash equivalents, and Fund-of-Funds units).

### High-Level Architecture
```
                           +-----------------------------------------------+
                           |          React 18 + Vite + Tailwind CSS       |
                           |          Frontend Client (Port :5173)         |
                           +-----------------------------------------------+
                                                  |
                                    REST API (JSON over HTTP)
                                                  v
                           +-----------------------------------------------+
                           |          Fastify 5 REST API Gateway           |
                           |          Backend Server (Port :5001)          |
                           +-----------------------------------------------+
                                                  |
                                         Prisma ORM (v6.4.1)
                                                  v
                           +-----------------------------------------------+
                           |        PostgreSQL 18.6 Relational Engine      |
                           |          Production DB: mf_tracker            |
                           +-----------------------------------------------+
```

---

## 2. Technology Stack

- **Backend Runtime:** Node.js (v22.17.1) with Fastify (v5.2.1)
- **Database Engine:** PostgreSQL 18.6 with Prisma ORM (v6.4.1)
- **Frontend Framework:** React (`^18.3.1`), Vite (`^6.0.1`), Tailwind CSS (`^3.4.16`), Lucide Icons (`^0.460.0`)
- **Security & Authorization:** Constant-time token comparison, RBAC (`COMPLIANCE_OFFICER`, `ADMIN`), least-privilege PostgreSQL roles (`mf_app_user`, `mf_readonly`)
- **Automated Testing:** 352 automated regression tests across 8 test suites (100% pass rate)

---

## 3. Four Core PDF Blueprint Screens

The frontend user experience delivers 4 interactive screens complying with the 9-page Developer Specification Blueprint:

### Screen 1: Mutual Funds Explorer (`/funds`)
- **URL Route:** `http://localhost:5173/funds`
- **Capabilities:**
  - Full catalog of 14,430 AMFI registered schemes with real-time pagination (10, 25, 50, 100 per page).
  - Search by Scheme Name or AMFI Scheme Code with debounced server-side querying.
  - Multi-select Category Pills and custom AMC Dropdown filter with live fund count badges.
  - Dual Range Sliders for Minimum/Maximum AUM (₹ Cr) and Expense Ratio (TER %).
  - Multi-column sorting (Scheme Name, Category, AUM, TER, NAV).
  - Single-click row navigation directly to Screen 2.

### Screen 2: Fund Detail Breakdown (`/funds/:id`)
- **URL Route:** `http://localhost:5173/funds/:id` (Resolves by internal database ID or canonical AMFI Scheme Code)
- **Capabilities:**
  - Overview Header Card: Fund Name, AMC, NAV, AUM (₹ Cr), Expense Ratio (%), Fund Manager, Benchmark.
  - Dynamic 3-Bar Asset Allocation Progress Line (Equity %, Debt %, Cash Equivalent %).
  - Top 10 Portfolio Concentration Bar Chart.
  - Complete Constituent Holdings Table with internal search, asset class filtering, and market values.
  - Direct clickable ISIN hyperlinks navigating seamlessly to Screen 3.

### Screen 3: Security Reverse Holding Analysis (`/securities/:isin`)
- **URL Route:** `http://localhost:5173/securities/:isin` (Resolves by uppercase 12-character ISIN)
- **Capabilities:**
  - Instrument Master Card: Company/Issuer Name, ISIN, Ticker Symbol, Industry/Sector, Asset Class Pill.
  - Aggregate Cross-Holding KPI Cards: Total Funds Holding Count and Aggregate Value in Crores (₹ Cr).
  - Reverse Holdings Table: Paginated list of every mutual fund in India holding that security.
  - Reciprocal Navigation: Clicking any holding fund navigates back to Screen 2.

### Screen 4: Admin Sync Logs & Telemetry (`/admin/sync-logs`)
- **URL Route:** `http://localhost:5173/admin/sync-logs`
- **Capabilities:**
  - Telemetry KPI Cards: Total Batches Processed, Success Rate %, Failed Ingestions, Last Ingestion Timestamp.
  - Execution Audit Ledger: Historical sync logs with status badges (`SUCCESS`, `FAILED`), record counts, and source filenames.
  - Server-side status filters (`ALL`, `SUCCESS`, `FAILED`) and AMC filters.
  - Idempotent Retry Modal: Presents failed candidate audit classifications with advisory-locking protection.

---

## 4. Installation & Local Setup Guide

### 4.1 Prerequisites
- **Node.js:** v18.0.0 or higher (v22.17.1 recommended)
- **PostgreSQL:** v14 or higher (v18.6 recommended on port 5435)
- **Git**

### 4.2 Installation
```bash
# Clone repository
git clone <repo-url>
cd Indian-Post-Tracker

# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
cd ..
```

### 4.3 Database Configuration
Ensure PostgreSQL is running on `localhost:5435`. Configure database users and apply Prisma migrations:
```bash
cd backend
# Generate Prisma Client
npx prisma generate

# Apply Migrations
npx prisma migrate deploy
```

---

## 5. Environment Variables Reference

Create a file named `backend/.env` with the following variables. **Never commit actual database credentials or API keys to version control.**

```ini
# Server Configuration
PORT=5001
HOST=127.0.0.1
NODE_ENV=production

# Database Connections (Least-Privilege Separation)
# Superuser connection (used only for administrative migrations and schema management)
DATABASE_URL="postgresql://<admin_user>:<admin_password>@localhost:5435/mf_tracker?schema=public"

# Application runtime connection (used by Fastify backend, restricted from DDL mutations)
APP_DATABASE_URL="postgresql://<app_user>:<app_password>@localhost:5435/mf_tracker?schema=public"

# Read-only audit connection (used for verification scripts, strictly blocked from INSERT/UPDATE/DELETE)
PROD_READONLY_DATABASE_URL="postgresql://<readonly_user>:<readonly_password>@localhost:5435/mf_tracker?schema=public"

# Isolated test database connection (used by automated integration and retry test suites)
ISOLATED_DATABASE_URL="postgresql://<isolated_user>:<isolated_password>@localhost:5435/mf_tracker_task4_isolated?schema=public"

# Security & RBAC Configuration
COMPLIANCE_API_KEY="<secure_random_hex_key>"
COMPLIANCE_OFFICER_ID="<designated-officer-id>"
COMPLIANCE_OFFICER_NAME="<designated-officer-full-name>"
COMPLIANCE_HMAC_SECRET="<separate_secure_random_hex_key_for_offline_packets>"
```

---

## 6. Execution Commands

### 6.1 Running the Servers
Open two terminal windows:

**Terminal 1 — Backend API Server:**
```bash
cd backend
npm start
# Server listens at http://127.0.0.1:5001
```

**Terminal 2 — Frontend Application:**
```bash
cd frontend
npm run dev
# Frontend accessible at http://127.0.0.1:5173
```

### 6.2 Production Compilation
```bash
cd frontend
npm run build
# Compiles clean production bundle to dist/ with 0 warnings
```

---

## 7. REST API Endpoint Reference

| Method | Endpoint | Description | Access Control |
| :---: | :--- | :--- | :---: |
| `GET` | `/api/health` | Service health status, database connection, uptime | Public |
| `GET` | `/api/freshness` | Portfolio data vintage, reporting month, verification counts | Public |
| `GET` | `/api/amcs` | List of all registered AMCs with active scheme counts | Public |
| `GET` | `/api/categories` | Mutual fund categories with count aggregations | Public |
| `GET` | `/api/funds` | Paginated schemes with search, filters, and multi-column sorting | Public |
| `GET` | `/api/funds/:id` | Detailed scheme view, asset allocation, and constituent holdings | Public |
| `GET` | `/api/securities/:isin`| Master security card with reverse mutual fund cross-holdings | Public |
| `GET` | `/api/sync-logs/summary`| Aggregated sync execution KPIs (success, failure, totals) | Public |
| `GET` | `/api/sync-logs` | Ingestion audit ledger with status and AMC filters | Public |
| `POST`| `/api/sync-logs/retry` | Advisory-locked idempotent retry of eligible failed candidates | `COMPLIANCE_OFFICER` |
| `GET` | `/api/admin/metadata/pending` | Staged factsheet metadata awaiting statutory approval | `COMPLIANCE_OFFICER` |
| `POST`| `/api/admin/metadata/approve/:id` | Compliance sign-off on staged fund manager / exit load | `COMPLIANCE_OFFICER` |
| `POST`| `/api/admin/metadata/promote/:id` | 7-gate promotion to production with immutable audit ledger | `ADMIN` |

---

## 8. Monthly Synchronization Engine

The monthly batch ingestion engine parses official SEBI monthly portfolio disclosures (`.xlsx` workbooks) downloaded from AMC statutory disclosure portals:

### Native Windows Task Scheduler Wrapper
The batch pipeline is wrapped in [`backend/run-monthly-sync.bat`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/run-monthly-sync.bat) with automated log rotation:
```cmd
backend\run-monthly-sync.bat
```

### Operational Guarantees
1. **Lockfile Concurrency Protection:** Atomic check on `backend/monthly-sync.lock` prevents overlapping runs.
2. **Rate Limiting & Throttling:** 400ms asynchronous throttle between AMC requests prevents target web server throttling.
3. **Fault Isolation:** Per-AMC `try/catch` boundaries ensure a failure in one AMC's workbook format does not abort processing of remaining AMCs.
4. **Monthly Holding Deduplication:** Enforced at the database level by composite unique constraint `(mutual_fund_id, security_id, portfolio_month)`.

---

## 9. Backup & Disaster Recovery Procedures

### 9.1 Database Backup
Execute a full PostgreSQL dump:
```bash
"C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" --dbname="postgresql://postgres:<password>@localhost:5432/mf_tracker" -n public --clean --if-exists --no-owner --no-privileges -f "backend/data/backups/production_backup.sql"
```

### 9.2 Database Restoration (Isolated Test Database Only)
> [!CAUTION]
> Never restore directly into the production database `mf_tracker`. Always restore into an isolated environment first:
```bash
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d mf_tracker_test_restore -f "backend/data/backups/production_backup.sql"
```

### 9.3 Verified Backup Artifacts on Disk
- **SQL Production Dump:** [`backend/data/backups/production_mf_tracker_final_backup_20261121_191500.sql`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/backups/production_mf_tracker_final_backup_20261121_191500.sql) (13,169,254 bytes)
- **Source Code Archive:** [`backend/data/backups/project_source_backup_20261121_191500.zip`](file:///C:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/data/backups/project_source_backup_20261121_191500.zip) (127,523,868 bytes)

---

## 10. Automated Regression Test Suites (352 Tests)

The platform is guarded by 352 automated regression tests across 8 distinct suites:

| Suite | Target File | Command | Tests | Status |
| :---: | :--- | :--- | :---: | :---: |
| **1** | Backend REST API | `node backend/scripts/test-api.js` | **95** | **PASS** |
| **2** | Factsheet Adapters Master Runner | `node backend/test/test_all_factsheet_suites.cjs` | **117** | **PASS** |
| **3** | Failed-Fund Retry & Ingestion | `node backend/scripts/test-retry-functionality.cjs` | **65** | **PASS** |
| **4** | Reporting Month Calculation | `node backend/scripts/test-reporting-month.js` | **33** | **PASS** |
| **5** | Admin Security & Metadata | `node backend/test/test_admin_metadata_endpoints.mjs` | **15** | **PASS** |
| **6** | Immutable Audit Trail | `node backend/test/test_immutable_audit_trail.cjs` | **14** | **PASS** |
| **7** | Database Foundation & Schema | `node backend/scripts/verify-db.js` | **7** | **PASS** |
| **8** | App Privilege Boundaries | `node backend/test/test_app_user_privilege_boundaries.cjs` | **6** | **PASS** |
| **Total** | | | **352** | **100.0% PASS** |

---

## 11. Known Limitations & Statutory Boundaries (REQ-13 & REQ-20)

In strict accordance with the SEBI Statutory Anti-Fabrication Mandate:

1. **REQ-13 (Registered AMC Coverage — PARTIAL):**
   - 56 AMCs are seeded in the database master table.
   - 16 target AMCs have fully verified constituent holdings (1,798 verified schemes in production).
   - The remaining 40 registered AMCs await official monthly portfolio disclosure workbook publication by their respective fund houses. Unverified schemes display an explicit statutory status of `PORTFOLIO_UNAVAILABLE`.
2. **REQ-20 (Metadata Completeness — PARTIAL):**
   - Daily NAV (100%), Category (100%), and TER (66.2%) are populated from official AMFI feeds.
   - Fund Manager names and Exit Load penalty terms are verified for 112 schemes with authentic Scheme Information Documents (SIDs).
   - For all remaining schemes, metadata is kept strictly `NULL` and renders as `"Unavailable"` rather than fabricating synthetic placeholder strings.

---

## 12. 48-Requirement Compliance Summary

- **PASS / FULLY VERIFIED:** **46 Requirements (95.83%)** (REQ-01 to REQ-12, REQ-14 to REQ-19, REQ-21 to REQ-48)
- **PARTIAL (DOCUMENTED LIMITATIONS):** **2 Requirements (4.17%)** (REQ-13 & REQ-20)
- **FAIL:** **0 Requirements (0.00%)**
- **BLOCKED:** **0 Requirements (0.00%)**
- **Arithmetic Total:** $$46 + 2 + 0 + 0 = 48 \quad (100.0\%)$$
