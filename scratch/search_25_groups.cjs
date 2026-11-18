const fs = require('fs');
const path = require('path');

const files = fs.readdirSync('.').filter(f => f.endsWith('.md'));
for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  if (content.includes('25 worksheet') || content.includes('25 groups') || content.includes('worksheet groups')) {
    console.log(`Found in ${f}`);
  }
}
