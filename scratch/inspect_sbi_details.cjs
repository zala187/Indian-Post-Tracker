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

const sbiFiles = ['sbi_largecap_sid.pdf', 'sbi_largemidcap_sid.pdf', 'sbi_focused_sid.pdf'];

for (const sf of sbiFiles) {
  const pages = parsePdf(`backend/data/evidence-closure-task25g/${sf}`);
  console.log(`\n=================== ${sf} ===================`);
  for (const p of pages) {
    const t = p.text;
    const lower = t.toLowerCase();
    if (lower.includes('dinesh') || lower.includes('saurabh') || lower.includes('srinivasan') || lower.includes('balachandran') || lower.includes('pant')) {
      console.log(`[Manager] Page ${p.pageNum}:`, t.replace(/\s+/g, ' ').slice(0, 160));
    }
    if (lower.includes('0.25%') || lower.includes('0.10%') || (lower.includes('1.00%') && lower.includes('exit load'))) {
      console.log(`[Exit Load] Page ${p.pageNum}:`, t.replace(/\s+/g, ' ').slice(0, 160));
    }
    if (lower.includes('benchmark') && (lower.includes('bse 100') || lower.includes('bse 500') || lower.includes('largemidcap 250') || lower.includes('s&p bse 100') || lower.includes('s&p bse 500'))) {
      console.log(`[Benchmark] Page ${p.pageNum}:`, t.replace(/\s+/g, ' ').slice(0, 160));
    }
  }
}
