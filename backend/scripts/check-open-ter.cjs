const axios = require('axios');

async function checkOpenTerTracker() {
  try {
    const url = 'https://raw.githubusercontent.com/captn3m0/india-mutual-fund-ter-tracker/main/data.csv';
    console.log(`Checking ${url}...`);
    const res = await axios.get(url, {
      headers: { 'Range': 'bytes=0-2000' }, // Just read the first 2KB
      timeout: 10000
    });
    console.log('Status:', res.status);
    console.log('Sample content:\n', res.data.slice(0, 1000));
  } catch (e) {
    console.log('Error:', e.message);
  }
}

checkOpenTerTracker();
