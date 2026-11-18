const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\chrome-task22a-profile';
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
    console.log('[CDP] Launching Chrome headless for Task 22A verification...');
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

    // 1. FUND EXPLORER UI TEXT
    console.log('\n--- Scenario 1: Fund Explorer Statutory Banner Text Verification ---');
    await client.navigate('http://127.0.0.1:5173/funds');
    await sleep(2000);

    const explorerBody = await client.evaluate(`document.body.innerText`);
    const hasSebi2026 = explorerBody.includes('SEBI (Mutual Funds) Regulations, 2026');
    const hasMasterCircularMarch2026 = explorerBody.includes('March 20, 2026');
    const hasPara611 = explorerBody.includes('Paragraph 6.1.1');
    const hasNo59A = !explorerBody.includes('Regulation 59A') && !explorerBody.includes('1996');

    console.log('Explorer Regulatory Checks:', {
      hasSebi2026,
      hasMasterCircularMarch2026,
      hasPara611,
      hasNo59A,
    });

    testResults.push({
      view: 'Fund Explorer Banner',
      pass: hasSebi2026 && hasMasterCircularMarch2026 && hasPara611 && hasNo59A,
      details: { hasSebi2026, hasMasterCircularMarch2026, hasPara611, hasNo59A },
    });

    await client.captureScreenshot('task22a_01_explorer_regulatory_text.png');

    // 2. FUND DETAIL UI TEXT
    console.log('\n--- Scenario 2: Fund Detail Statutory Notice Text Verification ---');
    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await sleep(2000);

    const fundDetailBody = await client.evaluate(`document.body.innerText`);
    const fdHasSebi2026 = fundDetailBody.includes('SEBI (Mutual Funds) Regulations, 2026');
    const fdHasMasterCircularMarch2026 = fundDetailBody.includes('March 20, 2026');
    const fdHasPara611 = fundDetailBody.includes('Paragraph 6.1.1');
    const fdHasNo59A = !fundDetailBody.includes('Regulation 59A') && !fundDetailBody.includes('1996');

    console.log('Fund Detail Regulatory Checks:', {
      fdHasSebi2026,
      fdHasMasterCircularMarch2026,
      fdHasPara611,
      fdHasNo59A,
    });

    testResults.push({
      view: 'Fund Detail Statutory Box',
      pass: fdHasSebi2026 && fdHasMasterCircularMarch2026 && fdHasPara611 && fdHasNo59A,
      details: { fdHasSebi2026, fdHasMasterCircularMarch2026, fdHasPara611, fdHasNo59A },
    });

    await client.captureScreenshot('task22a_02_fund_detail_regulatory_text.png');

    console.log('\n============================================================');
    console.log('TASK 22A VERIFICATION SUMMARY:');
    console.log(JSON.stringify(testResults, null, 2));
    const allPassed = testResults.every((t) => t.pass);
    console.log(`ALL REGULATORY CHECKS PASSED: ${allPassed}`);
    console.log('============================================================');
  } catch (err) {
    console.error('Verification failed:', err);
  } finally {
    await client.close();
  }
}

run();
