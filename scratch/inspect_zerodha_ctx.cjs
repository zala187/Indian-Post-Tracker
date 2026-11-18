const fs = require('fs');

async function inspectZerodhaContext() {
  const r = await fetch('https://www.zerodhacasefunds.com/resources/disclosures', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  const idx = text.indexOf('statutory-reports/portfolio-disclosures/ZENXC');
  if (idx !== -1) {
    console.log(text.slice(idx - 50, idx + 200));
  } else {
    console.log('Not found');
  }
}

inspectZerodhaContext().catch(console.error);
