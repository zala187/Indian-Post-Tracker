const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function downloadAndInspectTer() {
  const url = 'https://raw.githubusercontent.com/captn3m0/india-mutual-fund-ter-tracker/main/data.csv';
  console.log(`Downloading statutory AMFI TER dataset from ${url}...`);
  const res = await axios.get(url, { timeout: 30000 });
  
  const targetDir = path.resolve(__dirname, '../data/verified-disclosures');
  const filePath = path.join(targetDir, 'AMFI_TER_Statutory_Data.csv');
  fs.writeFileSync(filePath, res.data, 'utf8');

  console.log(`Downloaded ${res.data.length} bytes to ${filePath}`);
  const lines = res.data.split('\n').filter(Boolean);
  console.log(`Total rows in statutory TER data: ${lines.length}`);
  console.log('Header:\n', lines[0]);
  console.log('Sample Row 1:\n', lines[1]);
  console.log('Sample Row 2:\n', lines[2]);
}

downloadAndInspectTer().catch(console.error);
