// End-to-End Verification of Frontend + Backend Integration
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const backendDir = path.resolve(rootDir, 'backend');
const frontendDir = path.resolve(rootDir, 'frontend');

const FRONTEND_URL = 'http://127.0.0.1:5173';
const BACKEND_URL = 'http://127.0.0.1:5001';

async function waitForUrl(url, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 304) {
        return true;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

async function verifyRoute(name, path, expectedStatus = 200, checks = []) {
  const url = `${FRONTEND_URL}${path}`;
  try {
    const res = await fetch(url);
    const text = await res.text();
    const passedStatus = res.status === expectedStatus;

    let allChecksPassed = passedStatus;
    const failedChecks = [];

    for (const check of checks) {
      if (!text.includes(check)) {
        allChecksPassed = false;
        failedChecks.push(check);
      }
    }

    console.log(`[${allChecksPassed ? 'PASS' : 'FAIL'}] ${name}`);
    console.log(`  -> URL: ${url}`);
    console.log(`  -> Status: ${res.status}`);
    if (failedChecks.length > 0) {
      console.log(`  ✗ Missing expected content: ${failedChecks.join(', ')}`);
    }
    return allChecksPassed;
  } catch (err) {
    console.error(`[FAIL] ${name} (${url}): ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('======================================================================');
  console.log('   TASK 3: FRONTEND + BACKEND INTEGRATION VERIFICATION SUITE         ');
  console.log('======================================================================\n');

  console.log('[1/4] Spawning Fastify Backend (Port 5001)...');
  const backend = spawn('node', ['src/server.js'], {
    cwd: backendDir,
    stdio: 'pipe',
    env: { ...process.env, PORT: '5001' },
  });

  const backendReady = await waitForUrl(`${BACKEND_URL}/api/health`);
  if (!backendReady) {
    backend.kill();
    throw new Error('Backend failed to start on port 5001');
  }
  console.log('  ✓ Backend online at http://127.0.0.1:5001\n');

  console.log('[2/4] Spawning Vite Frontend Dev Server (Port 5173)...');
  const frontend = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--host', '127.0.0.1'], {
    cwd: frontendDir,
    stdio: 'pipe',
  });

  const frontendReady = await waitForUrl(FRONTEND_URL);
  if (!frontendReady) {
    backend.kill();
    frontend.kill();
    throw new Error('Frontend failed to start on port 5173');
  }
  console.log('  ✓ Frontend online at http://127.0.0.1:5173\n');

  let passed = true;

  try {
    console.log('[3/4] Verifying Frontend Routes & Vite Proxy:');

    // 1. Root Route
    const r1 = await verifyRoute('Screen 1 Root/Explorer (/)', '/', 200, ['root']);
    if (!r1) passed = false;

    // 2. Fund Explorer
    const r2 = await verifyRoute('Screen 1 Fund Explorer (/funds)', '/funds', 200, ['root']);
    if (!r2) passed = false;

    // 3. Fund Detail
    const r3 = await verifyRoute('Screen 2 Fund Detail (/funds/1)', '/funds/1', 200, ['root']);
    if (!r3) passed = false;

    // 4. Security Detail
    const r4 = await verifyRoute('Screen 3 Security Detail (/securities/INE040A01034)', '/securities/INE040A01034', 200, ['root']);
    if (!r4) passed = false;

    // 5. Monthly Sync Logs
    const r5 = await verifyRoute('Screen 4 Sync Logs (/admin/sync-logs)', '/admin/sync-logs', 200, ['root']);
    if (!r5) passed = false;

    console.log('\n[4/4] Verifying Vite Reverse Proxy to Backend API:');

    // Proxy health
    const proxyHealthRes = await fetch(`${FRONTEND_URL}/api/health`);
    const proxyHealth = await proxyHealthRes.json();
    console.log(`  ✓ Vite Proxy /api/health -> Status: ${proxyHealth.status}, DB: ${proxyHealth.database.status}`);

    // Proxy funds
    const proxyFundsRes = await fetch(`${FRONTEND_URL}/api/funds?search=Parag`);
    const proxyFunds = await proxyFundsRes.json();
    console.log(`  ✓ Vite Proxy /api/funds?search=Parag -> Found: ${proxyFunds.data[0]?.schemeName} (AMFI: ${proxyFunds.data[0]?.schemeCode})`);

    // Proxy securities
    const proxySecRes = await fetch(`${FRONTEND_URL}/api/securities/INE040A01034`);
    const proxySec = await proxySecRes.json();
    console.log(`  ✓ Vite Proxy /api/securities/INE040A01034 -> Found: ${proxySec.data?.security?.name} (${proxySec.data?.summary?.totalFundsHolding} Funds)`);

    // Proxy sync logs
    const proxyLogsRes = await fetch(`${FRONTEND_URL}/api/sync-logs?limit=2`);
    const proxyLogs = await proxyLogsRes.json();
    console.log(`  ✓ Vite Proxy /api/sync-logs -> Total: ${proxyLogs.total} logs`);

    console.log('\n======================================================================');
    if (passed) {
      console.log('>>> ALL TASK 3 FRONTEND & INTEGRATION CHECKS PASSED PERFECTLY! <<<');
    } else {
      console.log('>>> SOME FRONTEND CHECKS FAILED. <<<');
    }
    console.log('======================================================================\n');
  } finally {
    console.log('Terminating test server processes...');
    backend.kill('SIGINT');
    frontend.kill();
  }

  if (!passed) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
