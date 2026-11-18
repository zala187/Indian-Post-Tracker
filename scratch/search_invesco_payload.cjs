const fs = require('fs');

const html = fs.readFileSync('scratch/invesco_equity.html', 'utf8');

// Search for any occurrence of .xlsx or .xls or .pdf (case insensitive)
const excelMatches = html.match(/[^"'\s\\]+\.(?:xlsx|xls|pdf|csv)/gi) || [];
console.log('Any excel/pdf file mentions in full HTML:', excelMatches.length);
console.log('Sample mentions:');
const unique = Array.from(new Set(excelMatches));
console.log(unique.slice(0, 20));
