const fs = require('fs');

async function testQuant() {
  const url = 'https://quantmutual.com/statutory-disclosures';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    redirect: 'follow'
  });
  const html = await res.text();
  // Find all links
  const hrefs = html.match(/href="([^"]+)"/gi) || [];
  const cleanHrefs = hrefs.map(h => h.slice(6, -1));
  const portfolioHrefs = cleanHrefs.filter(h => /portfolio|statutory|october|2026|monthly/i.test(h));
  console.log('Quant portfolio-related hrefs:', portfolioHrefs.slice(0, 30));
}

testQuant().catch(console.error);
