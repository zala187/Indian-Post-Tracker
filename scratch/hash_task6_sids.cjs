const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = path.resolve('backend/data/evidence-task6');
const files = fs.readdirSync(dir);
const report = [];

for (const f of files) {
  const p = path.join(dir, f);
  const buf = fs.readFileSync(p);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  report.push({
    file: f,
    size: buf.length,
    sha256: hash
  });
}

console.log(JSON.stringify(report, null, 2));
