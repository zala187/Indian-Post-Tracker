const fs = require('fs');

async function testQuantPortfolio() {
  const url = 'https://quantmutual.com/downloads/Notice-of-Monthly-Fortnightly-Portfolio';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    redirect: 'follow'
  });
  console.log('Status:', res.status, 'Final URL:', res.url);
  const html = await res.text();
  console.log('HTML length:', html.length);
  const hrefs = html.match(/href="([^"]+)"/gi) || [];
  const cleanHrefs = hrefs.map(h => h.slice(6, -1));
  const docHrefs = cleanHrefs.filter(h => /\.(?:xlsx?|csv|pdf)/i.test(h) || /portfolio/i.test(h));
  console.log('Quant doc hrefs (count):', docHrefs.length);
  console.log('Sample Quant doc hrefs:', docHrefs.slice(0, 30));
}

testQuantPortfolio().catch(console.error);
