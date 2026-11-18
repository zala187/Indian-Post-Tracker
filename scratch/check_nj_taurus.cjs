async function checkNjAndTaurus() {
  // 1. NJ Mutual Fund
  try {
    const r = await fetch('https://www.njmutualfund.com', { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    console.log('NJ HTTP:', r.status, 'URL:', r.url);
    const html = await r.text();
    const links = Array.from(new Set(html.match(/href="([^"]+)"/gi) || [])).map(h => h.slice(6, -1));
    const stat = links.filter(l => l.toLowerCase().includes('portfolio') || l.toLowerCase().includes('disclosure') || l.toLowerCase().includes('download'));
    console.log('NJ portfolio links:', stat);
  } catch (e) {
    console.log('NJ err:', e.message);
  }

  // 2. Taurus
  try {
    const r2 = await fetch('https://www.taurusmutualfund.com/statutory-disclosures/monthly-portfolio', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      redirect: 'follow'
    });
    console.log('\nTaurus HTTP:', r2.status, 'URL:', r2.url);
    const html2 = await r2.text();
    const files = html2.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx|xls|csv)/gi) || [];
    const rel = html2.match(/["'](\/[^"'\s<>]+\.(?:xlsx|xls|csv))["']/gi) || [];
    console.log('Taurus files:', files.length, rel.length);
    console.log('Samples:', [...files, ...rel].slice(0, 10));
  } catch (e) {
    console.log('Taurus err:', e.message);
  }
}

checkNjAndTaurus().catch(console.error);
