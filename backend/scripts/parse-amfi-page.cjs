const fs = require('fs');
const html = fs.readFileSync('backend/data/amfi_marketcap_page.html', 'utf8');
const regex = /href=["']([^"']+\.(?:xlsx|xls))["']/gi;
let match;
const links = [];
while ((match = regex.exec(html)) !== null) {
  links.push(match[1]);
}
console.log('Found Excel links:', links.slice(0, 10));
