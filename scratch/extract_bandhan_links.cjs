const fs = require('fs');
const content = fs.readFileSync('scratch/bandhan_2026.html', 'utf8');
const regex = /href=["']([^"']+\.(?:xlsx|xls|pdf))["']/gi;
let match;
const links = [];
while ((match = regex.exec(content)) !== null) {
  links.push(match[1]);
}
console.log(`Found ${links.length} download links in bandhan_2026.html:`);
links.slice(0, 10).forEach(l => console.log('  -', l));
