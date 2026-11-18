const fs = require('fs');

async function inspectBoiAll() {
  const r = await fetch('https://www.boimf.in/investor-corner', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const html = await r.text();
  const allHrefs = html.match(/href="([^"]+)"/gi) || [];
  console.log('Total hrefs in BOI:', allHrefs.length);
  const relevant = allHrefs.filter(h => h.toLowerCase().includes('portfolio') || h.toLowerCase().includes('monthly'));
  console.log('Relevant hrefs count:', relevant.length);
  relevant.slice(0, 20).forEach(h => console.log(' ', h));
}

inspectBoiAll().catch(console.error);
