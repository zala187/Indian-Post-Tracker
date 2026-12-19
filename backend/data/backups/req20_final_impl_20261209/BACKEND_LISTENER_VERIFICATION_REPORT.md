# Backend Listener Stability & Verification Report

- **Verification Date:** `2026-12-09` (`2026-12-08`–`2026-12-09` IST)
- **Target Service:** Fastify 5 Backend (`backend/src/server.js`)
- **Expected Endpoint:** `http://127.0.0.1:5001/api/health`
- **Intended Database:** `mf_tracker_task4_isolated` (PostgreSQL `18.6` on `127.0.0.1:5435`)
- **Production Database Status (`mf_tracker`):** **STRICT READ-ONLY • ZERO MUTATIONS (`verify-db.js` 7/7 PASS, `verify_prod_untouched_7e.cjs` unchanged)**

---

## 1. Initial Listener Inspection & Observed PID Instability

### Step 1A — Initial Host Listener Observation (`2026-12-08T22:53:41+05:30`)
```powershell
Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue | ForEach-Object {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId = $($_.OwningProcess)"
  [PSCustomObject]@{ LocalAddress=$_.LocalAddress; LocalPort=$_.LocalPort; State=$_.State; PID=$_.OwningProcess; ParentPID=$p.ParentProcessId; Name=$p.Name; ExecutablePath=$p.ExecutablePath; CommandLine=$p.CommandLine; CreationDate=$p.CreationDate }
} | Format-List
```
Observed output:
- `LocalAddress`: `127.0.0.1`
- `LocalPort`: `5001`
- `State`: `Listen`
- `PID`: `26396` (`ParentPID`: `30680`, `powershell.exe` spawned by `language_server.exe` PID `23156`)
- `ExecutablePath`: `C:\Program Files\nodejs\node.exe`
- `CommandLine`: `"C:\Program Files\nodejs\node.exe" backend/src/server.js`
- `CreationDate`: `12/8/2026 10:37:09 PM`

### Step 1B — Observed PID Change (`2026-12-08T22:58:38+05:30`)
During initial probing, `/api/health` uptime reset from `1122s` (`PID 26396`) to `58s`, and `Get-NetTCPConnection -LocalPort 5001` confirmed PID changed to **`32724`** (`CreationDate: 12/8/2026 10:58:38 PM`, `ParentPID: 25812` -> `powershell.exe` spawned by `language_server.exe` `23156`).

### Step 1C — IPv4 vs IPv6 Binding Check
```powershell
node -e "(async()=>{ for (const host of ['127.0.0.1','localhost','[::1]']) { ... } })()"
```
Observed output:
- `127.0.0.1` -> `HTTP 200` (`mf_tracker_task4_isolated`)
- `localhost` -> `HTTP 200` (`mf_tracker_task4_isolated`)
- `[::1]` -> `ECONNREFUSED` (expected, because `HOST=127.0.0.1` binds strictly to IPv4 loopback, matching `frontend/vite.config.js` proxy `http://127.0.0.1:5001`).

---

## 2. Root Causes Identified & Fixes Implemented

1. **ESM Static Import Hoisting & CWD-Dependent `dotenv.config()` (`backend/src/server.js`):**
   - `dotenv.config()` previously executed *after* hoisted static ESM imports (`buildApp`, `prisma`), and without a `path` argument (failing with `ENOENT` on `<repo-root>/.env` when launched from repo root as `node backend/src/server.js`, only masked by `@prisma/client` side-effect loading).
   - **Fix:** Added [backend/src/env.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/env.js) using `path.resolve(__dirname, '../.env')` and imported it first in [backend/src/server.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/src/server.js), ensuring deterministic `.env` loading from any working directory before `prisma.js` or `PORT`/`HOST` resolution while preserving caller-injected overrides (`override: false`).
2. **Unnecessary Pino Worker-Thread Transport on Windows (`backend/src/server.js`):**
   - Dev logger previously configured `transport: { target: 'pino/file', options: { destination: 1 } }`, spawning a background `thread-stream` worker thread for stdout.
   - **Fix:** Removed the worker-thread transport so Fastify's built-in Pino logger writes directly to stdout.
3. **Missing Graceful Shutdown Guard, Exception Handlers, and `EADDRINUSE` Diagnostics (`backend/src/server.js`):**
   - Added idempotent `shutdown(reason, exitCode)` with `isShuttingDown` guard and 5s `.unref()` timeout timer, handling `SIGINT`, `SIGTERM`, `SIGBREAK`, `unhandledRejection`, and `uncaughtException` cleanly without exposing secrets.
   - Added explicit `EADDRINUSE` detection (`Refusing to start a competing backend instance`) and `await prisma.$disconnect()` cleanup on startup failure.
