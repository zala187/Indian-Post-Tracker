const axios = require('../backend/node_modules/axios');

async function testPortals() {
  const urls = [
    'https://www.samcomf.com/downloads/factsheet',
    'https://www.samcomf.com/downloads',
    'https://www.heliosmf.in/factsheet',
    'https://www.heliosmf.in/statutory-disclosures',
    'https://www.dspim.com/mandatory-disclosures/factsheets',
    'https://www.quantumamc.com/downloads/factsheets'
  ];

  for (const url of urls) {
    try {
      const res = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        timeout: 8000,
        validateStatus: () => true
      });
      console.log(`[HTTP ${res.status}] ${url} (length: ${res.data.length})`);
    } catch (err) {
      console.log(`[ERR] ${url} - ${err.message}`);
    }
  }
}

testPortals().catch(console.error);
