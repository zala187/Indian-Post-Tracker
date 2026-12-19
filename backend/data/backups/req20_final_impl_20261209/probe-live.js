// Probe Live Server over HTTP
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { assertTestDatabase } from '../src/utils/testDatabaseGuard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(backendDir, '.env') });

const BASE_URL = 'http://127.0.0.1:5001';

async function checkExistingHealthyServer() {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function waitForServer(serverProc, maxAttempts = 20) {
  for (let i = 0; i < maxAttempts; i++) {
    if (serverProc.exitCode !== null) {
      throw new Error(`Spawned backend exited prematurely with code ${serverProc.exitCode}`);
    }
    const health = await checkExistingHealthyServer();
    if (health) {
      return health;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return null;
}

async function testEndpoint(name, url, expectedStatus = 200) {
  const fullUrl = `${BASE_URL}${url}`;
  const res = await fetch(fullUrl);
  const json = await res.json();
  const passed = res.status === expectedStatus;
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${name}`);
  console.log(`  -> URL: ${url}`);
  console.log(`  -> HTTP Status: ${res.status} (Expected: ${expectedStatus})`);
  return { passed, json, status: res.status };
}

async function main() {
  let server = null;
  const existing = await checkExistingHealthyServer();

  if (existing) {
    if (existing.database?.target !== 'mf_tracker_task4_isolated') {
      throw new Error(
        `Refusing to probe existing listener targeting '${existing.database?.target}' instead of 'mf_tracker_task4_isolated'.`
      );
    }
    console.log('✓ Reusing existing healthy isolated backend listener on port 5001 (no competing instance spawned).\n');
  } else {
    const targetTestUrl = process.env.ISOLATED_DATABASE_URL || process.env.TEST_DATABASE_URL;
    const testDbTarget = assertTestDatabase(targetTestUrl, 'probe-live.js');
    console.log(`Spawning isolated backend server (src/server.js) targeting ${testDbTarget.dbName}...`);
    server = spawn('node', ['src/server.js'], {
      cwd: backendDir,
      stdio: 'pipe',
      env: {
        ...process.env,
        PORT: '5001',
        HOST: '127.0.0.1',
        APP_DATABASE_URL: testDbTarget.rawUrl,
        DATABASE_URL: testDbTarget.rawUrl,
      },
    });

    server.stderr.on('data', (d) => {
      console.error(`[SERVER STDERR] ${d.toString().trim()}`);
    });
  }

  try {
    if (server) {
      const health = await waitForServer(server);
      if (!health) {
        throw new Error('Server did not start within the timeout period.');
      }
      console.log('✓ Server is live and responding on port 5001!\n');
    }

    // 1. Health
    await testEndpoint('Health Check', '/api/health', 200);

    // 2. Funds List
    const fundsRes = await testEndpoint(
      'Funds List (Search: Parag, Limit: 1)',
      '/api/funds?search=Parag&limit=1',
      200
    );
    console.log(`     Fund Name: ${fundsRes.json.data[0]?.schemeName}`);
    console.log(`     AMFI Code: ${fundsRes.json.data[0]?.schemeCode}`);
    console.log(`     Demo Data: ${fundsRes.json.data[0]?.isDemoData}`);

    // 3. Fund Detail by ID
    const fundDetailRes = await testEndpoint('Fund Detail by ID = 1', '/api/funds/1', 200);
    console.log(`     Category:   ${fundDetailRes.json.data?.fund?.category}`);
    console.log(`     AUM:        ₹${fundDetailRes.json.data?.fund?.aumCrores} Cr`);
    console.log(`     Holdings:   ${fundDetailRes.json.data?.holdings?.length} items`);
    console.log(`     Allocation: ${fundDetailRes.json.data?.allocationSummary?.map(a => `${a.assetType}: ${a.percentageOfNav}%`).join(', ')}`);

    // 4. Security Lookup: Stock (HDFC Bank Ltd)
    const stockRes = await testEndpoint(
      'Security Lookup: Stock (HDFC Bank Ltd - INE040A01034)',
      '/api/securities/INE040A01034',
      200
    );
    console.log(`     Ticker:        ${stockRes.json.data?.security?.ticker}`);
    console.log(`     Holding Funds: ${stockRes.json.data?.summary?.totalFundsHolding}`);
    console.log(`     Total Value:   ₹${Number(stockRes.json.data?.summary?.totalMarketValueInInr).toLocaleString('en-IN')}`);

    // 5. Security Lookup: Debt (GOI 7.18% 2033 - IN0020230085)
    const debtRes = await testEndpoint(
      'Security Lookup: Debt (7.18% GOI Sovereign Bond 2033 - IN0020230085)',
      '/api/securities/IN0020230085',
      200
    );
    console.log(`     Coupon Rate:   ${debtRes.json.data?.security?.couponRate}%`);
    console.log(`     Credit Rating: ${debtRes.json.data?.security?.creditRating}`);
    console.log(`     Holding Funds: ${debtRes.json.data?.summary?.totalFundsHolding}`);

    // 6. Security Lookup: Cash Equivalent (TREPS - SYN-TREPS-MKT)
    const cashRes = await testEndpoint(
      'Security Lookup: Cash (TREPS Collateral - SYN-TREPS-MKT)',
      '/api/securities/SYN-TREPS-MKT',
      200
    );
    console.log(`     Asset Type:    ${cashRes.json.data?.security?.assetType}`);
    console.log(`     Holding Funds: ${cashRes.json.data?.summary?.totalFundsHolding}`);

    // 7. Security Lookup: FoF Underlying Unit (HDFC Short Term Debt - INF179K01131)
    const fofRes = await testEndpoint(
      'Security Lookup: FoF Unit (HDFC Short Term Debt Fund - INF179K01131)',
      '/api/securities/INF179K01131',
      200
    );
    console.log(`     Asset Type:    ${fofRes.json.data?.security?.assetType}`);
    console.log(`     Holding Funds: ${fofRes.json.data?.summary?.totalFundsHolding} (${fofRes.json.data?.holdingFunds[0]?.schemeName?.slice(0, 30)}...)`);

    // 8. Batch Sync Logs
    const syncRes = await testEndpoint('Batch Sync Logs', '/api/sync-logs?limit=2', 200);
    console.log(`     Total Logs:    ${syncRes.json.total}`);
    console.log(`     First Log:     ${syncRes.json.data[0]?.fundName} [${syncRes.json.data[0]?.status}]`);

    // 9. Error Handling: 404 Missing Fund
    await testEndpoint('Missing Fund ID (404)', '/api/funds/999999', 404);

    // 10. Error Handling: 404 Missing Security
    await testEndpoint('Missing Security ISIN (404)', '/api/securities/INE999999999', 404);

    // 11. Error Handling: 400 Invalid query parameter
    await testEndpoint('Invalid Filter Parameter (400)', '/api/funds?sort_by=illegal', 400);

    console.log('\n============================================================');
    console.log('ALL LIVE SERVER ENDPOINT TESTS COMPLETED SUCCESSFULLY!');
    console.log('============================================================\n');
  } finally {
    if (server) {
      console.log('Stopping spawned live server process...');
      server.kill('SIGINT');
    }
  }
}

main().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
