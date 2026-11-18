const fs = require('fs');

const audit65 = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));
console.log('Total 65 records:', audit65.length);

const parentsMap = {};
for (const r of audit65) {
  const pCode = r.parentCode;
  if (!parentsMap[pCode]) {
    parentsMap[pCode] = {
      parentCode: pCode,
      parentName: r.parentName,
      fundManager: r.fundManager,
      exitLoad: r.exitLoad,
      amc: r.amc,
      companionCount: 0,
      companionCodes: []
    };
  }
  parentsMap[pCode].companionCount++;
  parentsMap[pCode].companionCodes.push(r.schemeCode);
}

console.log('Unique Primary Parents count:', Object.keys(parentsMap).length);
console.log('Primary Parents list:');
for (const [pCode, data] of Object.entries(parentsMap)) {
  console.log(`- ${pCode}: ${data.parentName} (${data.companionCount} companions) | Mgr: ${data.fundManager} | Exit: ${data.exitLoad.slice(0, 40)}...`);
}
