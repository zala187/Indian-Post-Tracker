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

const res = extractPdfStreams('backend/data/evidence-closure-task25g/ppfas_flexicap_sid.pdf');
console.log('Flexi Cap streams:', res.streamCount, 'Extracted text length:', res.text.length);

// Search for fund manager
const mgrMatches = res.text.match(/(?:Rajeev|Raunak|Raj Mehta|Rukun)[^\n]+/gi);
console.log('Manager matches in text:', mgrMatches ? mgrMatches.slice(0, 5) : 'None');

// Search for exit load
const exitMatches = res.text.match(/exit load[^\n]+/gi);
console.log('Exit load matches:', exitMatches ? exitMatches.slice(0, 5) : 'None');
