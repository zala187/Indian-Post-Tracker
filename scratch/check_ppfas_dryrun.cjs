const fs = require('fs');

const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));

const ppfasLiquidUpdates = dryRun.updates.filter(u => u.schemeName.includes('Parag Parikh Liquid'));
console.log('Task 25 dry run updates for Parag Parikh Liquid schemes:');
console.table(ppfasLiquidUpdates.map(u => ({
  id: u.id,
  code: u.schemeCode,
  name: u.schemeName,
  field: u.field,
  newVal: u.newVal,
  source: u.source
})));
