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
console.log('Total lines:', lines.length);
const counts = {};
for (let i = 1; i < lines.length; i++) {
  const parts = parseCSVLine(lines[i]);
  const classification = parts[8];
  counts[classification] = (counts[classification] || 0) + 1;
}
console.log('Classification counts:', counts);
