const zlib = require('zlib');

async function testTjArray(url, name) {
  console.log(`\nTesting TJ Array on ${name}...`);
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const buf = Buffer.from(await res.arrayBuffer());
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let found = 0;
  while ((match = streamRegex.exec(str)) !== null) {
    try {
      const dec = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
      const decStr = dec.toString('latin1');
      const tjMatches = decStr.match(/\[(.*?)\]\s*TJ/g);
      if (tjMatches && tjMatches.length > 5) {
        // extract all text in parentheses
        const words = [];
        for (const tj of tjMatches) {
          const sub = tj.match(/\(([^)]+)\)/g);
          if (sub) {
            words.push(...sub.map(s => s.slice(1, -1)));
          }
        }
        const joined = words.join('');
        if (joined.length > 30) {
          found++;
          if (found <= 2) {
            console.log(`[${name}] Stream text sample (${joined.length} chars): ${joined.slice(0, 150)}`);
          }
        }
      }
    } catch(e) {}
  }
  console.log(`[${name}] Total TJ text streams: ${found}`);
}

async function run() {
  await testTjArray('https://www.dspim.com/media/pages/downloads/8df14d1f53-1757771717/sid-dsp-liquidity-fund-nov24.pdf', 'DSP');
  await testTjArray('https://www.quantumamc.com/regulatory-document/Scheme-Information-Document/102', 'Quantum');
  await testTjArray('https://www.samcomf.com/amc-document-download/KIM_ActiveMomentum_1764331310.pdf', 'Samco');
  await testTjArray('https://mf.nipponindiaim.com/FundsAndPerformance/ProductNotes/NipponIndia-Corporate-Bond-Fund-Jun-2026.pdf', 'Nippon');
}

run().catch(console.error);
