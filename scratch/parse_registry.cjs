const fs = require('fs');

const content = fs.readFileSync('backend/src/scraper/sourceRegistry.js', 'utf8');

// Extract AMC_STATUTORY_REGISTRY block
const match = content.match(/export const AMC_STATUTORY_REGISTRY = ({[\s\S]*?\n};)/);
if (!match) {
  console.error('Could not find AMC_STATUTORY_REGISTRY in sourceRegistry.js');
  process.exit(1);
}

// Safely evaluate the registry object
const registryObj = eval(`(${match[1].replace('};', '}')})`);
console.log('Total AMCs in AMC_STATUTORY_REGISTRY:', Object.keys(registryObj).length);

const entries = Object.entries(registryObj).map(([code, data]) => ({
  code,
  name: data.name,
  format: data.format,
  status: data.status,
  portalUrl: data.portalUrl,
  disclosureUrl: data.disclosureUrl
}));

console.log('\n--- SAMPLE ENTRIES ---');
console.log(JSON.stringify(entries.slice(0, 15), null, 2));

fs.writeFileSync('scratch/amc_statutory_registry.json', JSON.stringify(entries, null, 2));
console.log('\nWrote scratch/amc_statutory_registry.json');
