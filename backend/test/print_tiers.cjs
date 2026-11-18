const data = require('./task18_amc_investigation_data.json');
console.log('TIER 1 (' + data.filter(d => d.priorityTier === 1).length + ' AMCs):');
data.filter(d => d.priorityTier === 1).forEach(d => console.log(`  - [${d.code}] ${d.name} | Funds: ${d.totalFunds} (Direct Growth: ${d.directGrowthFunds}) | Format: ${d.format}`));

console.log('\nTIER 2 (' + data.filter(d => d.priorityTier === 2).length + ' AMCs):');
data.filter(d => d.priorityTier === 2).forEach(d => console.log(`  - [${d.code}] ${d.name} | Funds: ${d.totalFunds} (Direct Growth: ${d.directGrowthFunds}) | Format: ${d.format}`));

console.log('\nTIER 3 (' + data.filter(d => d.priorityTier === 3).length + ' AMCs):');
data.filter(d => d.priorityTier === 3).forEach(d => console.log(`  - [${d.code}] ${d.name} | Funds: ${d.totalFunds} | Format: ${d.format} | Class: ${d.classification}`));

console.log('\nTIER 4 (' + data.filter(d => d.priorityTier === 4).length + ' AMCs):');
data.filter(d => d.priorityTier === 4).forEach(d => console.log(`  - [${d.code}] ${d.name} | Funds: ${d.totalFunds} | Format: ${d.format} | Class: ${d.classification}`));
