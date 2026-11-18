const { adapterRegistry } = require('../backend/src/scraper/adapters/AdapterRegistry.js');

const active = adapterRegistry.getActiveAdaptersWithWorkbooks();
console.log('Active adapters with workbooks count:', active.length);
for (const a of active) {
  console.log(`  ${a.amcCode.padEnd(25)} | ${a.primaryFileName.padEnd(42)} | ${a.amcName}`);
}
