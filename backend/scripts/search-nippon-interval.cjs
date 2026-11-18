const fs = require('fs');
const readline = require('readline');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
const fileStream = fs.createReadStream(filePath);
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

console.log('Searching for Nippon interval schemes in NAVAll.txt...');
rl.on('line', (line) => {
  if (line.includes('Nippon') && (line.includes('Interval') || line.includes('Series 2'))) {
    console.log(line);
  }
});

rl.on('close', () => {
  console.log('Finished search.');
});
