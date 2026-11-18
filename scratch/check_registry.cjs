const fs = require('fs');

const regPath = 'scratch/amc_statutory_registry.json';
if (fs.existsSync(regPath)) {
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  console.log('AMC Statutory Registry Keys:', Object.keys(reg));
  console.log('Sample AMC in registry:', reg[Object.keys(reg)[0]]);
} else {
  console.log('Registry file not found');
}
