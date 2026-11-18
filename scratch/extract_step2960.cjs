const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: fs.createReadStream('C:\\Users\\zalam\\.gemini\\antigravity\\brain\\6acf5eae-a9e9-4570-b3cb-acb512592926\\.system_generated\\logs\\transcript_full.jsonl'),
  crlfDelay: Infinity
});

rl.on('line', (line) => {
  if (line.includes('"step_index":2960,')) {
    const obj = JSON.parse(line);
    fs.writeFileSync('scratch/step2960_full.txt', obj.content || '');
    console.log('Saved step 2960 content length:', (obj.content || '').length);
  }
});
