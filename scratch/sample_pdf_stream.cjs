const fs = require('fs');
const zlib = require('zlib');

function extractPdfStreams(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let fullText = [];
  while ((match = streamRegex.exec(str)) !== null) {
    try {
      const decompressed = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
      fullText.push(decompressed.toString('latin1'));
    } catch(e) {}
  }
  return fullText.join('\n');
}

const raw = extractPdfStreams('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
console.log('Sample stream (500 chars):');
console.log(raw.substring(0, 1000));
