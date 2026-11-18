const fs = require('fs');
const path = require('path');

function search(dir) {
  let matches = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      matches = matches.concat(search(full));
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.cjs') || entry.name.endsWith('.json') || entry.name.endsWith('.env') || entry.name.endsWith('.prisma') || entry.name.endsWith('.bat') || entry.name.endsWith('.sh'))) {
      try {
        const text = fs.readFileSync(full, 'utf8');
        if (text.includes('mf_tracker_v2')) {
          matches.push(full);
        }
      } catch (e) {}
    }
  }
  return matches;
}

const found = search('backend');
console.log('Files with mf_tracker_v2 in backend:');
found.forEach(f => console.log(' - ' + f));
