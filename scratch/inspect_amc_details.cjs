const fs = require('fs');

async function inspectApis() {
  // Let's check DSP links in detail first
  const dspRes = await fetch('https://www.dspim.com/mandatory-disclosures/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const dspHtml = await dspRes.text();
  const dspLinks = Array.from(new Set(dspHtml.match(/https?:\/\/[^"'\s]+\.(?:xlsx|xls)/gi) || []));
  console.log(`\nDSP total unique Excel links: ${dspLinks.length}`);
  const dspOct = dspLinks.filter(l => l.toLowerCase().includes('oct') && l.toLowerCase().includes('2026'));
  const dspSep = dspLinks.filter(l => l.toLowerCase().includes('sep') && l.toLowerCase().includes('2026'));
  console.log(`DSP Oct 2026 files: ${dspOct.length}, Sep 2026 files: ${dspSep.length}`);
  console.log('DSP Sample Oct files:');
  dspOct.slice(0, 5).forEach(l => console.log(' ', l));

  // Check Bandhan API / structure
  const bandhanRes = await fetch('https://bandhanmutual.com/statutory-disclosures/monthly-portfolio', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const bandhanHtml = await bandhanRes.text();
  console.log('\nBandhan HTML length:', bandhanHtml.length);
  // Look for next_data or api endpoints
  const nextData = bandhanHtml.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (nextData) {
    console.log('Bandhan has __NEXT_DATA__!');
    const data = JSON.parse(nextData[1]);
    console.log('Bandhan Next Data keys:', Object.keys(data));
  } else {
    // Look for scripts
    const scripts = bandhanHtml.match(/src="([^"]+)"/g) || [];
    console.log('Bandhan scripts:', scripts.slice(0, 5));
  }

  // Check Canara Robeco
  const crRes = await fetch('https://www.canararobeco.com/statutory-disclosures/portfolio-disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const crHtml = await crRes.text();
  const crMatches = crHtml.match(/https?:\/\/[^"'\s]+\.(?:xlsx|xls|pdf)/gi) || [];
  console.log(`\nCanara Robeco files found in HTML: ${crMatches.length}`);
  if (crMatches.length > 0) {
    console.log('Canara Robeco samples:', crMatches.slice(0, 5));
  }
}

inspectApis().catch(console.error);