4. **Competing-Instance Spawning in Probe Script (`backend/scripts/probe-live.js`):**
   - Previously `probe-live.js` unconditionally spawned `node src/server.js` on port `5001` even when a healthy listener already owned `5001` (causing `EADDRINUSE` exits while `waitForServer()` probed the pre-existing PID).
   - **Fix:** Updated [probe-live.js](file:///c:/Users/zalam/OneDrive/Documents/Anti/Indian-Post-Tracker/backend/scripts/probe-live.js) to check `http://127.0.0.1:5001/api/health` first and reuse an already-healthy `mf_tracker_task4_isolated` listener instead of spawning a competing process, and enforce `testDatabaseGuard` when spawning a new isolated server.

### Isolated Lifecycle Verification (`PORT=5099`)
Command:
```powershell
node C:\Users\zalam\.gemini\antigravity\brain\8a77eeb8-f9a5-42eb-a2c0-1fde29f9d4dd\scratch\test_server_lifecycle.cjs
```
Output:
```text
[1] Starting server.js from repo root on test port 5099
[1] PASS health: {"status":"healthy","service":"mf-tracker-backend","timestamp":"2026-12-08T17:37:47.753Z","database":{"status":"connected","target":"mf_tracker_task4_isolated"},"uptimeSeconds":1,"version":"1.0.0"}
[2] Testing EADDRINUSE refusal on same port 5099
[2] PASS competing instance exited with code: 1 msg: [STARTUP ERROR] Port 5099 on 127.0.0.1 is already in use by another listener. Refusing to start a competing backend instance.
[3] PASS primary instance still healthy after competing attempt, uptime: 3
[4] Testing graceful SIGINT shutdown...
[4] PASS s1 exited cleanly with code: null
```

---

## 3. Current Active Listener Verification (`2026-12-09`)

- **LocalAddress / Port:** `127.0.0.1:5001` (`State: Listen`, single listener)
- **PID:** `18588` (`ParentPID: 21068` -> `powershell.exe -Command "... node backend/src/server.js"`, `ParentPID: 3408`)
- **ExecutablePath:** `C:\Program Files\nodejs\node.exe`
- **CommandLine:** `"C:\Program Files\nodejs\node.exe" backend/src/server.js`
- **CreationDate:** `12/9/2026 8:55:15 AM`
- **Competing-instance EADDRINUSE check (`task-187`):** Exited cleanly with code `1` (`[STARTUP ERROR] Port 5001 on 127.0.0.1 is already in use by another listener. Refusing to start a competing backend instance.`) without disturbing `PID 18588`.

---

## 4. Controlled Stability Test (`65s` Observation Window, `13` Probes)

Command:
```powershell
for ($i=1; $i -le 13; $i++) {
  $ts = (Get-Date).ToString('o')
  $conn = Get-NetTCPConnection -LocalPort 5001 -State Listen -ErrorAction SilentlyContinue
  $owningPid = ($conn | Select-Object -ExpandProperty OwningProcess) -join ','
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $resp = Invoke-WebRequest -Uri http://127.0.0.1:5001/api/health -UseBasicParsing -TimeoutSec 5
  $sw.Stop()
  $j = $resp.Content | ConvertFrom-Json
  Write-Output ("#{0:D2} {1} PID={2} HTTP={3} Latency={4}ms DB={5} Uptime={6}s" -f $i, $ts, $owningPid, $resp.StatusCode, $sw.ElapsedMilliseconds, $j.database.target, $j.uptimeSeconds)
  if ($i -lt 13) { Start-Sleep -Seconds 5 }
}
```
Recorded results (`0` errors, `0` PID changes):
```text
#01 2026-12-09T08:56:10.7014886+05:30 PID=18588 HTTP=200 Latency=58ms DB=mf_tracker_task4_isolated Uptime=56s
#02 2026-12-09T08:56:16.9872488+05:30 PID=18588 HTTP=200 Latency=12ms DB=mf_tracker_task4_isolated Uptime=62s
#03 2026-12-09T08:56:22.3771842+05:30 PID=18588 HTTP=200 Latency=11ms DB=mf_tracker_task4_isolated Uptime=67s
#04 2026-12-09T08:56:27.8042553+05:30 PID=18588 HTTP=200 Latency=11ms DB=mf_tracker_task4_isolated Uptime=73s
#05 2026-12-09T08:56:33.1813343+05:30 PID=18588 HTTP=200 Latency=26ms DB=mf_tracker_task4_isolated Uptime=78s
#06 2026-12-09T08:56:38.6415449+05:30 PID=18588 HTTP=200 Latency=18ms DB=mf_tracker_task4_isolated Uptime=83s
#07 2026-12-09T08:56:44.1068931+05:30 PID=18588 HTTP=200 Latency=29ms DB=mf_tracker_task4_isolated Uptime=89s
#08 2026-12-09T08:56:49.4772559+05:30 PID=18588 HTTP=200 Latency=18ms DB=mf_tracker_task4_isolated Uptime=94s
#09 2026-12-09T08:56:54.8326978+05:30 PID=18588 HTTP=200 Latency=24ms DB=mf_tracker_task4_isolated Uptime=100s
#10 2026-12-09T08:57:00.2616049+05:30 PID=18588 HTTP=200 Latency=26ms DB=mf_tracker_task4_isolated Uptime=105s
#11 2026-12-09T08:57:05.7236106+05:30 PID=18588 HTTP=200 Latency=12ms DB=mf_tracker_task4_isolated Uptime=110s
#12 2026-12-09T08:57:11.0862922+05:30 PID=18588 HTTP=200 Latency=18ms DB=mf_tracker_task4_isolated Uptime=116s
#13 2026-12-09T08:57:16.4625737+05:30 PID=18588 HTTP=200 Latency=20ms DB=mf_tracker_task4_isolated Uptime=121s
```
Post-regression check (`08:59:48 IST`): `PID=18588`, `HTTP=200`, `database.target="mf_tracker_task4_isolated"`, `uptimeSeconds=273`.

*(Scope note: This controlled test demonstrates stability over the observed `65s`–`273s` runtime window under local probing; multi-day/production uptime is outside a single session's observation window and depends on the host supervisor keeping the single daemon running.)*

---

## 5. Regression Tests & Production-Unchanged Verification (`2026-12-09`)

| Command | Scope | Result | Exact Observed Output |
| :--- | :--- | :---: | :--- |
| `node scripts/test-api.js` | Fastify API routes, filters, CORS, validation | **95 / 95 PASS** | `TEST SUMMARY: Total: 95 | Passed: 95 | Failed: 0` |
| `node scripts/test-reporting-month.js` | Dynamic prev-month & partition invariants | **46 / 46 PASS** | `TEST SUMMARY: Total: 46 | Passed: 46 | Failed: 0` |
| `node scripts/test-task23a.js` | AUM semantics & global pagination dedup | **34 / 34 PASS** | `TASK 23A SUMMARY: Total: 34 | Passed: 34 | Failed: 0` |
| `node scripts/test-task23b.js` | Null AUM & family corpus isolation | **32 / 32 PASS** | `TASK 23B SUMMARY: Total: 32 | Passed: 32 | Failed: 0` |
| `node --test test/test_req13_req20_classification.mjs` | 8-category classification & metadata | **37 / 37 PASS** | `SUMMARY: Total=37 | Passed=37 | Failed=0` |
| `node test/test_metadata_approval_workflow.cjs` | 7 statutory promotion gates & RBAC | **13 / 13 PASS** | `ALL 13 OF 13 TESTS PASSED CLEANLY!` |
| `node --test test/test_secret_hygiene.mjs` | `.gitignore`, `.env.example`, zero secret leaks | **4 / 4 PASS** | `tests 4 | pass 4 | fail 0` |
| `node scripts/probe-live.js` | Live `:5001` HTTP probes (reused `PID 18588`) | **10 / 11 PASS** | `INF179K01131` FoF lookup returned `404` (ISIN absent in isolated DB; `INF879O01068` returns `200` in `test-api.js`) |
| `node test/test_admin_metadata_endpoints.mjs` | Admin metadata endpoints | **6 passed, 1 FAIL** | Failed at line 95 (`404 !== 200`, `0 pending records` in current staging JSON) |
| `node scripts/verify-db.js` | Prod `mf_tracker` read-only (`mf_readonly`) | **7 / 7 PASS** | `AMCs: 56`, `Mutual Funds: 14430`, `Securities: 3732`, `Fund Holdings: 105511`, `Batch Sync Logs: 2246` |
| `node -e "require('dotenv').config(); require('./scripts/verify_prod_untouched_7e.cjs')"` | Prod `mf_tracker` immutability snapshot | **PASS (0 delta)** | `holdings: 105511, funds: 14430, verified: 1798, securities: 3732, syncLogs: 2246, auditLogs: 0, maxHolding: id 117795, maxLog: id 2250` |
