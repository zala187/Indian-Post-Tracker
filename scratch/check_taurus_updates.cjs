async function fetchTaurusUpdates() {
  const r = await fetch('https://www.taurusmutualfund.com/statutory-disclosures-latest-updates', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  console.log('Status:', r.status, 'URL:', r.url);
  const text = await r.text();
  console.log('Length:', text.length);
  const hrefs = text.match(/href="([^"]+)"/gi) || [];
  const cleanHrefs = hrefs.map(h => h.slice(6, -1));
  const docHrefs = cleanHrefs.filter(h => /\.(?:xlsx?|csv|pdf)/i.test(h) || /portfolio/i.test(h));
  console.log('Found docs/portfolio in Taurus:', docHrefs.length);
  console.log('Samples:', docHrefs.slice(0, 30));
}

fetchTaurusUpdates();
