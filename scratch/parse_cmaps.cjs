const fs = require('fs');
const zlib = require('zlib');

function extractCmaps(str) {
  const cmapMap = {}; // fontName/id -> map of hex to char
  // Find streams that contain /CIDInit or begincmap
  const streamRegex = /<<([^>]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  let c = 0;
  while ((match = streamRegex.exec(str)) !== null) {
    const dict = match[1];
    if (dict.includes('/FlateDecode')) {
      try {
        const dec = zlib.inflateSync(Buffer.from(match[2], 'latin1')).toString('latin1');
        if (dec.includes('begincmap') || dec.includes('beginbfrange') || dec.includes('beginbfchar')) {
          c++;
          const map = {};
          // Parse beginbfchar
          const bfcharRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
          let m;
          while ((m = bfcharRegex.exec(dec)) !== null) {
            const code = parseInt(m[1], 16);
            const unicode = parseInt(m[2], 16);
            map[code] = String.fromCharCode(unicode);
          }
          // Parse beginbfrange
          const bfrangeRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
          while ((m = bfrangeRegex.exec(dec)) !== null) {
            const start = parseInt(m[1], 16);
            const end = parseInt(m[2], 16);
            let uni = parseInt(m[3], 16);
            for (let i = start; i <= end; i++) {
              map[i] = String.fromCharCode(uni);
              uni++;
            }
          }
          cmapMap[c] = map;
        }
      } catch(e) {}
    }
  }
  return cmapMap;
}

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');
const cmaps = extractCmaps(str);
console.log(`Found ${Object.keys(cmaps).length} CMaps in Tata PDF`);
for (const k of Object.keys(cmaps)) {
  console.log(`CMap #${k} has ${Object.keys(cmaps[k]).length} character mappings`);
}
