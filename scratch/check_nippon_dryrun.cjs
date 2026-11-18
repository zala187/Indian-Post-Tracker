const fs = require('fs');

const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));

const nipponUpdates = dryRun.updates.filter(u => u.schemeName.includes('Nippon India Multi Cap') || u.schemeName.includes('Nippon India Pharma'));
console.log('Task 25 dry run updates for Nippon Multi Cap & Pharma:');
console.table(nipponUpdates.slice(0, 10).map(u => ({
  id: u.id,
  code: u.schemeCode,
  name: u.schemeName,
  field: u.field,
  newVal: u.newVal,
  source: u.source
})));
