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

// Match all bracketed arrays followed by TJ: [ (text1) -123 (text2) ... ] TJ
const arrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
let m;
let textChunks = [];
while ((m = arrayRegex.exec(raw)) !== null) {
  const inner = m[1];
  const parenMatches = inner.match(/\(([^)]*)\)/g);
  if (parenMatches) {
    textChunks.push(parenMatches.map(p => p.slice(1, -1)).join(''));
  }
}

const allText = textChunks.join(' ');
console.log('Total extracted text length:', allText.length);

// Search for benchmark in allText
const regex = /(?:Benchmark|benchmark)[^.]{1,200}/gi;
let bMatch;
while ((bMatch = regex.exec(allText)) !== null) {
  if (bMatch[0].toLowerCase().includes('crisil') || bMatch[0].toLowerCase().includes('tier') || bMatch[0].toLowerCase().includes('liquid')) {
    console.log('MATCH:', bMatch[0]);
  }
}
