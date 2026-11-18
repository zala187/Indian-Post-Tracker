const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.resolve(rootDir, 'backend');
const frontendDir = path.resolve(rootDir, 'frontend');
const evidenceDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\task29_evidence';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\scratch\\chrome-test-profile';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });

const results = {
  startedAt: new Date().toISOString(),
  checks: [],
  screenshots: [],
  consoleErrors: [],
  verdict: 'PENDING'
};

function recordCheck(name, pass, details = {}) {
  const status = pass ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${name}`);
  if (!pass) console.error('   Failure details:', JSON.stringify(details, null, 2));
  results.checks.push({ name, status, details });
  return pass;
}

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

async function run() {
  console.log('======================================================================');
  console.log('   TASK 29: FINAL UI VERIFICATION IN LIVE BROWSER (CDP)             ');
  console.log('======================================================================\n');

  let backendProc = null;
  let frontendProc = null;
  let chromeProc = null;
  let ws = null;

  try {
    // 1. Backend Server Check
    const backendAlreadyUp = await waitForUrl('http://127.0.0.1:5001/api/health', 2);
    if (!backendAlreadyUp) {
      console.log('Starting Fastify backend server on port 5001...');
      backendProc = spawn('node', ['src/server.js'], {
        cwd: backendDir,
        stdio: 'pipe',
        env: { ...process.env, PORT: '5001' }
      });
      const up = await waitForUrl('http://127.0.0.1:5001/api/health', 30);
      if (!up) throw new Error('Backend failed to start on port 5001');
      console.log('  ✓ Backend online at http://127.0.0.1:5001');
    } else {
      console.log('  ✓ Backend was already running at http://127.0.0.1:5001');
    }

    // 2. Frontend Server Check
    const frontendAlreadyUp = await waitForUrl('http://127.0.0.1:5173', 2);
    if (!frontendAlreadyUp) {
      console.log('Starting Vite frontend dev server on port 5173...');
      frontendProc = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--host', '127.0.0.1'], {
        cwd: frontendDir,
        stdio: 'pipe'
      });
      const up = await waitForUrl('http://127.0.0.1:5173', 30);
      if (!up) throw new Error('Frontend failed to start on port 5173');
      console.log('  ✓ Frontend online at http://127.0.0.1:5173');
    } else {
      console.log('  ✓ Frontend was already running at http://127.0.0.1:5173');
    }

    // 3. Start Chrome
    console.log('Launching Chrome with remote debugging on port 9222...');
    chromeProc = spawn(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1440,1100',
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=9222',
      'about:blank'
    ]);

    await new Promise(r => setTimeout(r, 2000));
    const targetRes = await fetch('http://127.0.0.1:9222/json');
    const targets = await targetRes.json();
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    console.log('Connecting CDP WebSocket to:', pageTarget.webSocketDebuggerUrl);

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const type = msg.params.type;
        if (type === 'error') {
          const text = msg.params.args.map(a => a.value || a.description || '').join(' ');
          if (!text.includes('favicon.ico')) {
            results.consoleErrors.push({ type, text });
            console.warn('  [Browser Console Error]:', text);
          }
        }
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const text = msg.params.exceptionDetails?.text || 'Exception';
        results.consoleErrors.push({ type: 'exception', text });
        console.warn('  [Browser Exception]:', text);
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

    async function evalCode(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true
      });
      if (res.result?.exceptionDetails) {
        throw new Error('Eval failed: ' + JSON.stringify(res.result.exceptionDetails));
      }
      return res.result?.result?.value;
    }

    async function waitForCondition(conditionExpr, timeoutMs = 8000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        try {
          const ok = await evalCode(conditionExpr);
          if (ok) return true;
        } catch {}
        await new Promise(r => setTimeout(r, 250));
      }
      return false;
    }

    async function navigate(url, waitSelector = null, waitMs = 2000) {
      await send('Page.navigate', { url });
      if (waitSelector) {
        await waitForCondition(waitSelector, 8000);
      }
      await new Promise(r => setTimeout(r, waitMs));
    }

    async function takeScreenshot(filename) {
      const filePath = path.join(evidenceDir, filename);
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(res.result.data, 'base64');
      fs.writeFileSync(filePath, buf);
      results.screenshots.push({ filename, filePath, size: buf.length });
      console.log(`    [Screenshot saved]: ${filename} (${buf.length} bytes)`);
      return filePath;
    }

    // Warm up Vite bundling
    console.log('Warming up Vite compiler...');
    await navigate('http://127.0.0.1:5173/funds', `Boolean(document.querySelector('tbody tr'))`, 1500);
    console.log('  ✓ Vite warmup complete');

    // -----------------------------------------------------------------------
    // TEST 1: Pair 1 - INF204KB1XN0 (142916 vs 143451)
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING PAIR 1: INF204KB1XN0 (142916 vs 143451)');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF204KB1XN0', `document.querySelectorAll('tbody tr').length >= 2`, 1500);

    const p1Explorer = await evalCode(`(() => {
      const divs = Array.from(document.querySelectorAll('div'));
      const banner = divs.find(d => d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KB1XN0'));
      const bannerText = banner ? banner.innerText : '';
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      const schemes = rows.map(r => ({
        text: r.innerText,
        hasSharedBadge: r.innerText.includes('Shared ISIN'),
        hasSeries36: r.innerText.includes('Series XXXVI'),
        hasSeries37: r.innerText.includes('Series XXXVII')
      }));
      return {
        bannerFound: Boolean(banner),
        bannerText,
        rowCount: rows.length,
        schemes
      };
    })()`);

    recordCheck('Pair 1 Explorer: Amber Disambiguation Banner renders', 
      p1Explorer.bannerFound && p1Explorer.bannerText.includes('INF204KB1XN0') && p1Explorer.bannerText.includes('2 Distinct AMFI Schemes'),
      p1Explorer
    );

    recordCheck('Pair 1 Explorer: Returns exactly 2 schemes with distinguishing series & Shared ISIN badge',
      p1Explorer.rowCount === 2 &&
      p1Explorer.schemes.some(s => s.text.includes('142916') && s.hasSharedBadge && s.hasSeries36) &&
      p1Explorer.schemes.some(s => s.text.includes('143451') && s.hasSharedBadge && s.hasSeries37),
      p1Explorer.schemes
    );

    await takeScreenshot('pair1_explorer_INF204KB1XN0.png');

    // Scheme 142916 Detail
    await navigate('http://127.0.0.1:5173/funds/142916', `Boolean(document.querySelector('h1'))`, 1500);
    const p1DetailA = await evalCode(`(() => {
      const bodyText = document.body.innerText;
      const divs = Array.from(document.querySelectorAll('div'));
      const alertCard = divs.find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series XXXVI'));
      const links = Array.from(document.querySelectorAll('a'));
      const sibLink = links.find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/143451'));
      return {
        hasSharedBadge: bodyText.includes('Shared ISIN'),
        alertFound: Boolean(alertCard),
        siblingLinkFound: Boolean(sibLink)
      };
    })()`);

    recordCheck('Pair 1 Detail (142916): Shows Shared ISIN badge & Series XXXVI notice with sibling link to 143451',
      p1DetailA.hasSharedBadge && p1DetailA.alertFound && p1DetailA.siblingLinkFound,
      p1DetailA
    );
    await takeScreenshot('pair1_detail_142916.png');

    // Click sibling button
    await evalCode(`(() => {
      const links = Array.from(document.querySelectorAll('a'));
      const sibLink = links.find(a => a.innerText.includes('View Sibling Scheme') || (a.getAttribute('href') && a.getAttribute('href').includes('/funds/143451')));
      if (sibLink) sibLink.click();
    })()`);
    await waitForCondition(
      `window.location.pathname.includes('143451') && Boolean(document.querySelector('h1')) && document.body.innerText.includes('XXXVII')`,
      8000
    );

    const p1DetailB = await evalCode(`(() => {
      const url = window.location.pathname;
      const divs = Array.from(document.querySelectorAll('div'));
      const alertCard = divs.find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series XXXVII'));
      const links = Array.from(document.querySelectorAll('a'));
      const siblingBackLink = links.find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/142916'));
      return {
        url,
        alertFound: Boolean(alertCard),
        siblingBackLinkFound: Boolean(siblingBackLink)
      };
    })()`);

    recordCheck('Pair 1 Sibling Navigation: Navigates to 143451 with Series XXXVII & links back to 142916',
      p1DetailB.url.includes('143451') && p1DetailB.alertFound && p1DetailB.siblingBackLinkFound,
      p1DetailB
    );
    await takeScreenshot('pair1_detail_143451.png');

    // -----------------------------------------------------------------------
    // TEST 2: Pair 2 - INF204KB1XK6 (142913 vs 143452)
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING PAIR 2: INF204KB1XK6 (142913 vs 143452)');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF204KB1XK6', `document.querySelectorAll('tbody tr').length >= 2`, 1500);

    const p2Explorer = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KB1XK6'));
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return {
        bannerFound: Boolean(banner),
        rowCount: rows.length,
        has142913: rows.some(r => r.innerText.includes('142913') && r.innerText.includes('Series XXXVI') && r.innerText.includes('Shared ISIN')),
        has143452: rows.some(r => r.innerText.includes('143452') && r.innerText.includes('Series XXXVII') && r.innerText.includes('Shared ISIN'))
      };
    })()`);

    recordCheck('Pair 2 Explorer: Banner renders and both 142913 & 143452 appear with series badges',
      p2Explorer.bannerFound && p2Explorer.rowCount === 2 && p2Explorer.has142913 && p2Explorer.has143452,
      p2Explorer
    );
    await takeScreenshot('pair2_explorer_INF204KB1XK6.png');

    // Scheme 142913 Detail + reciprocal
    await navigate('http://127.0.0.1:5173/funds/142913', `Boolean(document.querySelector('h1'))`, 1500);
    const p2Detail = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series XXXVI'));
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/143452'));
      return {
        hasAlert: Boolean(alert),
        hasSibLink: Boolean(sibLink)
      };
    })()`);

    recordCheck('Pair 2 Detail: 142913 has sibling navigation to 143452', p2Detail.hasAlert && p2Detail.hasSibLink, p2Detail);
    await takeScreenshot('pair2_detail_142913.png');

    // Sibling 143452 Detail
    await navigate('http://127.0.0.1:5173/funds/143452', `Boolean(document.querySelector('h1'))`, 1500);
    const p2DetailB = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series XXXVII'));
      const sibBack = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/142913'));
      return {
        hasAlert: Boolean(alert),
        hasSibBack: Boolean(sibBack)
      };
    })()`);
    recordCheck('Pair 2 Detail: 143452 has reciprocal sibling link back to 142913', p2DetailB.hasAlert && p2DetailB.hasSibBack, p2DetailB);
    await takeScreenshot('pair2_detail_143452.png');

    // -----------------------------------------------------------------------
    // TEST 3: Pair 3 - INF204KB1304 (139251 vs 139252) [CRITICAL TRANCHE CHECK]
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING PAIR 3: INF204KB1304 (139251 vs 139252) [TRANCHE 1 & 2]');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF204KB1304', `document.querySelectorAll('tbody tr').length >= 2`, 1500);

    const p3Explorer = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KB1304'));
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      const schemes = rows.map(r => ({
        text: r.innerText,
        hasSharedBadge: r.innerText.includes('Shared ISIN'),
        hasTranche1: r.innerText.includes('Tranche 1'),
        hasTranche2: r.innerText.includes('Tranche 2')
      }));
      return {
        bannerFound: Boolean(banner),
        rowCount: rows.length,
        schemes
      };
    })()`);

    const hasTranche1 = p3Explorer.schemes.some(s => s.text.includes('139251') && s.hasTranche1 && s.hasSharedBadge);
    const hasTranche2 = p3Explorer.schemes.some(s => s.text.includes('139252') && s.hasTranche2 && s.hasSharedBadge);

    recordCheck('Pair 3 Explorer: Explicitly distinguishes Tranche 1 (139251) and Tranche 2 (139252)',
      p3Explorer.bannerFound && p3Explorer.rowCount === 2 && hasTranche1 && hasTranche2,
      p3Explorer.schemes
    );
    await takeScreenshot('pair3_explorer_INF204KB1304.png');

    // Detail page 139251 (Tranche 1)
    await navigate('http://127.0.0.1:5173/funds/139251', `Boolean(document.querySelector('h1'))`, 1500);
    const p3Detail1 = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN'));
      const text = alert ? alert.innerText : '';
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/139252'));
      return {
        alertFound: Boolean(alert),
        showsTranche1: text.includes('Tranche 1'),
        pointsToTranche2: Boolean(sibLink)
      };
    })()`);

    recordCheck('Pair 3 Detail (139251): Displays Tranche 1 and sibling button to Tranche 2 (139252)',
      p3Detail1.alertFound && p3Detail1.showsTranche1 && p3Detail1.pointsToTranche2,
      p3Detail1
    );
    await takeScreenshot('pair3_detail_139251_tranche1.png');

    // Detail page 139252 (Tranche 2)
    await navigate('http://127.0.0.1:5173/funds/139252', `Boolean(document.querySelector('h1'))`, 1500);
    const p3Detail2 = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN'));
      const text = alert ? alert.innerText : '';
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/139251'));
      return {
        alertFound: Boolean(alert),
        showsTranche2: text.includes('Tranche 2'),
        pointsToTranche1: Boolean(sibLink)
      };
    })()`);

    recordCheck('Pair 3 Detail (139252): Displays Tranche 2 and sibling button to Tranche 1 (139251)',
      p3Detail2.alertFound && p3Detail2.showsTranche2 && p3Detail2.pointsToTranche1,
      p3Detail2
    );
    await takeScreenshot('pair3_detail_139252_tranche2.png');

    // -----------------------------------------------------------------------
    // TEST 4: Pair 4 - INF204KA1UU2 (131348 vs 131537)
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING PAIR 4: INF204KA1UU2 (131348 vs 131537)');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF204KA1UU2', `document.querySelectorAll('tbody tr').length >= 2`, 1500);
    const p4Explorer = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KA1UU2'));
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return {
        bannerFound: Boolean(banner),
        rowCount: rows.length,
        hasSeries7: rows.some(r => r.innerText.includes('131348') && r.innerText.includes('Series 7') && r.innerText.includes('Shared ISIN')),
        hasSeries8: rows.some(r => r.innerText.includes('131537') && r.innerText.includes('Series 8') && r.innerText.includes('Shared ISIN'))
      };
    })()`);

    recordCheck('Pair 4 Explorer: Shows Series 7 (131348) and Series 8 (131537) with Shared ISIN badges',
      p4Explorer.bannerFound && p4Explorer.rowCount === 2 && p4Explorer.hasSeries7 && p4Explorer.hasSeries8,
      p4Explorer
    );
    await takeScreenshot('pair4_explorer_INF204KA1UU2.png');

    // Reciprocal check
    await navigate('http://127.0.0.1:5173/funds/131348', `Boolean(document.querySelector('h1'))`, 1500);
    const p4RecipA = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series 7'));
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/131537'));
      return Boolean(alert && sibLink);
    })()`);
    recordCheck('Pair 4 Detail: Scheme 131348 shows Series 7 and links to 131537', p4RecipA);
    await takeScreenshot('pair4_detail_131348.png');

    await navigate('http://127.0.0.1:5173/funds/131537', `Boolean(document.querySelector('h1'))`, 1500);
    const p4RecipB = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series 8'));
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/131348'));
      return Boolean(alert && sibLink);
    })()`);
    recordCheck('Pair 4 Detail: Scheme 131537 shows Series 8 and links back to 131348', p4RecipB);
    await takeScreenshot('pair4_detail_131537.png');

    // -----------------------------------------------------------------------
    // TEST 5: Pair 5 - INF204KA1US6 (131346 vs 131539)
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING PAIR 5: INF204KA1US6 (131346 vs 131539)');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF204KA1US6', `document.querySelectorAll('tbody tr').length >= 2`, 1500);
    const p5Explorer = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KA1US6'));
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      return {
        bannerFound: Boolean(banner),
        rowCount: rows.length,
        hasSeries7: rows.some(r => r.innerText.includes('131346') && r.innerText.includes('Series 7') && r.innerText.includes('Shared ISIN')),
        hasSeries8: rows.some(r => r.innerText.includes('131539') && r.innerText.includes('Series 8') && r.innerText.includes('Shared ISIN'))
      };
    })()`);

    recordCheck('Pair 5 Explorer: Shows Series 7 (131346) and Series 8 (131539) with Shared ISIN badges',
      p5Explorer.bannerFound && p5Explorer.rowCount === 2 && p5Explorer.hasSeries7 && p5Explorer.hasSeries8,
      p5Explorer
    );
    await takeScreenshot('pair5_explorer_INF204KA1US6.png');

    // Reciprocal check
    await navigate('http://127.0.0.1:5173/funds/131346', `Boolean(document.querySelector('h1'))`, 1500);
    const p5RecipA = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series 7'));
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/131539'));
      return Boolean(alert && sibLink);
    })()`);
    recordCheck('Pair 5 Detail: Scheme 131346 shows Series 7 and links to 131539', p5RecipA);
    await takeScreenshot('pair5_detail_131346.png');

    await navigate('http://127.0.0.1:5173/funds/131539', `Boolean(document.querySelector('h1'))`, 1500);
    const p5RecipB = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN') && d.innerText.includes('Series 8'));
      const sibLink = Array.from(document.querySelectorAll('a')).find(a => a.getAttribute('href') && a.getAttribute('href').includes('/funds/131346'));
      return Boolean(alert && sibLink);
    })()`);
    recordCheck('Pair 5 Detail: Scheme 131539 shows Series 8 and links back to 131346', p5RecipB);
    await takeScreenshot('pair5_detail_131539.png');

    // -----------------------------------------------------------------------
    // TEST 6: Normal Non-Duplicate Fund Check (Invariance)
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('TESTING NORMAL NON-DUPLICATE FUND (INVARIANCE)');
    console.log('------------------------------------------------------------');

    await navigate('http://127.0.0.1:5173/funds?search=INF879O01027', `document.querySelectorAll('tbody tr').length >= 1`, 1500);
    const normalExplorer = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Official Source Disambiguation'));
      const rows = Array.from(document.querySelectorAll('tbody tr'));
      const hasSharedBadge = rows.some(r => r.innerText.includes('Shared ISIN'));
      return {
        bannerFound: Boolean(banner),
        rowCount: rows.length,
        hasSharedBadge
      };
    })()`);

    recordCheck('Normal Fund Explorer: No duplicate alert banner & no Shared ISIN badge',
      !normalExplorer.bannerFound && !normalExplorer.hasSharedBadge && normalExplorer.rowCount >= 1,
      normalExplorer
    );
    await takeScreenshot('normal_fund_explorer.png');

    // Normal fund detail
    await navigate('http://127.0.0.1:5173/funds/122639', `Boolean(document.querySelector('h1'))`, 1500);
    const normalDetail = await evalCode(`(() => {
      const alert = Array.from(document.querySelectorAll('div')).find(d => d.innerText.includes('Dual-Scheme ISIN'));
      const bodyText = document.body.innerText;
      return {
        hasAlertCard: Boolean(alert),
        hasSharedBadge: bodyText.includes('Shared ISIN')
      };
    })()`);

    recordCheck('Normal Fund Detail: No dual-scheme alert card & no Shared ISIN badge',
      !normalDetail.hasAlertCard && !normalDetail.hasSharedBadge,
      normalDetail
    );
    await takeScreenshot('normal_fund_detail.png');

    // -----------------------------------------------------------------------
    // TEST 7: Console Error Audit
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('AUDITING CONSOLE ERRORS & NAVIGATION LOGS');
    console.log('------------------------------------------------------------');

    recordCheck('Console Errors: Zero uncaught exceptions or error logs in browser session',
      results.consoleErrors.length === 0,
      results.consoleErrors
    );

    const allPassed = results.checks.every(c => c.status === 'PASS');
    results.verdict = allPassed ? 'PASS' : 'FAIL';

  } catch (err) {
    console.error('Fatal execution error during UI verification:', err);
    results.verdict = 'FAIL';
    results.fatalError = err.message;
  } finally {
    if (ws) ws.close();
    if (chromeProc) chromeProc.kill();
    if (frontendProc) frontendProc.kill();
    if (backendProc) backendProc.kill('SIGINT');
  }

  // Save JSON report for markdown generation
  const jsonPath = path.join(evidenceDir, 'ui_verification_results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  console.log(`\nResults written to: ${jsonPath}`);

  console.log('\n======================================================================');
  console.log(`FINAL UI VERIFICATION VERDICT: ${results.verdict}`);
  const passCount = results.checks.filter(c => c.status === 'PASS').length;
  const failCount = results.checks.filter(c => c.status === 'FAIL').length;
  console.log(`Summary: Passed: ${passCount} | Failed: ${failCount} | Total: ${results.checks.length}`);
  console.log('======================================================================\n');
}

run().catch(console.error);
