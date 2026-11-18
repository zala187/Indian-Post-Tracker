const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.resolve(rootDir, 'backend');
const frontendDir = path.resolve(rootDir, 'frontend');
const evidenceDir = path.resolve(rootDir, 'task28_evidence');
const brainEvidenceDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\task28_evidence';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\scratch\\chrome-task28a-profile';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
if (!fs.existsSync(brainEvidenceDir)) fs.mkdirSync(brainEvidenceDir, { recursive: true });
if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });

async function waitForUrl(url, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 304) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function main() {
  console.log('======================================================================');
  console.log('   TASK 28A: LIVE BROWSER RE-TEST OF 3 REPAIRED DEFECTS (CDP)        ');
  console.log('======================================================================\n');

  let backendProc = null;
  let frontendProc = null;
  let chromeProc = null;
  let ws = null;

  const results = {
    defect1_fof_isin: { status: 'PENDING' },
    defect2_retry: { status: 'PENDING' },
    defect3_family_aum_sort: { status: 'PENDING' },
    networkFailures: [],
    consoleErrors: []
  };

  try {
    // 1. Ensure backend is running
    const backendUp = await waitForUrl('http://127.0.0.1:5001/api/health', 2);
    if (!backendUp) {
      console.log('Starting Fastify backend server on port 5001...');
      backendProc = spawn('node', ['src/server.js'], {
        cwd: backendDir,
        stdio: 'pipe',
        env: { ...process.env, PORT: '5001' }
      });
      const ok = await waitForUrl('http://127.0.0.1:5001/api/health', 30);
      if (!ok) throw new Error('Fastify backend failed to start on port 5001');
      console.log('Backend successfully listening on 5001.');
    } else {
      console.log('Backend already listening on 5001.');
    }

    // 2. Ensure frontend is running
    const frontendUp = await waitForUrl('http://127.0.0.1:5173/', 2);
    if (!frontendUp) {
      console.log('Starting Vite frontend dev server on port 5173...');
      frontendProc = spawn('cmd.exe', ['/c', 'npm', 'run', 'dev', '--', '--port', '5173', '--host', '127.0.0.1'], {
        cwd: frontendDir,
        stdio: 'pipe'
      });
      const ok = await waitForUrl('http://127.0.0.1:5173/', 30);
      if (!ok) throw new Error('Vite dev server failed to start on port 5173');
      console.log('Frontend dev server listening on 5173.');
    } else {
      console.log('Frontend dev server already listening on 5173.');
    }

    // 3. Launch Chrome with CDP
    console.log('Launching headless Chrome with remote debugging on port 9222...');
    const cdpPort = 9222;
    chromeProc = spawn(chromePath, [
      '--headless=new',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1440,1100',
      'about:blank'
    ]);

    await new Promise((r) => setTimeout(r, 2000));

    const targetRes = await fetch(`http://127.0.0.1:${cdpPort}/json`);
    const targets = await targetRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        const text = msg.params.args.map((a) => a.value || a.description || '').join(' ');
        if (!text.includes('favicon.ico')) {
          results.consoleErrors.push(text);
          console.warn('  [Browser Error]:', text);
        }
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const text = msg.params.exceptionDetails?.text || 'Exception';
        results.consoleErrors.push(text);
        console.warn('  [Browser Exception]:', text);
      }
      if (msg.method === 'Network.responseReceived') {
        const status = msg.params.response?.status;
        const url = msg.params.response?.url;
        if (status >= 400 && !url.includes('favicon.ico')) {
          results.networkFailures.push({ url, status });
          console.warn(`  [Network ${status}]:`, url);
        }
      }
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    };

    function send(method, params = {}) {
      const id = msgId++;
      return new Promise((resolve) => {
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    async function evalCode(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      return res.result?.result?.value;
    }

    async function takeScreenshot(filename) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.result.data, 'base64');
      const p1 = path.join(evidenceDir, filename);
      const p2 = path.join(brainEvidenceDir, filename);
      fs.writeFileSync(p1, buffer);
      fs.writeFileSync(p2, buffer);
      return filename;
    }

    async function navigate(url, waitExpression = 'document.readyState === "complete"', extraWait = 1000) {
      await send('Page.navigate', { url });
      const start = Date.now();
      while (Date.now() - start < 10000) {
        await new Promise((r) => setTimeout(r, 200));
        try {
          const ok = await evalCode(waitExpression);
          if (ok) break;
        } catch {}
      }
      if (extraWait) await new Promise((r) => setTimeout(r, extraWait));
    }

    console.log('\n----------------------------------------------------------------------');
    console.log('RE-TEST 1: FoF ISIN Navigation (REQ-25)');
    console.log('----------------------------------------------------------------------');
    {
      // Open Parag Parikh Flexi Cap Fund
      await navigate('http://127.0.0.1:5173/funds/122639', `Boolean(document.querySelector('h1'))`, 1500);

      // Verify page loaded
      const pageTitle = await evalCode(`document.querySelector('h1')?.innerText`);
      console.log('  Loaded Fund Detail:', pageTitle);

      // Find FoF link: Parag Parikh Liquid Fund (/funds/INF879O01068)
      const fofLink = await evalCode(`(() => {
        const links = Array.from(document.querySelectorAll('a[href*="/funds/"]'));
        const target = links.find(a => a.href.includes('INF879O01068') || a.innerText.includes('Liquid Fund'));
        if (target) {
          target.click();
          return { found: true, text: target.innerText, href: target.href };
        }
        return { found: false };
      })()`);

      console.log('  Clicked FoF link:', fofLink);

      // Wait for navigation to /funds/INF879O01068
      await new Promise((r) => setTimeout(r, 2000));
      await evalCode(`Boolean(document.querySelector('h1'))`);

      const currentUrl = await evalCode(`window.location.href`);
      const newTitle = await evalCode(`document.querySelector('h1')?.innerText`);
      const has404 = await evalCode(`document.body.innerText.includes('FUND_NOT_FOUND') || document.body.innerText.includes('not found')`);
      const schemeDetails = await evalCode(`(() => {
        const text = document.body.innerText;
        return {
          hasLiquid: text.includes('Liquid Fund'),
          hasSchemeCode: text.includes('143269'),
          hasIsin: text.includes('INF879O01068'),
          hasHoldings: document.querySelectorAll('tbody tr').length > 0
        };
      })()`);

      console.log('  Navigated to URL:', currentUrl);
      console.log('  New Fund Title:', newTitle);
      console.log('  Scheme Details Verification:', schemeDetails);

      const pass = Boolean(
        currentUrl.includes('/funds/INF879O01068') &&
        newTitle?.includes('Parag Parikh Liquid Fund') &&
        !has404 &&
        schemeDetails.hasLiquid
      );

      const img = await takeScreenshot('t28a_fof_isin_nav_success.png');
      results.defect1_fof_isin = {
        status: pass ? 'PASS' : 'FAIL',
        currentUrl,
        newTitle,
        has404,
        schemeDetails,
        evidence: img
      };

      console.log(`  >>> RE-TEST 1 RESULT: ${results.defect1_fof_isin.status} (Evidence: ${img})`);
    }

    console.log('\n----------------------------------------------------------------------');
    console.log('RE-TEST 2: Retry Failed Funds Empty Body Handling (REQ-32)');
    console.log('----------------------------------------------------------------------');
    {
      await navigate('http://127.0.0.1:5173/admin/sync-logs', `Boolean(document.querySelector('h1'))`, 1500);

      // Clear any prior network failures
      results.networkFailures = [];

      // Click "Retry Failed Funds" button
      const clickResult = await evalCode(`(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const retryBtn = btns.find(b => b.innerText.includes('Retry Failed Funds'));
        if (retryBtn) {
          retryBtn.click();
          return { clicked: true, text: retryBtn.innerText };
        }
        return { clicked: false };
      })()`);

      console.log('  Clicked Retry button:', clickResult);

      // Wait for modal or API response
      await new Promise((r) => setTimeout(r, 2000));

      const modalText = await evalCode(`(() => {
        const dialog = document.querySelector('[role="dialog"], .fixed');
        return dialog ? dialog.innerText.slice(0, 200) : '';
      })()`);

      // Check if POST /api/sync-logs/retry failed
      const hasRetry400 = results.networkFailures.some(f => f.url.includes('/api/sync-logs/retry') && f.status >= 400);

      console.log('  Modal / Dialog Text:', modalText.replace(/\n/g, ' '));
      console.log('  Retry Network 400 occurred:', hasRetry400);

      const pass = Boolean(clickResult.clicked && !hasRetry400);
      const img = await takeScreenshot('t28a_retry_failed_funds_success.png');

      results.defect2_retry = {
        status: pass ? 'PASS' : 'FAIL',
        clickResult,
        modalText,
        hasRetry400,
        evidence: img
      };

      console.log(`  >>> RE-TEST 2 RESULT: ${results.defect2_retry.status} (Evidence: ${img})`);
    }

    console.log('\n----------------------------------------------------------------------');
    console.log('RE-TEST 3: Family AUM Sorting (REQ-16)');
    console.log('----------------------------------------------------------------------');
    {
      results.networkFailures = [];

      // 1. Sort by family_aum DESC
      await navigate('http://127.0.0.1:5173/funds?sort_by=family_aum&sort_order=desc', `document.querySelectorAll('tbody tr').length >= 25`, 2000);

      const descHas400 = results.networkFailures.some(f => f.url.includes('sort_by=family_aum') && f.status >= 400);
      const descTop = await evalCode(`(() => {
        const rows = document.querySelectorAll('tbody tr');
        return Array.from(rows).slice(0, 3).map(r => r.innerText.replace(/\\n/g, ' '));
      })()`);

      console.log('  DESC Top 3 rows:', descTop);
      console.log('  DESC Network 400 occurred:', descHas400);

      const imgDesc = await takeScreenshot('t28a_family_aum_sort_desc.png');

      // 2. Sort by family_aum ASC
      results.networkFailures = [];
      await navigate('http://127.0.0.1:5173/funds?sort_by=family_aum&sort_order=asc', `document.querySelectorAll('tbody tr').length >= 25`, 2000);

      const ascHas400 = results.networkFailures.some(f => f.url.includes('sort_by=family_aum') && f.status >= 400);
      const ascTop = await evalCode(`(() => {
        const rows = document.querySelectorAll('tbody tr');
        return Array.from(rows).slice(0, 3).map(r => r.innerText.replace(/\\n/g, ' '));
      })()`);

      console.log('  ASC Top 3 rows:', ascTop);
      console.log('  ASC Network 400 occurred:', ascHas400);

      const imgAsc = await takeScreenshot('t28a_family_aum_sort_asc.png');

      const pass = Boolean(!descHas400 && !ascHas400 && descTop.length >= 3 && ascTop.length >= 3);
      results.defect3_family_aum_sort = {
        status: pass ? 'PASS' : 'FAIL',
        descTop,
        ascTop,
        descHas400,
        ascHas400,
        evidence: { desc: imgDesc, asc: imgAsc }
      };

      console.log(`  >>> RE-TEST 3 RESULT: ${results.defect3_family_aum_sort.status} (Evidence: ${imgDesc}, ${imgAsc})`);
    }

    console.log('\n======================================================================');
    console.log('                    TASK 28A RE-TEST SUMMARY                         ');
    console.log('======================================================================');
    console.log(`Defect 1 (FoF ISIN Navigation REQ-25):      ${results.defect1_fof_isin.status}`);
    console.log(`Defect 2 (Retry Failed Funds REQ-32):        ${results.defect2_retry.status}`);
    console.log(`Defect 3 (Family AUM Sorting REQ-16):        ${results.defect3_family_aum_sort.status}`);
    console.log('======================================================================\n');

    fs.writeFileSync(
      path.join(evidenceDir, 'task28a_retest_results.json'),
      JSON.stringify(results, null, 2)
    );

  } catch (err) {
    console.error('Fatal execution error:', err);
    process.exit(1);
  } finally {
    if (ws) {
      try { ws.close(); } catch {}
    }
    if (chromeProc) {
      try { chromeProc.kill(); } catch {}
    }
    if (backendProc) {
      try { backendProc.kill(); } catch {}
    }
    if (frontendProc) {
      try { frontendProc.kill(); } catch {}
    }
  }
}

main();
