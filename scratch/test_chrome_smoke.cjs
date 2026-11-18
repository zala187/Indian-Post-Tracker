const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\scratch\\chrome-test-profile';

if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}

async function test() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDataDir}`,
    '--remote-debugging-port=9222',
    'about:blank'
  ]);

  try {
    let connected = false;
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch('http://127.0.0.1:9222/json');
        if (res.ok) {
          const targets = await res.json();
          console.log('Chrome CDP online, targets:', targets.length);
          connected = true;
          break;
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 200));
    }
    if (!connected) throw new Error('Chrome did not respond on 9222');
  } finally {
    chrome.kill();
  }
}

test().catch(console.error);
