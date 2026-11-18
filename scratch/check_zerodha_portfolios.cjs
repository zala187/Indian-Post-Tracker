const fs = require('fs');

async function checkZerodhaPortfolios() {
  const r = await fetch('https://www.zerodhacasefunds.com/resources/disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  const allUrls = text.match(/https:\/\/assets\.zerodhafundhouse\.com\/[^"'\s<>\\]+/gi) || [];
  const uniqueUrls = Array.from(new Set(allUrls));
  console.log('Total Zerodha asset URLs:', uniqueUrls.length);
  const portfolios = uniqueUrls.filter(u => /portfolio/i.test(u));
  console.log('Portfolio URLs count:', portfolios.length);
  portfolios.forEach(u => console.log(' ', u));
}

checkZerodhaPortfolios().catch(console.error);
