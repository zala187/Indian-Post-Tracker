async function checkBandhanHrefs() {
  const r = await fetch('https://cmsnew.bandhanmutual.com/category/portfolio/monthly-portfolio/', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await r.text();
  const hrefs = text.match(/href="([^"]+)"/gi) || [];
  const clean = hrefs.map(h => h.slice(6, -1));
  const rel = clean.filter(h => /portfolio|october|2026|download/i.test(h));
  console.log('Relevant Bandhan hrefs:', rel.slice(0, 30));
}

checkBandhanHrefs();
