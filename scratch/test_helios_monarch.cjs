const zlib = require('zlib');

async function testFetchPdf(url, name) {
  console.log(`\nTesting ${name}: ${url}`);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    console.log(`Status: ${res.status}, Type: ${res.headers.get('content-type')}`);
    if (res.status === 200) {
      const buf = Buffer.from(await res.arrayBuffer());
      console.log(`Length: ${buf.length} bytes`);
      const str = buf.toString('latin1');
      const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let match;
      let found = 0;
      while ((match = streamRegex.exec(str)) !== null) {
        try {
          const dec = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
          const decStr = dec.toString('latin1');
          const tjMatches = decStr.match(/\[(.*?)\]\s*TJ/g) || decStr.match(/\(([^)]+)\)\s*Tj/g);
          if (tjMatches && tjMatches.length > 5) {
            found++;
            if (found <= 2) {
              console.log(`[${name}] Stream sample #${found}: ${tjMatches.slice(0, 10).join(' ')}`);
            }
          }
        } catch(e) {}
      }
      console.log(`[${name}] Total valid text streams: ${found}`);
    }
  } catch(e) {
    console.log(`Error: ${e.message}`);
  }
}

async function run() {
  await testFetchPdf('https://www.heliosmf.in/wp-content/uploads/2024/05/SID-Helios-Flexi-Cap-Fund.pdf', 'Helios');
  await testFetchPdf('https://www.monarchamc.in/uploads/SID_Monarch_Overnight_Fund_268532c8f1.pdf', 'Monarch');
}

run().catch(console.error);
