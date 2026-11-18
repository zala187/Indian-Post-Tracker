const fs = require('fs');
const path = require('path');

function searchDir(dir, pattern) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist') {
        searchDir(fullPath, pattern);
      }
    } else if (entry.isFile()) {
      if (/\.(md|txt|json|js|cjs|ts|html)$/i.test(entry.name)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (pattern.test(content)) {
            console.log(`Match in: ${fullPath}`);
          }
        } catch (e) {}
      }
    }
  }
}

console.log('Searching for "9-page" or "PDF specification"...');
searchDir('.', /9-page|PDF specification|open-ended/i);
