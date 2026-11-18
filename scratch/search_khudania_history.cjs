const fs = require('fs');
const path = require('path');

const files = fs.readdirSync('.').filter(f => f.endsWith('.md'));
for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  if (content.toLowerCase().includes('khudania')) {
    console.log(`\n=== Found in ${f} ===`);
    const lines = content.split('\n');
    lines.forEach((l, idx) => {
      if (l.toLowerCase().includes('khudania')) {
        console.log(`Line ${idx + 1}: ${l.trim()}`);
      }
    });
  }
}
