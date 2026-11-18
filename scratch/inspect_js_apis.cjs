const fs = require('fs');

async function inspectJsAndApis() {
  // 1. UTI Mutual Fund
  console.log('--- Inspecting UTI MF ---');
  try {
    const res = await fetch('https://www.utimf.com/statutory-disclosures/portfolio-disclosures', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const html = await res.text();
    // Search for API endpoints like /api/, /cms/, .json, etc.
    const apiMatches = html.match(/\/api\/[^"'\s]+/gi) || [];
    console.log('UTI api matches:', Array.from(new Set(apiMatches)).slice(0, 10));
    // Search for next.js data
    const nextData = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (nextData) {
      console.log('UTI has __NEXT_DATA__!');
      const data = JSON.parse(nextData[1]);
      console.log('UTI pageProps keys:', Object.keys(data.props?.pageProps || {}));
      fs.writeFileSync('scratch/uti_next_data.json', JSON.stringify(data.props?.pageProps, null, 2));
    }
  } catch (e) {
    console.log('UTI Error:', e.message);
  }

  // 2. Bandhan Mutual Fund
  console.log('\n--- Inspecting Bandhan MF ---');
  try {
    const res = await fetch('https://bandhanmutual.com/statutory-disclosures/monthly-portfolio', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const html = await res.text();
    // Search for json or api
    const jsonMatches = html.match(/https?:\/\/[^"'\s<>]+\.json/gi) || [];
    console.log('Bandhan json matches:', Array.from(new Set(jsonMatches)));
    // Let's inspect the main.js
    const scriptMatch = html.match(/\/static\/js\/main\.[a-z0-9]+\.js/i);
    if (scriptMatch) {
      console.log('Bandhan main script:', scriptMatch[0]);
      const jsRes = await fetch('https://bandhanmutual.com' + scriptMatch[0], { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const js = await jsRes.text();
      const endpoints = Array.from(new Set(js.match(/https?:\/\/[^"'\s<>]+\/api\/[^"'\s<>]+/gi) || []));
      console.log('Bandhan api endpoints from bundle:', endpoints.slice(0, 5));
    }
  } catch (e) {
    console.log('Bandhan Error:', e.message);
  }

  // 3. Edelweiss Mutual Fund
  console.log('\n--- Inspecting Edelweiss MF ---');
  try {
    const res = await fetch('https://www.edelweissmf.com/statutory/portfolio-disclosures', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const html = await res.text();
    const nextData = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (nextData) {
      console.log('Edelweiss has __NEXT_DATA__!');
      const data = JSON.parse(nextData[1]);
      console.log('Edelweiss pageProps keys:', Object.keys(data.props?.pageProps || {}));
      fs.writeFileSync('scratch/edelweiss_next_data.json', JSON.stringify(data.props?.pageProps, null, 2));
    }
  } catch (e) {
    console.log('Edelweiss Error:', e.message);
  }
}

inspectJsAndApis().catch(console.error);
