const fs = require('fs');

async function inspectZerodhaLinks() {
  const r = await fetch('https://www.zerodhacasefunds.com/resources/disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  const regex = /https:\/\/assets\.zerodhafundhouse\.com\/statutory-reports\/portfolio-disclosures\/[^"'\s<>]+/gi;
  const matches = Array.from(new Set(text.match(regex) || []));
  console.log('Matches count:', matches.length);
  matches.forEach(m => console.log(m));
}

inspectZerodhaLinks().catch(console.error);
