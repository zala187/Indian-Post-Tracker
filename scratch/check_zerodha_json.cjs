const fs = require('fs');

async function checkZerodhaJson() {
  const r = await fetch('https://www.zerodhacasefunds.com/resources/disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  const matches = text.match(/\{[^{}]+Monthly Portfolio October 2026\.xlsx[^{}]+\}/g) || [];
  console.log('Matches:', matches.length);
  matches.forEach(m => {
    try {
      const obj = JSON.parse(m);
      console.log(`${obj.name} -> ${obj.url}`);
    } catch (e) {
      console.log('Parse error on:', m);
    }
  });
}

checkZerodhaJson().catch(console.error);
