const https = require('https');

function checkUrl(urlStr) {
  return new Promise((resolve) => {
    try {
      const u = new URL(urlStr);
      const req = https.request(u, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
        resolve({ url: urlStr, status: res.statusCode, headers: res.headers });
      });
      req.on('error', (e) => resolve({ url: urlStr, error: e.message }));
      req.end();
    } catch (e) {
      resolve({ url: urlStr, error: e.message });
    }
  });
}

async function main() {
  const urls = [
    'https://files.hdfcfund.com/s3fs-public/2024-11/HDFC%20Large%20and%20Mid%20Cap%20Fund-SID.pdf',
    'https://www.motilaloswalmf.com/content/dam/motilal-mf/downloads/mf/sid/2026/may/SID_Motilal%20Oswal%20Nasdaq%20Q%2050%20ETF.pdf'
  ];
  for (const url of urls) {
    const res = await checkUrl(url);
    console.log(JSON.stringify(res, null, 2));
  }
}

main();
