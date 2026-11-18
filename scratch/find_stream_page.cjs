const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-closure-task25g/ppfas_liquid_sid.pdf');
const str = buf.toString('latin1');

const streamRegex = /(\d+)\s+0\s+obj[\s\S]*?stream\r?\n([\s\S]*?)\r?\nendstream/g;
let sMatch;
let matchingObjs = [];

while ((sMatch = streamRegex.exec(str)) !== null) {
  const objNum = sMatch[1];
  try {
    const dec = zlib.inflateSync(Buffer.from(sMatch[2], 'latin1')).toString('latin1');
    if (dec.includes('CRISIL') && dec.includes('Liquid Debt')) {
      matchingObjs.push(objNum);
    }
  } catch(e) {}
}
console.log('Stream objects with match:', matchingObjs);

// Now find which page objects reference these stream objects
const pageObjRegex = /(\d+)\s+0\s+obj\s*<<[\s\S]*?\/Type\s*\/Page\b[\s\S]*?>>/g;
let pMatch;
let pageIdx = 0;
while ((pMatch = pageObjRegex.exec(str)) !== null) {
  pageIdx++;
  const pageContent = pMatch[0];
  for (const objNum of matchingObjs) {
    if (pageContent.includes(`${objNum} 0 R`)) {
      console.log(`Page ${pageIdx} (Obj ${pMatch[1]}) references stream obj ${objNum}!`);
    }
  }
}
