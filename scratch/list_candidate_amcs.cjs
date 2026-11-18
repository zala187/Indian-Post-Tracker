const fs = require('fs');

const registryData = JSON.parse(fs.readFileSync('scratch/amc_statutory_registry.json', 'utf8'));

// Filter out the 10 already verified AMCs:
const verifiedCodes = new Set([
  'baroda-bnp-paribas-mf',
  'capitalmind-mf',
  'groww-mf',
  'hdfc-mf',
  'monarch-mf',
  'motilal-oswal-mf',
  'nippon-mf',
  'ppfas-mf',
  'sbi-mf',
  'tata-mf'
]);

const candidateAmcs = registryData.filter(a => !verifiedCodes.has(a.code));
console.log(`Candidate AMCs count: ${candidateAmcs.length}\n`);

candidateAmcs.forEach((a, idx) => {
  console.log(`${idx + 1}. [${a.code}] ${a.name}`);
  console.log(`   Format: ${a.format} | Status: ${a.status}`);
  console.log(`   Portal: ${a.portalUrl}`);
  console.log(`   Disclosure: ${a.disclosureUrl}`);
});
