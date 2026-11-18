const https = require('https');

function getUrl(urlStr) {
  return new Promise((resolve) => {
    try {
      const u = new URL(urlStr);
      const req = https.request(u, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Referer': 'https://www.hdfcfund.com/'
        }
      }, (res) => {
        let len = 0;
        res.on('data', chunk => len += chunk.length);
        res.on('end', () => {
          resolve({ url: urlStr, status: res.statusCode, length: len, headers: res.headers });
        });
      });
      req.on('error', (e) => resolve({ url: urlStr, error: e.message }));
      req.end();
    } catch (e) {
      resolve({ url: urlStr, error: e.message });
    }
  });
}

async function main() {
  const res = await getUrl('https://files.hdfcfund.com/s3fs-public/2024-11/HDFC%20Large%20and%20Mid%20Cap%20Fund-SID.pdf');
  console.log(JSON.stringify(res, null, 2));
}

main();
