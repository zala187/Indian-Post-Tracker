const fs = require('fs');
const zlib = require('zlib');

function getMergedCmap(str) {
  const merged = {};
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  while ((match = streamRegex.exec(str)) !== null) {
    const dict = match[1];
    if (dict.includes('/FlateDecode')) {
      try {
        const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
        if (dec.includes('begincmap') || dec.includes('beginbfrange') || dec.includes('beginbfchar')) {
          const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
          let m;
          while ((m = bfcharRegex.exec(dec)) !== null) {
            merged[m[1].toLowerCase()] = String.fromCharCode(parseInt(m[2], 16));
          }
          const bfrangeRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
          while ((m = bfrangeRegex.exec(dec)) !== null) {
            const start = parseInt(m[1], 16);
            const end = parseInt(m[2], 16);
            let uni = parseInt(m[3], 16);
            for (let i = start; i <= end; i++) {
              const hexKey = i.toString(16).padStart(4, '0').toLowerCase();
              merged[hexKey] = String.fromCharCode(uni);
              uni++;
            }
          }
        }
      } catch(e) {}
    }
  }
  return merged;
}

function decodeStreamWithCmap(decStr, cmap) {
  let decodedText = '';
  // match hex strings in <....>
  const hexRegex = /<([0-9A-Fa-f]+)>/g;
  let m;
  let lastIdx = 0;
  
  // Also handle TJ arrays
  const tjRegex = /\[(.*?)\]\s*TJ/gs;
  let tjMatch;
  const chunks = [];
  
  while ((tjMatch = tjRegex.exec(decStr)) !== null) {
    const inner = tjMatch[1];
    const subHexRegex = /<([0-9A-Fa-f]+)>/g;
    let subM;
    let strChunk = '';
    while ((subM = subHexRegex.exec(inner)) !== null) {
      const hex = subM[1];
      // divide into 4-char groups
      for (let i = 0; i < hex.length; i += 4) {
        const charCode = hex.substr(i, 4).toLowerCase();
        strChunk += cmap[charCode] || '?';
      }
    }
    if (strChunk.length > 0) chunks.push(strChunk);
  }
  return chunks.join(' ');
}

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');
const cmap = getMergedCmap(str);
console.log(`Merged CMap size: ${Object.keys(cmap).length}`);

const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let s = 0;
while ((match = streamRegex.exec(str)) !== null) {
  s++;
  try {
    const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
    const text = decodeStreamWithCmap(dec, cmap);
    const lower = text.toLowerCase();
    if (lower.includes('somani') || lower.includes('harsh dave') || (lower.includes('exit load') && lower.includes('nil'))) {
      console.log(`\n================ Stream #${s} MATCH ================`);
      console.log(text.slice(0, 400));
    }
  } catch(e) {}
}
