const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\chrome-test-profile';

if (!fs.existsSync(userDataDir)) {
  fs.mkdirSync(userDataDir, { recursive: true });
}

async function testCdp() {
  console.log('Starting Chrome with remote debugging on port 9222...');
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDataDir}`,
    '--remote-debugging-port=9222',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  console.log('Fetching targets from http://127.0.0.1:9222/json...');
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  console.log('Found targets:', targets.length);
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  console.log('Target WS URL:', pageTarget.webSocketDebuggerUrl);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  console.log('WebSocket connected to Chrome DevTools Protocol!');

  let msgId = 1;
  const pending = new Map();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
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

  // Navigate to frontend
  console.log('Navigating to http://127.0.0.1:5173...');
  await send('Page.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:5173' });
  await new Promise(r => setTimeout(r, 3000));

  // Evaluate title and content
  const evalResult = await send('Runtime.evaluate', {
    expression: 'document.title + " | Schemes count text: " + document.body.innerText.slice(0, 300)'
  });
  console.log('Page Evaluation Result:');
  console.log(evalResult.result.value);

  // Take screenshot
  console.log('Taking screenshot...');
  const screenshotRes = await send('Page.captureScreenshot', { format: 'png' });
  const imgBuffer = Buffer.from(screenshotRes.result.data, 'base64');
  const screenshotPath = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\687be6dd-c216-44ec-9a22-d7cf9481d634\\scratch\\explorer_initial.png';
  fs.writeFileSync(screenshotPath, imgBuffer);
  console.log(`Saved screenshot to: ${screenshotPath} (${imgBuffer.length} bytes)`);

  ws.close();
  chrome.kill();
  console.log('Chrome closed.');
}

testCdp().catch(console.error);
