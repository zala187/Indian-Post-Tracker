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
      
      let textChunks = [];
      const tjRegex = /(?:\[(.*?)\]\s*TJ|\((.*?)\)\s*Tj)/gs;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(decStr)) !== null) {
        if (tjMatch[2] !== undefined) {
          textChunks.push(tjMatch[2]);
        } else if (tjMatch[1] !== undefined) {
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

const files = [
  'ppfas_liquid_sid.pdf',
  'ppfas_elss_sid.pdf',
  'ppfas_conservative_hybrid_sid.pdf'
];

for (const fn of files) {
  const p = `backend/data/evidence-closure-task25g/${fn}`;
  const pages = parsePdf(p);
  console.log(`\n=================== ${fn} (Pages: ${pages.length}) ===================`);
  for (const page of pages) {
    const lower = page.text.toLowerCase();
    if (lower.includes('who manages the scheme') || lower.includes('fund manager') && (lower.includes('raj mehta') || lower.includes('rajeev thakkar') || lower.includes('mansi'))) {
      console.log(`[Fund Manager] Page ${page.pageNum}:`, page.text.replace(/\s+/g, ' ').slice(0, 200));
    }
    if (lower.includes('load structure') || (lower.includes('exit load') && (lower.includes('day 1') || lower.includes('3 years') || lower.includes('lock-in') || lower.includes('1.00%')))) {
      console.log(`[Exit Load] Page ${page.pageNum}:`, page.text.replace(/\s+/g, ' ').slice(0, 250));
    }
  }
}
