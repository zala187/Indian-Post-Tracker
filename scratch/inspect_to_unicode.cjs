const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-task6/tata_money_market_sid.pdf');
const str = buf.toString('latin1');

// Let's find font /F1 and its ToUnicode stream
const f1Match = str.match(/\/F1\s+(\d+)\s+(\d+)\s+R/);
console.log('F1 object reference:', f1Match ? f1Match[0] : 'None');

// Find all ToUnicode objects
const toUnicodeRegex = /\/ToUnicode\s+(\d+)\s+(\d+)\s+R/g;
let m;
const tuObjs = [];
while ((m = toUnicodeRegex.exec(str)) !== null) {
  tuObjs.push(`${m[1]} ${m[2]}`);
}
console.log('ToUnicode stream objects:', tuObjs);

// For each ToUnicode object, let's locate and parse it
for (const objId of tuObjs.slice(0, 3)) {
  const [num, gen] = objId.split(' ');
  const objHeader = `${num} ${gen} obj`;
  const start = str.indexOf(objHeader);
  if (start !== -1) {
    const end = str.indexOf('endobj', start);
    const objContent = str.substring(start, end);
    const streamStart = objContent.indexOf('stream');
    const streamEnd = objContent.indexOf('endstream');
    if (streamStart !== -1 && streamEnd !== -1) {
      const raw = objContent.substring(streamStart + 6, streamEnd).replace(/^\r?\n/, '');
      try {
        const dec = zlib.inflateSync(Buffer.from(raw, 'latin1')).toString('latin1');
        console.log(`\n=== ToUnicode ${objId} ===`);
        console.log(dec.slice(0, 400));
      } catch(e) {
        console.log(`Error inflating ${objId}: ${e.message}`);
      }
    }
  }
}
