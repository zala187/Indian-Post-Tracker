const fs = require('fs');

const html = fs.readFileSync('scratch/bandhan_2026.html', 'utf8');
const lines = html.split('\n');
const matchedLines = lines.filter(l => /excel|download|button|data-|month/i.test(l));
console.log('Matched lines count:', matchedLines.length);
matchedLines.slice(0, 30).forEach(l => console.log(l.trim().slice(0, 150)));
