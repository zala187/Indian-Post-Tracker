const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.resolve(rootDir, 'backend');
const frontendDir = path.resolve(rootDir, 'frontend');
const evidenceDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\task29_evidence';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\scratch\\chrome-pair1-profile';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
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

const retestResults = {
  startedAt: new Date().toISOString(),
  pair1Checks: [],
  rawDomEvidence: {},
  screenshots: [],
  consoleErrors: [],
  verdict: 'PENDING'
};

function record(name, pass, details = {}) {
  const status = pass ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${name}`);
  retestResults.pair1Checks.push({ name, status, details });
  return pass;
}

async function main() {
  console.log('======================================================================');
  console.log('   TASK 29: PAIR 1 DEDICATED RETEST & INVESTIGATION (LIVE BROWSER)   ');
  console.log('======================================================================\n');

  let backendProc = null;
  let frontendProc = null;
  let chromeProc = null;
  let ws = null;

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
      if (!ok) throw new Error('Backend failed to start on 5001');
      console.log('  ✓ Backend online at http://127.0.0.1:5001');
    } else {
      console.log('  ✓ Backend already running on port 5001');
    }

    // 2. Ensure frontend is running
    const frontendUp = await waitForUrl('http://127.0.0.1:5173', 2);
    if (!frontendUp) {
      console.log('Starting Vite frontend dev server on port 5173...');
      frontendProc = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5173', '--host', '127.0.0.1'], {
        cwd: frontendDir,
        stdio: 'pipe'
      });
      const ok = await waitForUrl('http://127.0.0.1:5173', 30);
      if (!ok) throw new Error('Frontend failed to start on 5173');
      console.log('  ✓ Frontend online at http://127.0.0.1:5173');
    } else {
      console.log('  ✓ Frontend already running on port 5173');
    }

    // 3. Launch Chrome with CDP
    console.log('Launching headless Chrome on port 9222...');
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
    console.log('Connecting to WebSocket:', pageTarget.webSocketDebuggerUrl);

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
        const text = msg.params.args.map(a => a.value || a.description || '').join(' ');
        if (!text.includes('favicon.ico')) retestResults.consoleErrors.push(text);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const text = msg.params.exceptionDetails?.text || 'Exception';
        retestResults.consoleErrors.push(text);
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
        throw new Error('Eval error: ' + JSON.stringify(res.result.exceptionDetails));
      }
      return res.result?.result?.value;
    }

    async function waitForCondition(conditionExpr, timeoutMs = 10000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        try {
          const ok = await evalCode(conditionExpr);
          if (ok) return true;
        } catch {}
        await new Promise(r => setTimeout(r, 200));
      }
      return false;
    }

    async function takeScreenshot(filename) {
      const filePath = path.join(evidenceDir, filename);
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(res.result.data, 'base64');
      fs.writeFileSync(filePath, buf);
      retestResults.screenshots.push({ filename, filePath, size: buf.length });
      console.log(`    [Screenshot saved]: ${filename} (${buf.length} bytes)`);
      return filePath;
    }

    // Warm up Vite compilation
    console.log('\nWarming up Vite compiler with initial visit...');
    await send('Page.navigate', { url: 'http://127.0.0.1:5173/funds' });
    await waitForCondition(`Boolean(document.querySelector('tbody tr'))`, 10000);
    console.log('  ✓ Vite initialized and responsive\n');

    // -----------------------------------------------------------------------
    // CHECK 1: Search INF204KB1XN0 in Fund Explorer
    // -----------------------------------------------------------------------
    console.log('------------------------------------------------------------');
    console.log('[1/3] RETESTING PAIR 1 IN FUND EXPLORER');
    console.log('------------------------------------------------------------');

    await send('Page.navigate', { url: 'http://127.0.0.1:5173/funds?search=INF204KB1XN0' });
    const explorerLoaded = await waitForCondition(`document.querySelectorAll('tbody tr').length >= 2`, 8000);
    if (!explorerLoaded) {
      throw new Error('Explorer failed to render >= 2 rows for search=INF204KB1XN0');
    }

    const explorerData = await evalCode(`(() => {
      const banner = Array.from(document.querySelectorAll('div')).find(d => 
        d.className.includes('bg-amber-50') &&
        d.innerText.includes('AMFI Official Source Disambiguation: Shared ISIN INF204KB1XN0')
      );
      const bannerHeading = banner ? banner.querySelector('h4')?.innerText : '';
      const bannerBadge = banner ? Array.from(banner.querySelectorAll('span')).find(s => s.innerText.includes('Distinct'))?.innerText : '';
      const bannerExplanation = banner ? banner.querySelector('p')?.innerText : '';

      const rows = Array.from(document.querySelectorAll('tbody tr'));
      const schemes = rows.map(r => {
        const text = r.innerText;
        const schemeCode = text.includes('AMFI: 142916') ? '142916' : (text.includes('AMFI: 143451') ? '143451' : '');
        const isin = text.includes('INF204KB1XN0') ? 'INF204KB1XN0' : '';
        const seriesBadge = Array.from(r.querySelectorAll('span')).find(s => s.innerText.includes('Series') || s.innerText.includes('Tranche'))?.innerText || '';
        const hasSharedBadge = text.includes('Shared ISIN');
        const disambigBox = Array.from(r.querySelectorAll('div')).find(d => d.innerText.includes('AMFI Dual-Scheme ISIN Disambiguation'));
        const siblingLink = disambigBox?.querySelector('a')?.getAttribute('href') || '';
        const siblingText = disambigBox ? disambigBox.innerText : '';

        return {
          schemeCode,
          isin,
          hasSharedBadge,
          seriesBadge,
          siblingLink,
          siblingText
        };
      });

      return {
        bannerFound: Boolean(banner),
        bannerHeading,
        bannerBadge,
        bannerExplanation,
        rowCount: rows.length,
        schemes
      };
    })()`);

    retestResults.rawDomEvidence.explorer = explorerData;

    record('Pair 1 Explorer: Amber banner rendered with correct title & count',
      explorerData.bannerFound && 
      explorerData.bannerHeading.includes('Shared ISIN INF204KB1XN0') &&
      explorerData.bannerBadge.includes('2 Distinct AMFI Schemes'),
      { heading: explorerData.bannerHeading, badge: explorerData.bannerBadge }
    );

    record('Pair 1 Explorer: Table returned exactly 2 schemes',
      explorerData.rowCount === 2,
      { rowCount: explorerData.rowCount }
    );

    const s142916 = explorerData.schemes.find(s => s.schemeCode === '142916');
    const s143451 = explorerData.schemes.find(s => s.schemeCode === '143451');

    record('Pair 1 Explorer: Scheme 142916 has Series XXXVI badge, Shared ISIN badge & link to 143451',
      s142916 &&
      s142916.hasSharedBadge &&
      s142916.seriesBadge.includes('Series XXXVI') &&
      s142916.siblingLink.includes('/funds/143451'),
      s142916
    );

    record('Pair 1 Explorer: Scheme 143451 has Series XXXVII badge, Shared ISIN badge & link to 142916',
      s143451 &&
      s143451.hasSharedBadge &&
      s143451.seriesBadge.includes('Series XXXVII') &&
      s143451.siblingLink.includes('/funds/142916'),
      s143451
    );

    await takeScreenshot('retest_pair1_explorer_INF204KB1XN0.png');

    // -----------------------------------------------------------------------
    // CHECK 2: Scheme 142916 Detail Page
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('[2/3] RETESTING SCHEME 142916 DETAIL PAGE');
    console.log('------------------------------------------------------------');

    await send('Page.navigate', { url: 'http://127.0.0.1:5173/funds/142916' });
    await waitForCondition(`Boolean(document.querySelector('h1'))`, 8000);

    const detail142916Data = await evalCode(`(() => {
      const header = document.querySelector('div.bg-white.rounded-2xl.border');
      const headerText = header ? header.innerText : '';
      const hasSharedBadgeInHeader = headerText.includes('Shared ISIN');

      const alertCard = Array.from(document.querySelectorAll('div')).find(d => 
        d.innerText.includes('Official AMFI Source Notice: Shared Growth ISIN (INF204KB1XN0)')
      );

      const alertTitle = alertCard ? alertCard.querySelector('h3')?.innerText : '';
      const alertDualBadge = alertCard ? Array.from(alertCard.querySelectorAll('span')).find(s => s.innerText.includes('Dual-Scheme ISIN'))?.innerText : '';
      const currentSeries = alertCard ? Array.from(alertCard.querySelectorAll('span')).find(s => s.innerText.includes('Current:'))?.innerText : '';
      const siblingLink = alertCard ? alertCard.querySelector('a[href*="/funds/143451"]') : null;
      const siblingLinkHref = siblingLink ? siblingLink.getAttribute('href') : '';
      const siblingLinkText = siblingLink ? siblingLink.innerText : '';

      return {
        hasSharedBadgeInHeader,
        alertFound: Boolean(alertCard),
        alertTitle,
        alertDualBadge,
        currentSeries,
        siblingLinkFound: Boolean(siblingLink),
        siblingLinkHref,
        siblingLinkText
      };
    })()`);

    retestResults.rawDomEvidence.detail142916 = detail142916Data;

    record('Pair 1 Detail (142916): Shared ISIN badge renders in header',
      detail142916Data.hasSharedBadgeInHeader,
      { hasSharedBadge: detail142916Data.hasSharedBadgeInHeader }
    );

    record('Pair 1 Detail (142916): Official AMFI Source Notice card renders with Series XXXVI notice',
      detail142916Data.alertFound &&
      detail142916Data.alertTitle.includes('INF204KB1XN0') &&
      detail142916Data.currentSeries.includes('Series XXXVI'),
      detail142916Data
    );

    record('Pair 1 Detail (142916): View Sibling Scheme button exists and targets /funds/143451',
      detail142916Data.siblingLinkFound &&
      detail142916Data.siblingLinkHref.includes('/funds/143451'),
      detail142916Data
    );

    await takeScreenshot('retest_pair1_detail_142916.png');

    // -----------------------------------------------------------------------
    // CHECK 3: Click Sibling Button and Verify Scheme 143451 Detail Page
    // -----------------------------------------------------------------------
    console.log('\n------------------------------------------------------------');
    console.log('[3/3] RETESTING SIBLING NAVIGATION TO SCHEME 143451');
    console.log('------------------------------------------------------------');

    // Click sibling button
    await evalCode(`(() => {
      const link = Array.from(document.querySelectorAll('a')).find(a => 
        (a.getAttribute('href') && a.getAttribute('href').includes('/funds/143451')) || 
        a.innerText.includes('View Sibling Scheme')
      );
      if (link) link.click();
    })()`);

    const navigated = await waitForCondition(
      `window.location.pathname.includes('143451') && Boolean(document.querySelector('h1')) && document.body.innerText.includes('XXXVII')`,
      10000
    );
    if (!navigated) {
      throw new Error('Clicking View Sibling Scheme failed to navigate to /funds/143451');
    }

    const detail143451Data = await evalCode(`(() => {
      const url = window.location.pathname;
      const header = document.querySelector('div.bg-white.rounded-2xl.border');
      const headerText = header ? header.innerText : '';
      const hasSharedBadgeInHeader = headerText.includes('Shared ISIN');

      const alertCard = Array.from(document.querySelectorAll('div')).find(d => 
        d.innerText.includes('Official AMFI Source Notice: Shared Growth ISIN (INF204KB1XN0)')
      );

      const alertTitle = alertCard ? alertCard.querySelector('h3')?.innerText : '';
      const currentSeries = alertCard ? Array.from(alertCard.querySelectorAll('span')).find(s => s.innerText.includes('Current:'))?.innerText : '';
      const siblingBackLink = alertCard ? alertCard.querySelector('a[href*="/funds/142916"]') : null;
      const siblingBackHref = siblingBackLink ? siblingBackLink.getAttribute('href') : '';

      return {
        url,
        hasSharedBadgeInHeader,
        alertFound: Boolean(alertCard),
        alertTitle,
        currentSeries,
        siblingBackLinkFound: Boolean(siblingBackLink),
        siblingBackHref
      };
    })()`);

    retestResults.rawDomEvidence.detail143451 = detail143451Data;

    record('Pair 1 Sibling Navigation: URL updated to /funds/143451',
      detail143451Data.url.includes('143451'),
      { url: detail143451Data.url }
    );

    record('Pair 1 Detail (143451): Shared ISIN badge renders in header',
      detail143451Data.hasSharedBadgeInHeader,
      { hasSharedBadge: detail143451Data.hasSharedBadgeInHeader }
    );

    record('Pair 1 Detail (143451): Alert card displays Series XXXVII and reciprocal button to 142916',
      detail143451Data.alertFound &&
      detail143451Data.currentSeries.includes('Series XXXVII') &&
      detail143451Data.siblingBackLinkFound &&
      detail143451Data.siblingBackHref.includes('/funds/142916'),
      detail143451Data
    );

    await takeScreenshot('retest_pair1_detail_143451.png');

    const allPassed = retestResults.pair1Checks.every(c => c.status === 'PASS');
    retestResults.verdict = allPassed ? 'PASS' : 'FAIL';

  } catch (err) {
    console.error('Fatal execution error during retest:', err);
    retestResults.verdict = 'FAIL';
    retestResults.fatalError = err.message;
  } finally {
    if (ws) ws.close();
    if (chromeProc) chromeProc.kill();
    if (frontendProc) frontendProc.kill();
    if (backendProc) backendProc.kill('SIGINT');
  }

  const jsonOut = path.join(evidenceDir, 'pair1_retest_results.json');
  fs.writeFileSync(jsonOut, JSON.stringify(retestResults, null, 2));
  console.log(`\nDetailed Pair 1 retest results saved to: ${jsonOut}`);

  console.log('\n======================================================================');
  console.log(`PAIR 1 DEDICATED RETEST VERDICT: ${retestResults.verdict}`);
  const passCount = retestResults.pair1Checks.filter(c => c.status === 'PASS').length;
  const failCount = retestResults.pair1Checks.filter(c => c.status === 'FAIL').length;
  console.log(`Summary: Passed: ${passCount} | Failed: ${failCount} | Total: ${retestResults.pair1Checks.length}`);
  console.log('======================================================================\n');
}

main().catch(console.error);
