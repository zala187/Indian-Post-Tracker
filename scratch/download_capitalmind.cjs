const zlib = require('zlib');

async function downloadCapitalmindSid() {
  const url = 'https://capitalmindmf.com/img/docs/SID_Capitalmind_Flexi_Cap_Fund.pdf';
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://capitalmindmf.com/flexicap-fund.html',
      'Accept': 'application/pdf,*/*'
    }
  });
  console.log('Status:', res.status, 'Type:', res.headers.get('content-type'));
  if (res.status === 200) {
    const buf = Buffer.from(await res.arrayBuffer());
    console.log(`Downloaded Capitalmind SID: ${buf.length} bytes`);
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
            console.log(`[Capitalmind] Stream sample #${found}: ${tjMatches.slice(0, 10).join(' ')}`);
          }
        }
      } catch(e) {}
    }
    console.log(`[Capitalmind] Total text streams: ${found}`);
  }
}

downloadCapitalmindSid().catch(console.error);
