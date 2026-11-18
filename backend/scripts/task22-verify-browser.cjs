const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\chrome-task22-profile';
const screenshotDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\screenshots';

if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class ChromeClient {
  constructor() {
    this.chrome = null;
    this.ws = null;
    this.msgId = 1;
    this.pending = new Map();
  }

  async start() {
    console.log('[CDP] Launching Chrome headless...');
    this.chrome = spawn(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=9222',
      '--window-size=1440,960',
      'about:blank',
    ]);

    await sleep(2000);

    const res = await fetch('http://127.0.0.1:9222/json');
    const targets = await res.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget) throw new Error('No page target found');

    this.ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        this.pending.get(msg.id)(msg);
        this.pending.delete(msg.id);
      }
    };

    await this.send('Page.enable');
    await this.send('DOM.enable');
    await this.send('Runtime.enable');
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.msgId++;
      this.pending.set(id, (msg) => {
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async navigate(url) {
    console.log(`[CDP] Navigating to: ${url}`);
    await this.send('Page.navigate', { url });
    await sleep(2500);
  }

  async captureScreenshot(filename) {
    const fullPath = path.join(screenshotDir, filename);
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(fullPath, Buffer.from(data, 'base64'));
    console.log(`[CDP] Saved screenshot: ${fullPath}`);
    return fullPath;
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  async close() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch (e) {}
    }
    if (this.chrome) {
      try {
        this.chrome.kill();
      } catch (e) {}
    }
  }
}

async function run() {
  const client = new ChromeClient();
  const testResults = [];

  try {
    await client.start();

    // 1. FUND EXPLORER
    console.log('\n--- Scenario 1: Fund Explorer Date & Freshness Verification ---');
    await client.navigate('http://127.0.0.1:5173/funds');
    await sleep(2000);

    const bannerText = await client.evaluate(`document.querySelector('.bg-emerald-50')?.innerText || ''`);
    const card4Text = await client.evaluate(`
      Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('PORTFOLIO AS-OF'))?.innerText || ''
    `);
    const sidebarText = await client.evaluate(`document.querySelector('aside')?.innerText || ''`);

    console.log('Banner text snippet:', bannerText.slice(0, 150));
    console.log('Card 4 text:', card4Text.replace(/\\n/g, ' '));

    const bannerHasSep = bannerText.includes('30 Sep 2026');
    const bannerHasNov = bannerText.includes('05 Nov 2026') || bannerText.includes('Nov 2026');
    const card4HasSep = card4Text.includes('30 Sep 2026');
    const sidebarHasCurrentDate = sidebarText.includes('07 Nov 2026');

    testResults.push({
      scenario: 'Fund Explorer Banner & Status',
      pass: bannerHasSep && card4HasSep && sidebarHasCurrentDate,
      details: { bannerHasSep, bannerHasNov, card4HasSep, sidebarHasCurrentDate },
    });

    await client.captureScreenshot('task22_01_explorer_dates.png');

    // 2. FUND DETAIL - PPFAS (122639)
    console.log('\n--- Scenario 2: Fund Detail Separate Dates Verification ---');
    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await sleep(2000);

    const fundDetailText = await client.evaluate(`document.body.innerText`);
    const hasNavDate = fundDetailText.includes('NAV Date: 2026-11-04') || fundDetailText.includes('NAV Date: 2026-11-05');
    const hasPortfolioAsOf = fundDetailText.includes('Portfolio As-Of: 2026-09-30');
    const hasVerifiedBadge = fundDetailText.includes('Portfolio Verified (30 Sep 2026)');
    const hasNotice = fundDetailText.includes('Statutory Disclosure Status:');

    console.log('Fund Detail Checks:', { hasNavDate, hasPortfolioAsOf, hasVerifiedBadge, hasNotice });

    testResults.push({
      scenario: 'Fund Detail Separate Dates (NAV vs Portfolio)',
      pass: hasNavDate && hasPortfolioAsOf && hasVerifiedBadge && hasNotice,
      details: { hasNavDate, hasPortfolioAsOf, hasVerifiedBadge, hasNotice },
    });

    await client.captureScreenshot('task22_02_fund_detail_dates.png');

    // 3. ADMIN SYNC LOGS
    console.log('\n--- Scenario 3: Admin Sync Logs Timestamps Verification ---');
    await client.navigate('http://127.0.0.1:5173/admin/sync-logs');
    await sleep(2000);

    const syncLogsText = await client.evaluate(`document.body.innerText`);
    const hasIstTimezone = syncLogsText.includes('IST');
    const has20260930 = syncLogsText.includes('2026-09-30');

    console.log('Sync Logs Checks:', { hasIstTimezone, has20260930 });

    testResults.push({
      scenario: 'Admin Sync Logs IST Timestamps & Portfolio Month',
      pass: hasIstTimezone && has20260930,
      details: { hasIstTimezone, has20260930 },
    });

    await client.captureScreenshot('task22_03_sync_logs_dates.png');

    // 4. SECURITY DETAIL - HDFC BANK (INE040A01034)
    console.log('\n--- Scenario 4: Security Detail Holdings Date Verification ---');
    await client.navigate('http://127.0.0.1:5173/securities/INE040A01034');
    await sleep(2000);

    const securityText = await client.evaluate(`document.body.innerText`);
    const hasSecurityDisclosure = securityText.includes('30 September 2026');

    console.log('Security Detail Checks:', { hasSecurityDisclosure });

    testResults.push({
      scenario: 'Security Detail Portfolio Breakdown Disclosure Date',
      pass: hasSecurityDisclosure,
      details: { hasSecurityDisclosure },
    });

    await client.captureScreenshot('task22_04_security_detail_dates.png');

    console.log('\n============================================================');
    console.log('TEST RESULTS SUMMARY:');
    console.log(JSON.stringify(testResults, null, 2));
    const allPassed = testResults.every((t) => t.pass);
    console.log(`ALL SCENARIOS PASSED: ${allPassed}`);
    console.log('============================================================');
  } catch (err) {
    console.error('Test execution failed:', err);
  } finally {
    await client.close();
  }
}

run();
