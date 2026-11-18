const fs = require('fs');
const zlib = require('zlib');

function extractPdfStreams(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let fullText = [];
  let streamCount = 0;
  
  while ((match = streamRegex.exec(str)) !== null) {
    streamCount++;
    const rawStream = Buffer.from(match[1], 'latin1');
    try {
      const decompressed = zlib.inflateSync(rawStream);
      const decStr = decompressed.toString('utf8');
      fullText.push(decStr);
    } catch(e) {
      // not flate or raw
    }
  }
  return { streamCount, text: fullText.join('\n') };
}

const res = extractPdfStreams('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
console.log('PPFAS Liquid SID streams:', res.streamCount, 'Text length:', res.text.length);

const lines = res.text.split('\n');
lines.forEach((l, idx) => {
  if (l.toLowerCase().includes('benchmark') && (l.toLowerCase().includes('crisil') || l.toLowerCase().includes('liquid debt'))) {
    console.log(`Line ${idx + 1}: ${l}`);
  }
});
