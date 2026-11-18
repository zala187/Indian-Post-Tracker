const zlib = require('zlib');

async function testFetch(url, name) {
  console.log(`\nTesting ${name}: ${url}`);
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  console.log(`Status: ${res.status}`);
  if (res.status !== 200) return;
  const buf = Buffer.from(await res.arrayBuffer());
  const str = buf.toString('latin1');
  console.log(`Size: ${buf.length} bytes`);
  
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let textFound = [];
  while ((match = streamRegex.exec(str)) !== null) {
    try {
      const dec = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
      const decStr = dec.toString('latin1');
      if (decStr.includes('BT')) {
        // Look for literal strings in parentheses (....) Tj or TJ
        const tjMatches = decStr.match(/\(([^)]+)\)\s*Tj/g) || [];
        if (tjMatches.length > 5) {
          textFound.push(tjMatches.slice(0, 10).map(s => s.replace(/\((.*)\)\s*Tj/, '$1')).join(' '));
        }
      }
    } catch(e) {}
  }
  console.log(`Text streams with literal Tj strings: ${textFound.length}`);
  if (textFound.length > 0) {
    console.log(`Sample literal text:`, textFound[0]);
  }
}

async function run() {
  await testFetch('https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf', 'Capitalmind');
  await testFetch('https://www.tatamutualfund.com/system/files/2025-12/Tata%20Money%20Market%20Fund-SID.pdf', 'Tata');
}

run().catch(console.error);
