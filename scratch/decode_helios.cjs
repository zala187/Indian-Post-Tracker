const fs = require('fs');
const zlib = require('zlib');

function decodeHeliosStream(decStr) {
  // Decode TJ arrays: [(text) 2.5 (text)] TJ
  const chunks = [];
  const tjRegex = /\[(.*?)\]\s*TJ/gs;
  let m;
  while ((m = tjRegex.exec(decStr)) !== null) {
    const inner = m[1];
    const subRegex = /\((.*?)\)/gs;
    let subM;
    let line = '';
    while ((subM = subRegex.exec(inner)) !== null) {
      line += subM[1].replace(/\\([()\\])/g, '$1');
    }
    if (line.length > 0) chunks.push(line);
  }
  return chunks.join(' ');
}

const buf = fs.readFileSync('backend/data/evidence-task6/helios_flexicap_sid.pdf');
const str = buf.toString('latin1');
const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  try {
    const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
    const text = decodeHeliosStream(dec);
    const lower = text.toLowerCase();
    if (lower.includes('alok bahl') || lower.includes('pratik singh') || (lower.includes('exit load') && (lower.includes('3 month') || lower.includes('1%') || lower.includes('1.00%')))) {
      console.log(`\n================ Helios Stream #${s} Decoded ================`);
      console.log(text.slice(0, 800));
    }
  } catch(e) {}
}
