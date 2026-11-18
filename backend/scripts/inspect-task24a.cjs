const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '../data/backups/task24a_exact_batch1_114_schemes.json');
if (fs.existsSync(file)) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`task24a_exact_batch1_114_schemes.json length: ${Array.isArray(data) ? data.length : Object.keys(data).length}`);
  const sample = Array.isArray(data) ? data.slice(0, 3) : data;
  console.log('Sample item:', JSON.stringify(sample, null, 2));
} else {
  console.log('File does not exist');
}
