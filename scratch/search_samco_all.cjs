const fs = require('fs');

async function searchSamcoAllSchemes() {
  const r = await fetch('https://www.samcomf.com/StatutoryDisclosure', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const allUrls = Array.from(new Set(html.match(/https:\/\/media\.samcomf\.com\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));

  console.log('Total URLs:', allUrls.length);

  // Filter for Flexi, ELSS, Momentum, Multi, Small, Mid, Large, Dynamic, Arbitrage
  const keywords = ['flexi', 'elss', 'momentum', 'active', 'multi', 'small', 'mid', 'large', 'dynamic', 'arbitrage', 'special'];

  const matched = {};
  for (const kw of keywords) {
    const found = allUrls.filter(u => u.toLowerCase().includes(kw));
    matched[kw] = found;
    console.log(`Keyword "${kw}": ${found.length} files`);
    if (found.length > 0) {
      console.log('  Samples:', found.slice(0, 3));
    }
  }
}

searchSamcoAllSchemes().catch(console.error);
