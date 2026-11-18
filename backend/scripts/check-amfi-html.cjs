const fs = require('fs');
const html = fs.readFileSync('backend/data/amfi_marketcap_page.html', 'utf8');

const regex = /https?:\/\/[a-zA-Z0-9_\-\.\/]+\.(?:xlsx|xls|pdf|csv)/gi;
const matches = html.match(regex);
console.log('Matches with extensions:', matches);

// Search for any mention of "upload" or "static" or "Categorisation"
const mentions = [];
for (const match of html.matchAll(/"([^"]*Categorisation[^"]*)"/gi)) {
  mentions.push(match[1]);
}
for (const match of html.matchAll(/"([^"]*upload[^"]*)"/gi)) {
  mentions.push(match[1]);
}
console.log('Mentions:', mentions.slice(0, 20));
