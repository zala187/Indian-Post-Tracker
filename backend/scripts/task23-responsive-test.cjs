const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\chrome-task23-profile';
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
    console.log('[CDP] Launching Chrome headless for Task 23 responsive verification...');
    this.chrome = spawn(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=9222',
      '--window-size=1440,900',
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
    await this.send('Emulation.setFocusEmulationEnabled', { enabled: true });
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

  async setViewport(width, height) {
    console.log(`[CDP] Setting viewport to ${width}x${height} (mobile: ${width < 768})`);
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    await sleep(400);
  }

  async navigate(url, waitMs = 2500) {
    console.log(`[CDP] Navigating to: ${url}`);
    await this.send('Page.navigate', { url });
    await sleep(waitMs);
  }

  async captureScreenshot(filename) {
    const fullPath = path.join(screenshotDir, filename);
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(fullPath, Buffer.from(data, 'base64'));
    console.log(`[CDP] Saved screenshot: ${filename}`);
    return fullPath;
  }

  async eval(expression) {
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
    console.log('[CDP] Chrome closed.');
  }
}

async function runResponsiveTestSuite() {
  const client = new ChromeClient();
  const results = {
    testedAt: new Date().toISOString(),
    viewports: {},
    auditChecks: [],
  };

  try {
    await client.start();

    const viewports = [
      { name: 'desktop', width: 1440, height: 900, label: 'Desktop (1440x900)' },
      { name: 'laptop', width: 1366, height: 768, label: 'Laptop (1366x768)' },
      { name: 'tablet', width: 768, height: 1024, label: 'Tablet (768x1024)' },
      { name: 'mobile', width: 375, height: 812, label: 'Mobile (375x812)' },
    ];

    // 1. DESKTOP (1440x900)
    console.log('\n======================================================');
    console.log('1. TESTING DESKTOP VIEWPORT (1440x900)');
    console.log('======================================================');
    await client.setViewport(1440, 900);

    // Explorer
    await client.navigate('http://127.0.0.1:5173/funds');
    await client.captureScreenshot('task23_01_desktop_explorer_1440.png');
    const desktopExplorerData = await client.eval(`({
      title: document.title,
      heading: document.querySelector('h1')?.textContent,
      rowsCount: document.querySelectorAll('tbody tr').length,
      hasPagination: !!document.querySelector('nav[role="navigation"]'),
      bodyScrollWidth: document.body.scrollWidth,
      windowWidth: window.innerWidth,
      overflow: document.body.scrollWidth > window.innerWidth
    })`);
    console.log('Desktop Explorer Evaluation:', desktopExplorerData);

    // Fund Detail - Parag Parikh Flexi Cap (122639)
    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await client.captureScreenshot('task23_02_desktop_fund_detail_1440.png');
    const desktopDetailData = await client.eval(`({
      fundName: document.querySelector('h1')?.textContent,
      holdingsCount: document.querySelectorAll('tbody tr').length,
      statCardsCount: document.querySelectorAll('.grid-cols-1.sm\\\\:grid-cols-2.lg\\\\:grid-cols-4 > div').length,
      aumText: document.querySelector('.grid-cols-1.sm\\\\:grid-cols-2.lg\\\\:grid-cols-4 > div:first-child')?.textContent
    })`);
    console.log('Desktop Fund Detail Evaluation:', desktopDetailData);

    // Security Detail - HDFC Bank (INE040A01034)
    await client.navigate('http://127.0.0.1:5173/securities/INE040A01034');
    await client.captureScreenshot('task23_03_desktop_security_detail_1440.png');
    const desktopSecurityData = await client.eval(`({
      securityName: document.querySelector('h1')?.textContent,
      holdingFundsCount: document.querySelectorAll('tbody tr').length,
      summaryCardsCount: document.querySelectorAll('.grid-cols-1.md\\\\:grid-cols-3 > div').length
    })`);
    console.log('Desktop Security Detail Evaluation:', desktopSecurityData);

    // Sync Logs
    await client.navigate('http://127.0.0.1:5173/admin/sync-logs');
    await client.captureScreenshot('task23_04_desktop_sync_logs_1440.png');

    // 2. LAPTOP (1366x768)
    console.log('\n======================================================');
    console.log('2. TESTING LAPTOP VIEWPORT (1366x768)');
    console.log('======================================================');
    await client.setViewport(1366, 768);
    await client.navigate('http://127.0.0.1:5173/funds');
    await client.captureScreenshot('task23_05_laptop_explorer_1366.png');

    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await client.captureScreenshot('task23_06_laptop_fund_detail_1366.png');

    // 3. TABLET (768x1024)
    console.log('\n======================================================');
    console.log('3. TESTING TABLET VIEWPORT (768x1024)');
    console.log('======================================================');
    await client.setViewport(768, 1024);
    await client.navigate('http://127.0.0.1:5173/funds');
    await client.captureScreenshot('task23_07_tablet_explorer_768.png');
    const tabletExplorerData = await client.eval(`({
      bodyScrollWidth: document.body.scrollWidth,
      windowWidth: window.innerWidth,
      hasOverflow: document.body.scrollWidth > window.innerWidth,
      tableContainerOverflow: getComputedStyle(document.querySelector('.overflow-x-auto') || document.body).overflowX
    })`);
    console.log('Tablet Explorer Evaluation:', tabletExplorerData);

    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await client.captureScreenshot('task23_08_tablet_fund_detail_768.png');

    // 4. MOBILE (375x812 - iPhone X / 13 mini)
    console.log('\n======================================================');
    console.log('4. TESTING MOBILE VIEWPORT (375x812)');
    console.log('======================================================');
    await client.setViewport(375, 812);

    // Explorer Mobile
    await client.navigate('http://127.0.0.1:5173/funds');
    await client.captureScreenshot('task23_09_mobile_explorer_375.png');
    const mobileExplorerData = await client.eval(`({
      bodyScrollWidth: document.body.scrollWidth,
      windowWidth: window.innerWidth,
      hasPageOverflow: document.body.scrollWidth > window.innerWidth,
      menuButtonSize: (() => {
        const btn = document.querySelector('button[aria-label="Open sidebar"]');
        if (!btn) return null;
        const rect = btn.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      })(),
      tableHasHorizontalScroll: (() => {
        const container = document.querySelector('.overflow-x-auto');
        if (!container) return false;
        return container.scrollWidth > container.clientWidth;
      })()
    })`);
    console.log('Mobile Explorer Evaluation:', mobileExplorerData);

    // Fund Detail Mobile
    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await client.captureScreenshot('task23_10_mobile_fund_detail_375.png');
    const mobileDetailData = await client.eval(`({
      heading: document.querySelector('h1')?.textContent,
      holdingsCount: document.querySelectorAll('tbody tr').length,
      hasHorizontalTableScroll: (() => {
        const tableContainer = document.querySelectorAll('.overflow-x-auto')[0];
        return tableContainer ? tableContainer.scrollWidth > tableContainer.clientWidth : false;
      })()
    })`);
    console.log('Mobile Fund Detail Evaluation:', mobileDetailData);

    // Security Detail Mobile
    await client.navigate('http://127.0.0.1:5173/securities/INE040A01034');
    await client.captureScreenshot('task23_11_mobile_security_detail_375.png');

    // Sync Logs Mobile
    await client.navigate('http://127.0.0.1:5173/admin/sync-logs');
    await client.captureScreenshot('task23_12_mobile_sync_logs_375.png');

    console.log('\n======================================================');
    console.log('ALL RESPONSIVE AUDIT SCREENSHOTS CAPTURED SUCCESSFULLY!');
    console.log('======================================================\n');
  } catch (err) {
    console.error('Responsive test failed:', err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

runResponsiveTestSuite();
