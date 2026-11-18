const fs = require('fs');

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

const lines = fs.readFileSync('task4_source_availability_report.csv', 'utf8').trim().split('\n');
const amcDist = {};
let count9434 = 0;

for (let i = 1; i < lines.length; i++) {
  const row = parseCSVLine(lines[i]);
  const classification = row[8];
  const amcCode = row[2];
  const amcName = row[3];
  if (classification === 'OFFICIAL_DISCLOSURE_FOUND') {
    count9434++;
    amcDist[amcCode] = (amcDist[amcCode] || 0) + 1;
  }
}

console.log(`Total OFFICIAL_DISCLOSURE_FOUND in current CSV: ${count9434}`);
console.log('AMC distribution of the 9,434:');
console.table(Object.entries(amcDist).map(([amc, count]) => ({ amc, count })).sort((a, b) => b.count - a.count));
