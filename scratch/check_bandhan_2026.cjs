async function checkBandhan2026() {
  const r = await fetch('https://cmsnew.bandhanmutual.com/portfolio-summary-monthly-2026/', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  console.log('Status:', r.status);
  const text = await r.text();
  console.log('Length:', text.length);
  const hrefs = text.match(/href="([^"]+)"/gi) || [];
  const clean = hrefs.map(h => h.slice(6, -1));
  const docs = clean.filter(h => /\.(?:xlsx?|csv|pdf)/i.test(h));
  console.log('Docs count:', docs.length);
  console.log('Docs:', docs.slice(0, 30));
}

checkBandhan2026();
