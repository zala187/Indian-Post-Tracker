const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\zalam\\.gemini\\antigravity\\brain\\61d43424-50f4-4620-bf80-a1073532b2ad\\scratch\\chrome-debug-143451';

if (!fs.existsSync(userDataDir)) fs.mkdirSync(userDataDir, { recursive: true });

async function debug143451() {
  const chrome = spawn(chromePath, [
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
  const res = await fetch('http://127.0.0.1:9222/json');
  const targets = await res.json();
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let msgId = 1;
  const pending = new Map();
  ws.onmessage = (e) => {
    const d = JSON.parse(e.data);
    if (d.id && pending.has(d.id)) {
      pending.get(d.id)(d);
      pending.delete(d.id);
    }
  };

  function send(method, params = {}) {
    const id = msgId++;
    return new Promise(r => {
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');

  console.log('Navigating to http://127.0.0.1:5173/funds/143451 ...');
  await send('Page.navigate', { url: 'http://127.0.0.1:5173/funds/143451' });
  await new Promise(r => setTimeout(r, 4000));

  const pageInfo = await send('Runtime.evaluate', {
    expression: `(() => {
      return {
        url: window.location.href,
        title: document.title,
        h1: document.querySelector('h1')?.innerText,
        bodyTextSnippet: document.body.innerText.slice(0, 1000),
        allDivsWithAmber: Array.from(document.querySelectorAll('div')).filter(d => d.className.includes('amber')).map(d => ({
          class: d.className,
          text: d.innerText
        })),
        allBadges: Array.from(document.querySelectorAll('span')).map(s => s.innerText).filter(t => t.length < 50)
      };
    })()`,
    returnByValue: true
  });

  console.log('Result for /funds/143451:');
  console.log(JSON.stringify(pageInfo.result?.result?.value, null, 2));

  ws.close();
  chrome.kill();
}

debug143451().catch(console.error);
