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
let matchingObjs = [];

while ((sMatch = streamRegex.exec(str)) !== null) {
  const objNum = sMatch[1];
  try {
    const dec = zlib.inflateSync(Buffer.from(sMatch[2], 'latin1')).toString('latin1');
    const text = extractTJ(dec);
    if (text.includes('BENCHMARK ITS PERFORMANCE') || text.includes('CRISIL Liquid Debt A - I Index')) {
      matchingObjs.push({ obj: objNum, snippet: text.substring(0, 300) });
    }
  } catch(e) {}
}

console.log('Matching streams count:', matchingObjs.length);
matchingObjs.forEach(m => console.log(`Obj ${m.obj}: ${m.snippet}`));

// Map to page numbers
const pageObjRegex = /(\d+)\s+0\s+obj\s*<<[\s\S]*?\/Type\s*\/Page\b[\s\S]*?>>/g;
let pMatch;
let pageIdx = 0;
while ((pMatch = pageObjRegex.exec(str)) !== null) {
  pageIdx++;
  const pageContent = pMatch[0];
  for (const m of matchingObjs) {
    if (pageContent.includes(`${m.obj} 0 R`)) {
      console.log(`Page ${pageIdx} (Obj ${pMatch[1]}) references stream obj ${m.obj}!`);
    }
  }
}
