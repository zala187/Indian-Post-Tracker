const fs = require('fs');

const text = fs.readFileSync('scratch/step2960_full.txt', 'utf8');
const lines = text.split('\n');

const bullets = [];
for (const line of lines) {
  const match = line.match(/\* `\[(.*?)\]` \((\d+) schemes?\): Cell/);
  if (match) {
    bullets.push({ sheet: match[1], count: parseInt(match[2], 10) });
  }
}

console.log('Total bullet lines:', bullets.length);
let sum = 0;
for (const b of bullets) {
  console.log(`${b.sheet}: ${b.count}`);
  sum += b.count;
}
console.log('SUM OF BULLETS:', sum);
