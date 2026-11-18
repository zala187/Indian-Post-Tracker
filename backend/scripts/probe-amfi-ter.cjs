const axios = require('axios');

async function probeAmfiTer() {
  console.log('Testing AMFI TER data endpoint...');
  try {
    const url = 'https://www.amfiindia.com/modules/TERDataDownload';
    const res = await axios.get('https://www.amfiindia.com/research-information/other-data/ter-data', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000
    });
    console.log(`AMFI TER page status: ${res.status}, length: ${res.data.length}`);
    if (res.data.includes('TERDataDownload') || res.data.includes('download')) {
      console.log('Found download links in AMFI TER page');
    }
  } catch (e) {
    console.log(`Error probing AMFI TER: ${e.message}`);
  }
}

probeAmfiTer();
