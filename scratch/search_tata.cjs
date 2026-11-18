const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function decodeTjStream(decStr) {
  // Extract text from TJ arrays and Tj operators
  // TJ: [ (text) 10 (text) ] TJ
  // Tj: (text) Tj
  const lines = [];
  const regex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj)/gs;
  let match;
  while ((match = regex.exec(decStr)) !== null) {
    if (match[2] !== undefined) {
      lines.push(match[2].replace(/\\([()\\])/g, '$1'));
    } else if (match[1] !== undefined) {
      const subRegex = /\((.*?)\)/gs;
      let subMatch;
      let words = [];
      while ((subMatch = subRegex.exec(match[1])) !== null) {
        words.push(subMatch[1].replace(/\\([()\\])/g, '$1'));
      }
      lines.push(words.join(''));
    }
  }
  return lines.join(' ');
}

function searchPdf(filePath, terms) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let s = 0;
  console.log(`Searching ${filePath}...`);
  while ((match = streamRegex.exec(str)) !== null) {
    s++;
    try {
      const dec = zlib.inflateSync(Buffer.from(match[1], 'latin1'));
      const decStr = dec.toString('latin1');
      const text = decodeTjStream(decStr);
      for (const term of terms) {
        if (text.toLowerCase().includes(term.toLowerCase())) {
          console.log(`\n=== Stream #${s} matched '${term}' ===`);
          const idx = text.toLowerCase().indexOf(term.toLowerCase());
          const start = Math.max(0, idx - 150);
          const end = Math.min(text.length, idx + 250);
          console.log(text.substring(start, end));
        }
      }
    } catch(e) {}
  }
}

searchPdf('backend/data/evidence-task6/tata_money_market_sid.pdf', ['Somani', 'Harsh Dave', 'Exit Load', 'Money Market Fund']);
