const { AMC_STATUTORY_REGISTRY } = require('../backend/src/scraper/sourceRegistry.js');
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../backend/data/verified-disclosures');
const filesOnDisk = fs.readdirSync(dir);

console.log('--- AMC STATUTORY REGISTRY AUDIT ---');
const amcKeys = Object.keys(AMC_STATUTORY_REGISTRY);
console.log(`Total configured in AMC_STATUTORY_REGISTRY: ${amcKeys.length}`);

for (const key of amcKeys) {
  const amc = AMC_STATUTORY_REGISTRY[key];
  const matchingFiles = filesOnDisk.filter(f => f.toLowerCase().includes(key.replace('-mf', '')) || f.toLowerCase().includes(amc.code));
  console.log(`[${amc.code}] ${amc.name}:`);
  console.log(`   Portal: ${amc.portalUrl}`);
  console.log(`   Disclosure URL: ${amc.disclosureUrl}`);
  console.log(`   Format: ${amc.format}`);
  console.log(`   Local Files on Disk: ${matchingFiles.length > 0 ? matchingFiles.join(', ') : 'None'}`);
}
