const fs = require('fs');

const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));

const pharmaUpdates = dryRun.updates.filter(u => u.schemeName.includes('Nippon India Pharma'));
console.log('Task 25 dry run updates for Nippon India Pharma:');
console.table(pharmaUpdates.map(u => ({
  id: u.id,
  code: u.schemeCode,
  name: u.schemeName,
  field: u.field,
  newVal: u.newVal,
  source: u.source
})));
