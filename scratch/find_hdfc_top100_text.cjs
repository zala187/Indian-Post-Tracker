const fs = require('fs');
const zlib = require('zlib');

const buf = fs.readFileSync('backend/data/evidence-closure-task25g/hdfc_top100_sid.pdf');
const str = buf.toString('latin1');
const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
let match;
let count = 0;

while ((match = streamRegex.exec(str)) !== null) {
  count++;
  try {
    const d = zlib.inflateSync(Buffer.from(match[1], 'latin1')).toString('utf8');
    const lower = d.toLowerCase();
    if (lower.includes('rahul baijal') || lower.includes('top 100') || lower.includes('exit load')) {
      console.log(`Stream ${count} matched!`);
      // Print sample
      const preview = d.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').slice(0, 200);
      console.log('Sample:', preview);
    }
  } catch(e) {}
}
