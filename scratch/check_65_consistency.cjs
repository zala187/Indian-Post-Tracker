const fs = require('fs');

const d = JSON.parse(fs.readFileSync('scratch/all_65_mgr_exit_audit.json', 'utf8'));
const dryRun = JSON.parse(fs.readFileSync('backend/data/backups/task25_dry_run_results.json', 'utf8'));

console.log('Total in all_65_mgr_exit_audit.json:', d.length);

const codes = d.map(x => x.code);
const uniqueCodes = new Set(codes);
console.log('Unique scheme codes:', uniqueCodes.size);

// Check if any duplicates exist
if (codes.length !== uniqueCodes.size) {
  const counts = {};
  codes.forEach(c => counts[c] = (counts[c] || 0) + 1);
  console.log('Duplicates found:', Object.entries(counts).filter(([c, n]) => n > 1));
} else {
  console.log('No duplicate scheme codes in the 65 records!');
}

// Compare with dry run updates
const dryRunMgr = dryRun.updates.filter(u => u.field === 'fundManager');
const dryRunExit = dryRun.updates.filter(u => u.field === 'exitLoad');

console.log('Dry run fundManager updates:', dryRunMgr.length);
console.log('Dry run exitLoad updates:', dryRunExit.length);

const dryRunMgrCodes = new Set(dryRunMgr.map(u => u.schemeCode));
const diff = codes.filter(c => !dryRunMgrCodes.has(c));
console.log('Codes in 65 audit but not in dry run:', diff);
