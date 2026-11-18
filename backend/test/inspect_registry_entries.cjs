const path = require('path');

async function inspectRegistry() {
  const regPath = path.resolve(__dirname, '../src/scraper/sourceRegistry.js');
  const { AMC_STATUTORY_REGISTRY } = await import('file:///' + regPath.replace(/\\/g, '/'));
  
  console.log('Total entries in AMC_STATUTORY_REGISTRY:', Object.keys(AMC_STATUTORY_REGISTRY).length);
  
  const entries = Object.entries(AMC_STATUTORY_REGISTRY);
  entries.forEach(([code, data], idx) => {
    console.log(`${idx + 1}. [${code}] status:${data.status} format:${data.format} portal:${data.portalUrl} disclosure:${data.disclosureUrl}`);
  });
}

inspectRegistry().catch(console.error);
