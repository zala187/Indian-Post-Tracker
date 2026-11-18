const fs = require('fs');

const d = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));

const parentMap = new Map();

for (const item of d) {
  if (!parentMap.has(item.parentCode)) {
    parentMap.set(item.parentCode, {
      parentCode: item.parentCode,
      parentName: item.parentName,
      sidDoc: item.sidDoc,
      section: item.section,
      manager: item.manager,
      exitLoad: item.exitLoad,
      count: 0,
      companionCodes: []
    });
  }
  const entry = parentMap.get(item.parentCode);
  entry.count++;
  entry.companionCodes.push(item.code);
}

console.log('Total unique parent families:', parentMap.size);
let idx = 1;
for (const [code, info] of parentMap.entries()) {
  console.log(`${idx++}. [${code}] ${info.parentName} (${info.count} companions)`);
  console.log(`   SID: ${info.sidDoc}`);
  console.log(`   Section: ${info.section}`);
}
