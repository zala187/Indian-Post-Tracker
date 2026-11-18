const axios = require('axios');

async function checkAmfiTerPage() {
  try {
    const res = await axios.get('https://www.amfiindia.com/ter-of-mf-schemes', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 15000
    });
    console.log(`AMFI TER page status: ${res.status}`);
    console.log(`Page length: ${res.data.length}`);
    // Check forms or download links
    const matches = res.data.match(/https?:\/\/[^"'\s]+(?:ter|expense|download)[^"'\s]*/gi) || [];
    console.log('Sample links found:', matches.slice(0, 10));
  } catch (e) {
    console.log('Error:', e.message);
  }
}

checkAmfiTerPage();
