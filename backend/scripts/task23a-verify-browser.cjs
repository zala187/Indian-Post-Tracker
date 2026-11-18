const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\chrome-task23a-profile';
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
  }
}

async function verifyBadges() {
  const client = new ChromeClient();
  try {
    await client.start();

    // 1. Test Verified Fund: Parag Parikh Flexi Cap Fund (122639)
    console.log('\nTesting Verified Fund: 122639 (Parag Parikh Flexi Cap Fund)...');
    await client.navigate('http://127.0.0.1:5173/funds/122639');
    await client.captureScreenshot('task23a_01_verified_fund_detail.png');

    const verifiedEval = await client.eval(`({
      fundName: document.querySelector('h1')?.textContent,
      hasVerifiedBadge: !!Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Portfolio Verified')),
      hasUnavailableBadge: !!Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Portfolio Unavailable')),
      badgeText: Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Portfolio'))?.textContent,
      disclosureText: document.querySelector('.bg-amber-50')?.textContent
    })`);
    console.log('Verified Fund Result:', verifiedEval);

    // 2. Test Unavailable Fund: schemeCode 135762 (ID 10)
    console.log('\nTesting Unavailable Fund: 135762 (ID 10)...');
    await client.navigate('http://127.0.0.1:5173/funds/135762');
    await client.captureScreenshot('task23a_02_unavailable_fund_detail.png');

    const unavailableEval = await client.eval(`({
      fundName: document.querySelector('h1')?.textContent,
      hasVerifiedBadge: !!Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Portfolio Verified')),
      hasUnavailableBadge: !!Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Portfolio Unavailable')),
      badgesList: Array.from(document.querySelectorAll('span')).map(s => s.textContent.trim()).filter(t => t.includes('Portfolio')),
      disclosureText: document.querySelector('.bg-amber-50')?.textContent?.trim(),
      tableNotice: document.querySelector('td[colspan="6"]')?.textContent?.trim()
    })`);
    console.log('Unavailable Fund Result:', unavailableEval);

  } catch (err) {
    console.error('CDP verification error:', err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

verifyBadges();
