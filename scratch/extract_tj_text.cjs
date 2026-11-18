const fs = require('fs');
const zlib = require('zlib');

function extractPdfStreams(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let fullText = [];
  
  while ((match = streamRegex.exec(str)) !== null) {
    const rawStream = Buffer.from(match[1], 'latin1');
    try {
      const decompressed = zlib.inflateSync(rawStream);
      fullText.push(decompressed.toString('utf8'));
    } catch(e) {}
  }
  return fullText.join('\n');
}

const raw = extractPdfStreams('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');

// Match text within Tj / TJ
const tjRegex = /\(([^)]+)\)\s*Tj/g;
let m;
let words = [];
while ((m = tjRegex.exec(raw)) !== null) {
  words.push(m[1]);
}
const text = words.join(' ');
console.log('Total words joined:', words.length);

const idx = text.indexOf('Benchmark');
if (idx !== -1) {
  console.log('Snippet around Benchmark:');
  console.log(text.substring(idx - 100, idx + 400));
}

// Search for CRISIL
const cIdx = text.indexOf('CRISIL Liquid Debt');
if (cIdx !== -1) {
  console.log('Snippet around CRISIL Liquid Debt:');
  console.log(text.substring(cIdx - 50, cIdx + 150));
}
