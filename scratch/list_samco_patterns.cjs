const fs = require('fs');

async function listSamcoSchemes() {
  const r = await fetch('https://www.samcomf.com/StatutoryDisclosure', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const allUrls = Array.from(new Set(html.match(/https:\/\/media\.samcomf\.com\/[^"'\s<>]+\.(?:xlsx|xls)/gi) || []));

  const portfolioUrls = allUrls.filter(u => u.includes('Portfolio'));
  console.log('Total portfolio URLs in Samco:', portfolioUrls.length);

  // Extract scheme names from URLs
  const schemeNames = new Set();
  portfolioUrls.forEach(u => {
    const fn = u.split('/').pop();
    schemeNames.add(fn.replace(/_[0-9]+\.xlsx?$/i, '').replace(/_[0-9]{8}/, ''));
  });

  console.log('Distinct scheme file patterns in Samco:');
  Array.from(schemeNames).forEach(s => console.log(' ', s));
}

listSamcoSchemes().catch(console.error);
