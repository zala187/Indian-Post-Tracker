const fs = require('fs');
const path = require('path');

const feedPath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
const text = fs.readFileSync(feedPath, 'utf-8');
const lines = text.split('\n');

const codes = ['145551', '145552', '145549', '145550', '135795', '135796', '135797', '135798', '119835', '102414', '118807', '100856', '147414', '147415', '150258', '150259', '150260', '150261'];

console.log('Searching AMFI codes in NAVAll.txt:');
for (const line of lines) {
  if (line.includes(';')) {
    const parts = line.split(';');
    if (codes.includes(parts[0].trim())) {
      console.log(`[Code: ${parts[0].trim()}] -> ${line.trim()}`);
    }
  }
}
