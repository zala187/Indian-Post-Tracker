const fs = require('fs');
const zlib = require('zlib');

function parsePdf(filePath) {
  const buf = fs.readFileSync(filePath);
  const str = buf.toString('latin1');
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let pages = [];
  let pageNum = 0;
  
  while ((match = streamRegex.exec(str)) !== null) {
    const rawStream = Buffer.from(match[1], 'latin1');
    try {
      const decompressed = zlib.inflateSync(rawStream);
      const decStr = decompressed.toString('utf8');
      
      // Extract Tj and TJ strings
      let textChunks = [];
      const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj)/gs;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(decStr)) !== null) {
        if (tjMatch[2] !== undefined) {
          textChunks.push(tjMatch[2]);
        } else if (tjMatch[1] !== undefined) {
          // Inside [...] there are strings in parentheses and spacing numbers
          const subRegex = /\((.*?)\)/g;
          let subMatch;
          let innerWords = [];
          while ((subMatch = subRegex.exec(tjMatch[1])) !== null) {
            innerWords.push(subMatch[1]);
          }
          textChunks.push(innerWords.join(''));
        }
      }
      
      const pageText = textChunks.join(' ');
      if (pageText.length > 50) {
        pageNum++;
        pages.push({ pageNum, text: pageText });
      }
    } catch(e) {}
  }
  return pages;
}

const pages = parsePdf('backend/data/evidence-closure-task25g/ppfas_flexicap_sid.pdf');
console.log('Total extracted pages:', pages.length);

for (const p of pages) {
  if (p.text.toLowerCase().includes('exit load') || p.text.toLowerCase().includes('fund manager')) {
    console.log(`\n--- Page ${p.pageNum} (length: ${p.text.length}) ---`);
    const preview = p.text.replace(/\s+/g, ' ').slice(0, 300);
    console.log(preview);
  }
}
