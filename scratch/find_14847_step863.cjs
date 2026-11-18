const fs = require('fs');
const readline = require('readline');
const rl = readline.createInterface({
  input: fs.createReadStream('C:/Users/zalam/.gemini/antigravity/brain/6acf5eae-a9e9-4570-b3cb-acb512592926/.system_generated/logs/transcript_full.jsonl')
});
rl.on('line', (line) => {
  const obj = JSON.parse(line);
  if (obj.step_index === 863) {
    const lines = obj.content.split('\n');
    lines.forEach((l, idx) => {
      if (l.includes('14847')) {
        console.log('Line ' + idx + ': ' + l);
      }
    });
  }
});
