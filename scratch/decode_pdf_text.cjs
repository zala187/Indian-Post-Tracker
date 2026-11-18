const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function decodeHexStream(hexStr) {
  let out = '';
  for (let i = 0; i < hexStr.length; i += 4) {
    const code = parseInt(hexStr.substring(i, i + 4), 16);
    if (code === 3) {
      out += ' ';
    } else if (code >= 35 && code <= 126 + 3) {
      out += String.fromCharCode(code - 3);
    } else {
      out += `[${code}]`;
    }
  }
  return out;
}

function extractTextFromPdf(filename) {
  const filePath = path.resolve('backend/data/evidence-closure-task25g', filename);
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let s = 0;
  let fullText = [];

  while ((match = streamRegex.exec(str)) !== null) {
    s++;
    const raw = Buffer.from(match[2], 'latin1');
    try {
      const dec = zlib.inflateSync(raw).toString('latin1');
      if (dec.includes('<') && dec.includes('>Tj')) {
        const tjMatches = dec.match(/<([0-9A-Fa-f]+)>Tj/g) || [];
        for (const m of tjMatches) {
          const hex = m.replace(/^</, '').replace(/>Tj$/, '');
          fullText.push(decodeHexStream(hex));
        }
      }
    } catch(e) {}
  }
  return fullText.join(' ');
}

console.log('=== TATA QUANT MERGER NOTICE ===');
const quantText = extractTextFromPdf('tata_quant_merger_notice.pdf');
console.log(quantText.substring(0, 1500));

console.log('\n=== TATA IBX GILT 2026 MERGER NOTICE ===');
const ibxText = extractTextFromPdf('tata_ibx_gilt_2026_merger_notice.pdf');
console.log(ibxText.substring(0, 1500));
