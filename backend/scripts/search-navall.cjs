const fs = require('fs');
const readline = require('readline');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/verified-disclosures/NAVAll.txt');
const fileStream = fs.createReadStream(filePath);
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

console.log('Searching NAVAll.txt...');
let matches = 0;
rl.on('line', (line) => {
  if (
    line.includes('144414') ||
    line.includes('118671') ||
    line.includes('Fixed Maturity Plan - XLIV') ||
    line.includes('Quarterly Interval Fund - Series 2') ||
    line.includes('RLMF829') ||
    line.includes('RLMF109')
  ) {
    console.log(line);
    matches++;
  }
});

rl.on('close', () => {
  console.log(`Finished search. Found ${matches} matches.`);
});
