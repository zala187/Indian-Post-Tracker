const zlib = require('zlib');

async function checkSamcoAddendum() {
  const url = 'https://media.samcomf.com/scomamc/amc_documents/49Noticecumaddendum_ChangeinexitloadofSamcoActiveMomentumFund_1789030746.pdf';
  console.log(`Downloading Samco Addendum: ${url}`);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  console.log('Status:', res.status, 'Len:', res.headers.get('content-length'));
  const buf = Buffer.from(await res.arrayBuffer());
  const str = buf.toString('latin1');
  
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let text = '';
  while ((match = streamRegex.exec(str)) !== null) {
    try {
      const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
      const tjMatches = dec.match(/\[(.*?)\]\s*TJ/g) || dec.match(/\(([^)]+)\)\s*Tj/g) || [];
      for (const tj of tjMatches) {
        const words = tj.match(/\(([^)]+)\)/g) || [];
        text += words.map(w => w.slice(1, -1)).join('') + ' ';
      }
    } catch(e) {}
  }
  console.log(`Extracted text (${text.length} chars):`);
  console.log(text.slice(0, 1500));
}

checkSamcoAddendum().catch(console.error);
