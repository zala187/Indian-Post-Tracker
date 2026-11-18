const fs = require('fs');
const path = require('path');

function searchFiles(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    for (const file of list) {
      if (file === 'node_modules' || file === '.git' || file === 'task24c1c_final_evidence' || file === 'task24c1e_final_handover') continue;
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        results = results.concat(searchFiles(fullPath));
      } else {
        const lower = file.toLowerCase();
        if (lower.endsWith('.pdf') || lower.includes('spec') || lower.includes('requirement')) {
          results.push({ fullPath, size: stat.size });
        }
      }
    }
  } catch (e) {}
  return results;
}

const found = searchFiles('.');
console.log('Found', found.length, 'matching files:');
found.forEach(f => console.log(f.fullPath, `(${f.size} bytes)`));
