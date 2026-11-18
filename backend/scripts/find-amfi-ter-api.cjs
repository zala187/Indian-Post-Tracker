const axios = require('axios');

async function findApiInNextJs() {
  try {
    const res = await axios.get('https://www.amfiindia.com/ter-of-mf-schemes', {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    // Find script src
    const scriptSrcs = res.data.match(/src="(\/_next\/static\/[^"]+)"/g) || [];
    console.log('Script chunks found:', scriptSrcs.length);
    for (const srcAttr of scriptSrcs.slice(0, 10)) {
      const src = srcAttr.replace('src="', '').replace('"', '');
      const scriptUrl = `https://www.amfiindia.com${src}`;
      try {
        const sRes = await axios.get(scriptUrl, { timeout: 10000 });
        if (sRes.data.includes('/api/') || sRes.data.includes('TER') || sRes.data.includes('ter')) {
          const apiMatches = sRes.data.match(/["'](\/(?:api|_next\/data)[^"']+)["']/g) || [];
          if (apiMatches.length > 0) {
            console.log(`In ${src}:`, apiMatches.slice(0, 10));
          }
          const fetchMatches = sRes.data.match(/fetch\([^)]+\)/g) || [];
          if (fetchMatches.length > 0) {
            console.log(`Fetches in ${src}:`, fetchMatches.slice(0, 5));
          }
        }
      } catch (err) {}
    }
  } catch (e) {
    console.log('Error:', e.message);
  }
}

findApiInNextJs();
