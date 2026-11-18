const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
const str = buf.toString('latin1');

function extractTJ(dec) {
  const arrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
  let m;
  let textChunks = [];
  while ((m = arrayRegex.exec(dec)) !== null) {
    const parenMatches = m[1].match(/\(([^)]*)\)/g);
    if (parenMatches) {
      textChunks.push(parenMatches.map(p => p.slice(1, -1)).join(''));
    }
  }
  return textChunks.join(' ');
}

const streamRegex = /(\d+)\s+0\s+obj[\s\S]*?stream\r?\n([\s\S]*?)\r?\nendstream/g;
let sMatch;
while ((sMatch = streamRegex.exec(str)) !== null) {
  const objNum = sMatch[1];
  if (objNum === '38' || objNum === '78') {
    const dec = zlib.inflateSync(Buffer.from(sMatch[2], 'latin1')).toString('latin1');
    const text = extractTJ(dec);
    console.log(`\n================ OBJ ${objNum} ================`);
    const idx = text.indexOf('BENCHMARK');
    if (idx !== -1) {
      console.log(text.substring(idx - 100, idx + 400));
    }
    const idx2 = text.indexOf('CRISIL Liquid Debt A - I Index');
    if (idx2 !== -1) {
      console.log('Around CRISIL:', text.substring(idx2 - 100, idx2 + 200));
    }
  }
}
