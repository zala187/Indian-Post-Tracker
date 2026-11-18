const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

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
    } catch(e) {}
  }
  return { streamCount, text: fullText.join('\n') };
}

const files = [
  'tata_ibx_gilt_2026_merger_notice.pdf',
  'tata_quant_merger_notice.pdf',
  'tata_pharma_benchmark_revision_addendum.pdf'
];

for (const f of files) {
  const p = path.resolve('backend/data/evidence-closure-task25g', f);
  const res = extractPdfStreams(p);
  console.log(`\n=======================================================`);
  console.log(`FILE: ${f}`);
  console.log(`Streams: ${res.streamCount} | Text Length: ${res.text.length}`);
  console.log(`=======================================================`);
  
  // Extract readable text (BT ... ET blocks or plain words)
  const matches = res.text.match(/\((.*?)\)\s*Tj/g) || [];
  const readable = matches.map(m => m.replace(/^\(/, '').replace(/\)\s*Tj$/, '')).join(' ');
  console.log('Readable snippet:');
  console.log(readable.substring(0, 800));
}
